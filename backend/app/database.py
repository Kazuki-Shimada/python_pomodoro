from pathlib import Path

from dotenv import load_dotenv
from sqlalchemy import create_engine, event
from sqlalchemy.orm import declarative_base, sessionmaker

# backend/.env を明示的に読み込む（起動ディレクトリに依存しない）。
backend_dir = Path(__file__).resolve().parent.parent
load_dotenv(backend_dir / ".env")

SQLITE_DATABASE_URL = f"sqlite:///{backend_dir / 'pomodoro.db'}"

engine = create_engine(
    SQLITE_DATABASE_URL,
    connect_args={"check_same_thread": False},
)


@event.listens_for(engine, "connect")
def set_sqlite_foreign_keys(dbapi_connection, connection_record):
    """SQLite の外部キー制約を接続ごとに有効化する。"""
    cursor = dbapi_connection.cursor()
    cursor.execute("PRAGMA foreign_keys=ON")
    cursor.close()


SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def get_db():
    """リクエストごとにDBセッションを作成し、終了時に必ず閉じる。"""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
