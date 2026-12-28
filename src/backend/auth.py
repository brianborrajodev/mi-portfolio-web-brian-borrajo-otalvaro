"""Autenticación OAuth 2.0 con GitHub y LinkedIn (inicio de sesión y registro)."""

from __future__ import annotations

import hmac
import json
import os
import secrets
import time
import urllib.error
import urllib.parse
import urllib.request
import uuid
from typing import Any

from flask import Blueprint, Response, current_app, jsonify, redirect, request, session
from sqlalchemy import select

from extensions import db, limiter
from models import User

auth_bp = Blueprint("auth", __name__)

PROVIDERS = ("github", "linkedin")
OAUTH_TIMEOUT = 10
TURNSTILE_VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify"
TURNSTILE_SESSION_TTL = 300

GITHUB_AUTHORIZE_URL = "https://github.com/login/oauth/authorize"
GITHUB_TOKEN_URL = "https://github.com/login/oauth/access_token"
GITHUB_USER_URL = "https://api.github.com/user"
GITHUB_EMAILS_URL = "https://api.github.com/user/emails"

LINKEDIN_AUTHORIZE_URL = "https://www.linkedin.com/oauth/v2/authorization"
LINKEDIN_TOKEN_URL = "https://www.linkedin.com/oauth/v2/accessToken"
LINKEDIN_USERINFO_URL = "https://api.linkedin.com/v2/userinfo"


def _frontend_url() -> str:
    return os.environ["FRONTEND_URL"].rstrip("/")


def _backend_url() -> str:
    return os.environ["BACKEND_URL"].rstrip("/")


def _callback_uri(provider: str) -> str:
    return f"{_backend_url()}/auth/{provider}/callback"


def _credentials(provider: str) -> tuple[str, str] | None:
    """Devuelve client_id y client_secret, o None si faltan en el entorno."""
    prefix = f"{provider.upper()}_CLIENT"
    client_id = os.environ.get(f"{prefix}_ID")
    client_secret = os.environ.get(f"{prefix}_SECRET")
    if not client_id or not client_secret:
        return None
    return client_id, client_secret


def _no_store(response: Response) -> Response:
    response.headers["Cache-Control"] = "no-store"
    return response


def _safe_next(value: str | None) -> str:
    """Acepta solo rutas relativas internas para evitar redirecciones abiertas."""
    if not value or not value.startswith("/") or value.startswith("//"):
        return "/"
    return value


def _frontend_redirect(path: str, params: dict[str, str]) -> Response:
    base = f"{_frontend_url()}{_safe_next(path)}"
    separator = "&" if "?" in base else "?"
    return _no_store(redirect(f"{base}{separator}{urllib.parse.urlencode(params)}"))


def _error_redirect(code: str, mode: str = "login", next_path: str = "/") -> Response:
    return _frontend_redirect(next_path, {"auth_error": code, "mode": mode})


def _rate_limited_redirect(_limit: Any) -> Response:
    """Redirige al frontend cuando se supera el límite en una ruta OAuth."""
    return _error_redirect("rate_limited")


def _http_json(
    url: str,
    *,
    method: str = "GET",
    data: dict[str, str] | None = None,
    headers: dict[str, str] | None = None,
) -> Any:
    """Realiza una petición HTTP y parsea la respuesta JSON."""
    body = urllib.parse.urlencode(data).encode() if data is not None else None
    request_headers = {"Accept": "application/json", "User-Agent": "portfolio-oauth"}
    if body is not None:
        request_headers["Content-Type"] = "application/x-www-form-urlencoded"
    if headers:
        request_headers.update(headers)
    req = urllib.request.Request(url, data=body, headers=request_headers, method=method)
    with urllib.request.urlopen(req, timeout=OAUTH_TIMEOUT) as response:
        return json.loads(response.read().decode("utf-8"))


