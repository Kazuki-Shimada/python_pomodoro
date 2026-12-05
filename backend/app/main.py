from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import Base, engine
from app.models import Item, PomodoroLog, User, UserSettings  # モデル登録
from app.routers import auth, users

app = FastAPI(title="Pomodoro Timer API", version="0.1.0")

# React 開発サーバーからのローカル通信を許可する。
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def create_tables():
    """アプリ起動時に定義済みテーブルをSQLiteへ作成する。"""
    Base.metadata.create_all(bind=engine)


app.include_router(auth.router)
app.include_router(users.router)
app.include_router(items.router)

@app.get("/")
def root():
    return {"message": "Pomodoro API is running"}
