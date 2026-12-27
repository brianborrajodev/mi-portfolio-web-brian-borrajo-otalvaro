"""API Flask del portfolio personal."""

import os

import psycopg
from dotenv import load_dotenv
from flask import Flask, jsonify
from flask_cors import CORS

from auth import auth_bp
from extensions import db, migrate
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
app.config["SECRET_KEY"] = os.environ["SECRET_KEY"]
app.config["SQLALCHEMY_DATABASE_URI"] = get_database_url()
app.config["SESSION_COOKIE_NAME"] = "portfolio_session"
app.config["SESSION_COOKIE_HTTPONLY"] = True
app.config["SESSION_COOKIE_SAMESITE"] = "Lax"
app.config["SESSION_COOKIE_SECURE"] = os.environ["BACKEND_URL"].startswith("https://")

db.init_app(app)
migrate.init_app(app, db)
app.register_blueprint(auth_bp)
app.register_blueprint(ratings_bp)

# CORS: único origen permitido, el declarado en FRONTEND_URL (.env)
frontend_url = os.environ["FRONTEND_URL"].rstrip("/")
CORS(app, resources={r"/*": {"origins": [frontend_url]}}, supports_credentials=True)


@app.get("/health")
def health():
    return jsonify(status="ok")


@app.get("/health/db")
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