def _fetch_profile(provider: str, code: str, credentials: tuple[str, str]) -> dict[str, str | None]:
    """Intercambia el código de autorización y obtiene la identidad del proveedor."""
    client_id, client_secret = credentials
    redirect_uri = _callback_uri(provider)

    if provider == "github":
        token = _http_json(
            GITHUB_TOKEN_URL,
            method="POST",
            data={
                "client_id": client_id,
                "client_secret": client_secret,
                "code": code,
                "redirect_uri": redirect_uri,
            },
        )
        headers = {"Authorization": f"Bearer {token['access_token']}"}
        user_data = _http_json(GITHUB_USER_URL, headers=headers)
        email = user_data.get("email")
        if not email:
            emails = _http_json(GITHUB_EMAILS_URL, headers=headers)
            primary = next(
                (item for item in emails if item.get("primary") and item.get("verified")),
                None,
            )
            email = primary.get("email") if primary else None
        return {
            "provider_id": str(user_data["id"])[:255],
            "provider_username": user_data.get("login"),
            "display_name": user_data.get("name") or user_data.get("login"),
            "email": email,
            "avatar_url": user_data.get("avatar_url"),
        }

    token = _http_json(
        LINKEDIN_TOKEN_URL,
        method="POST",
        data={
            "grant_type": "authorization_code",
            "client_id": client_id,
            "client_secret": client_secret,
            "code": code,
            "redirect_uri": redirect_uri,
        },
    )
    headers = {"Authorization": f"Bearer {token['access_token']}"}
    user_data = _http_json(LINKEDIN_USERINFO_URL, headers=headers)
    return {
        "provider_id": str(user_data["sub"])[:255],
        "display_name": user_data.get("name"),
        "email": user_data.get("email"),
        "avatar_url": user_data.get("picture"),
    }


def _upsert_user(provider: str, profile: dict[str, str | None]) -> tuple[User, bool]:
    """Crea el usuario en el primer acceso o actualiza su perfil en los siguientes."""
    provider_id = profile["provider_id"]
    user = db.session.execute(
        select(User).where(User.provider == provider, User.provider_id == provider_id)
    ).scalar_one_or_none()
    created = user is None
    if user is None:
        user = User(provider=provider, provider_id=provider_id)
        db.session.add(user)

    user.display_name = (profile.get("display_name") or "")[:255] or None
    user.email = (profile.get("email") or "")[:255] or None
    user.avatar_url = (profile.get("avatar_url") or "")[:500] or None
    db.session.commit()
    return user, created


@auth_bp.get("/auth/<provider>/login")
@limiter.limit("10 per minute", on_breach=_rate_limited_redirect)
def oauth_login(provider: str):
    """Inicia el flujo OAuth (inicio de sesión o registro según `mode`)."""
    if provider not in PROVIDERS:
        return jsonify(error="provider_not_supported"), 404

    verified_at = session.pop("turnstile_verified_at", None)
    session_ok = isinstance(verified_at, (int, float)) and time.time() - verified_at <= TURNSTILE_SESSION_TTL
    ticket_ok = _turnstile_ticket_valid(request.args.get("turnstile_ticket"))
    if not session_ok and not ticket_ok:
        return _error_redirect("turnstile_required")

    mode = request.args.get("mode")
    mode = mode if mode in ("login", "register") else "login"
    next_path = _safe_next(request.args.get("next"))
    credentials = _credentials(provider)
    if credentials is None:
        return _error_redirect("config_missing", mode, next_path)

    state = secrets.token_urlsafe(32)
    session["oauth_state"] = state
    session["oauth_provider"] = provider
    session["oauth_mode"] = mode
    session["oauth_next"] = next_path
    session["oauth_turnstile_verified"] = True
    session.pop("user_id", None)

    params = {
        "client_id": credentials[0],
        "redirect_uri": _callback_uri(provider),
        "state": state,
    }
    if provider == "github":
        params.update({
            "scope": "read:user user:email",
            "allow_signup": "true",
            "prompt": "select_account",
        })
        authorize_url = f"{GITHUB_AUTHORIZE_URL}?{urllib.parse.urlencode(params)}"
    else:
        params.update({"response_type": "code", "scope": "openid profile email"})
        authorize_url = f"{LINKEDIN_AUTHORIZE_URL}?{urllib.parse.urlencode(params)}"

    return _no_store(redirect(authorize_url))


def _turnstile_ticket() -> str:
    """Genera un ticket firmado y breve para no depender de la cookie cross-site."""
    from itsdangerous import URLSafeTimedSerializer

    return URLSafeTimedSerializer(current_app.config["SECRET_KEY"], salt="turnstile-oauth").dumps({"ok": True})


