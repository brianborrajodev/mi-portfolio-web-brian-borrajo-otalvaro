"""Rutas públicas y autenticadas para las valoraciones de proyectos."""

from __future__ import annotations

import re
import uuid

from flask import Blueprint, jsonify, request, session
from sqlalchemy import func, select

from extensions import db, limiter
from models import ProjectRating, User

ratings_bp = Blueprint("ratings", __name__)
PROJECT_KEY_PATTERN = re.compile(r"^[a-z0-9]+(?:-[a-z0-9]+)*$")


def _rating_key() -> str:
    """Limita las escrituras por usuario autenticado, o por IP sin sesión."""
    raw_user_id = session.get("user_id")
    if raw_user_id:
        return f"user:{raw_user_id}"
    return f"ip:{request.remote_addr or 'unknown'}"


def _rating_cooldown_key() -> str:
    """Aplica el cooldown a cada pareja (usuario o IP, proyecto)."""
    project_key = (request.view_args or {}).get("project_key", "")
    return f"{_rating_key()}:project:{project_key}"


def _session_user_id() -> uuid.UUID | None:
    """Devuelve el usuario de la sesión actual y limpia sesiones caducadas."""
    raw_user_id = session.get("user_id")
    if not raw_user_id:
        return None

    try:
        user_id = uuid.UUID(str(raw_user_id))
    except (TypeError, ValueError):
        session.pop("user_id", None)
        return None

    if db.session.get(User, user_id) is None:
        session.pop("user_id", None)
        return None
    return user_id


@ratings_bp.get("/api/projects/ratings")
@limiter.limit("60 per minute")
def get_project_ratings():
    """Devuelve medias públicas y, si hay sesión, la puntuación propia."""
    summary_rows = db.session.execute(
        select(
            ProjectRating.project_key,
            func.avg(ProjectRating.score),
            func.count(ProjectRating.id),
        ).group_by(ProjectRating.project_key)
    ).all()

    ratings = {
        project_key: {
            "average": round(float(average), 2),
            "count": count,
            "myRating": None,
        }
        for project_key, average, count in summary_rows
    }

    user_id = _session_user_id()
    if user_id:
        own_rows = db.session.execute(
            select(ProjectRating.project_key, ProjectRating.score).where(
                ProjectRating.user_id == user_id
            )
        ).all()
        for project_key, score in own_rows:
            ratings[project_key]["myRating"] = score

    return jsonify(ratings=ratings)


@ratings_bp.put("/api/projects/<string:project_key>/rating")
@limiter.limit("10 per minute", key_func=_rating_key)
@limiter.limit("1 per minute", key_func=_rating_cooldown_key)
def save_project_rating(project_key: str):
    """Crea o actualiza la puntuación del usuario autenticado."""
    user_id = _session_user_id()
    if user_id is None:
        return jsonify(error="authentication_required"), 401
    if not PROJECT_KEY_PATTERN.fullmatch(project_key):
        return jsonify(error="invalid_project"), 400

    payload = request.get_json(silent=True) or {}
    score = payload.get("rating")
    if type(score) is not int or not 1 <= score <= 5:
        return jsonify(error="rating_must_be_from_1_to_5"), 400

    rating = db.session.execute(
        select(ProjectRating).where(
            ProjectRating.project_key == project_key,
            ProjectRating.user_id == user_id,
        )
    ).scalar_one_or_none()
    if rating is None:
        rating = ProjectRating(project_key=project_key, user_id=user_id, score=score)
        db.session.add(rating)
    else:
        rating.score = score

    db.session.commit()
    average, count = db.session.execute(
        select(func.avg(ProjectRating.score), func.count(ProjectRating.id)).where(
            ProjectRating.project_key == project_key
        )
    ).one()
    return jsonify(
        projectKey=project_key,
        rating=score,
        average=round(float(average), 2),
        count=count,
    )
