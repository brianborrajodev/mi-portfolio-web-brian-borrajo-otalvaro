"""API Flask del portfolio personal."""

import os
import time

import psycopg
from dotenv import load_dotenv
from flask import Flask, jsonify
from flask_cors import CORS
from flask_limiter.errors import RateLimitExceeded
from werkzeug.middleware.proxy_fix import ProxyFix

from auth import auth_bp
from extensions import db, limiter, migrate
from models import Comment, Like, Project, ProjectRating, User  # noqa: F401 - registra las tablas
from ratings import ratings_bp

load_dotenv()


def get_database_url() -> str:
    """Construye la URL de PostgreSQL con los valores obligatorios del entorno."""
    user = os.environ["POSTGRES_USER"]
    password = os.environ["POSTGRES_PASSWORD"]
    host = os.environ["POSTGRES_HOST"]
    port = os.environ["POSTGRES_PORT"]
    database = os.environ["POSTGRES_DB"]
    return f"postgresql://{user}:{password}@{host}:{port}/{database}"


app = Flask(__name__)
# Un único proxy inverso de confianza (p. ej. Render) aporta la IP real del visitante.
app.wsgi_app = ProxyFix(app.wsgi_app, x_for=1, x_proto=1)
app.config["SECRET_KEY"] = os.environ["SECRET_KEY"]
app.config["SQLALCHEMY_DATABASE_URI"] = get_database_url()
app.config["SESSION_COOKIE_NAME"] = "portfolio_session"
app.config["SESSION_COOKIE_HTTPONLY"] = True
app.config["SESSION_COOKIE_SAMESITE"] = "Lax"
app.config["SESSION_COOKIE_SECURE"] = os.environ["BACKEND_URL"].startswith("https://")

db.init_app(app)
migrate.init_app(app, db)
limiter.init_app(app)
app.register_blueprint(auth_bp)
app.register_blueprint(ratings_bp)

# CORS: único origen permitido, el declarado en FRONTEND_URL (.env)
frontend_url = os.environ["FRONTEND_URL"].rstrip("/")
CORS(app, resources={r"/*": {"origins": [frontend_url]}}, supports_credentials=True)


@app.get("/health")
def health():
    return jsonify(status="ok")


@app.errorhandler(RateLimitExceeded)
def handle_rate_limit(exc: RateLimitExceeded):
    """Respeta la redirección de las rutas OAuth y devuelve JSON con el reintento."""
    if exc.response is not None:
        return exc.response
    current = limiter.current_limit
    retry_after = max(1, int(current.reset_at - time.time())) if current else 60
    return jsonify(error="rate_limit_exceeded", retry_after=retry_after), 429


@app.get("/health/db")
@limiter.limit("10 per minute")
def health_db():
    """Comprueba que la API puede conectarse a PostgreSQL."""
    try:
        with psycopg.connect(get_database_url(), connect_timeout=3) as connection:
            with connection.cursor() as cursor:
                cursor.execute("SELECT 1")
                cursor.fetchone()
    except psycopg.Error as exc:
        return jsonify(status="error", detail=str(exc)), 503

    return jsonify(status="ok", database="postgresql")


if __name__ == "__main__":
    app.run(host=os.environ["FLASK_RUN_HOST"], port=int(os.environ["FLASK_RUN_PORT"]))
