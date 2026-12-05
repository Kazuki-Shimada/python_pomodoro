from datetime import datetime

from pydantic import BaseModel, EmailStr, Field


class UserSettingsRead(BaseModel):
    nickname: str = "ゲスト"
    avatar_icon: str = "🍅"
    work_minutes: int = 25
    short_break_minutes: int = 5
    long_break_minutes: int = 15
    bgm_type: str = "none"
    alarm_sound: str = "bell"
    theme: str = "light"

    model_config = {"from_attributes": True}


class UserSettingsUpdate(BaseModel):
    """指定されたフィールドだけ更新するため、全項目を任意入力にする。"""
    nickname: str | None = None
    avatar_icon: str | None = None
    work_minutes: int | None = Field(default=None, ge=1, le=180)
    short_break_minutes: int | None = Field(default=None, ge=1, le=60)
    long_break_minutes: int | None = Field(default=None, ge=1, le=120)
    bgm_type: str | None = None
    alarm_sound: str | None = None
    theme: str | None = None


class AuthRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


class UserRead(BaseModel):
    id: int
    email: EmailStr
    created_at: datetime
    settings: UserSettingsRead | None = None

    model_config = {"from_attributes": True}


class SignupResponse(Token):
    """登録直後もトークンを返し、フロントで即ログイン状態にできる。"""
    user: UserRead