def _turnstile_ticket_valid(ticket: str | None) -> bool:
    if not ticket:
        return False
    from itsdangerous import BadSignature, SignatureExpired, URLSafeTimedSerializer

    serializer = URLSafeTimedSerializer(current_app.config["SECRET_KEY"], salt="turnstile-oauth")
    try:
        data = serializer.loads(ticket, max_age=TURNSTILE_SESSION_TTL)
    except (BadSignature, SignatureExpired):
        return False
    return isinstance(data, dict) and data.get("ok") is True


@auth_bp.post("/api/auth/turnstile/verify")
@limiter.limit("10 per minute")
def verify_turnstile():
    """Valida el token de Turnstile y habilita un ?nico inicio OAuth breve."""
    secret = os.environ.get("TURNSTILE_SECRET_KEY")
    if not secret:
        return jsonify(error="turnstile_not_configured"), 503

    payload = request.get_json(silent=True) or {}
    token = payload.get("token")
    if not isinstance(token, str) or not token:
        return jsonify(error="turnstile_token_required"), 400

    try:
        result = _http_json(
            TURNSTILE_VERIFY_URL,
            method="POST",
            data={"secret": secret, "response": token},
        )
    except (OSError, ValueError, urllib.error.URLError):
        current_app.logger.exception("Turnstile Siteverify request failed")
        return jsonify(error="turnstile_unavailable"), 502

    if not result.get("success"):
        return jsonify(error="turnstile_invalid"), 400

    session["turnstile_verified_at"] = time.time()
    return jsonify(verified=True, ticket=_turnstile_ticket())


@auth_bp.get("/auth/<provider>/callback")
@limiter.limit("10 per minute", on_breach=_rate_limited_redirect)
def oauth_callback(provider: str):
    """Valida el `state`, obtiene el perfil y abre la sesión del usuario."""
    mode = session.pop("oauth_mode", "login")
    next_path = _safe_next(session.pop("oauth_next", "/"))
    turnstile_verified = session.pop("oauth_turnstile_verified", False)
    if not turnstile_verified:
        return _error_redirect("turnstile_required", mode, next_path)
    if provider not in PROVIDERS:
        return _error_redirect("provider_not_supported", mode, next_path)
    if request.args.get("error"):
        return _error_redirect("provider_denied", mode, next_path)

    expected_state = session.pop("oauth_state", None)
    expected_provider = session.pop("oauth_provider", None)
    code = request.args.get("code")
    received_state = request.args.get("state") or ""
    if (
        not expected_state
        or expected_provider != provider
        or not code
        or not hmac.compare_digest(expected_state, received_state)
    ):
        return _error_redirect("invalid_state", mode, next_path)

    credentials = _credentials(provider)
    if credentials is None:
        return _error_redirect("config_missing", mode, next_path)

    try:
        profile = _fetch_profile(provider, code, credentials)
    except (urllib.error.URLError, OSError, ValueError, KeyError, TypeError):
        current_app.logger.exception("Error al obtener el perfil OAuth de %s", provider)
        return _error_redirect("oauth_failed", mode, next_path)

    user, created = _upsert_user(provider, profile)
    session["user_id"] = str(user.id)
    session["provider"] = provider
    session["provider_username"] = profile.get("provider_username")

    result = "registered" if created else "success"
    return _frontend_redirect(next_path, {"auth": result})


@auth_bp.get("/api/auth/me")
def auth_me():
    """Devuelve el usuario autenticado en la sesión actual."""
    user_id = session.get("user_id")
    if not user_id:
        return _no_store(jsonify(authenticated=False, user=None))

    try:
        parsed_id = uuid.UUID(str(user_id))
    except ValueError:
        session.clear()
        return _no_store(jsonify(authenticated=False, user=None))

    user = db.session.get(User, parsed_id)
    if user is None:
        session.clear()
        return _no_store(jsonify(authenticated=False, user=None))

    return _no_store(
        jsonify(
            authenticated=True,
            user={
                "id": str(user.id),
                "provider": user.provider,
                "provider_username": session.get("provider_username"),
                "display_name": user.display_name,
                "email": user.email,
                "avatar_url": user.avatar_url,
                "created_at": user.created_at.isoformat() if user.created_at else None,
            },
        )
    )


@auth_bp.post("/api/auth/logout")
def auth_logout():
    """Cierra la sesión del usuario."""
    session.clear()
    return _no_store(jsonify(status="ok"))
