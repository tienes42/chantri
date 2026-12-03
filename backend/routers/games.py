import json
import os
from datetime import datetime, timezone

import jwt
from fastapi import APIRouter, Depends, Header, HTTPException, Query
from sqlalchemy import select
from sqlalchemy.orm import Session

from database.database import engine, get_db
from database.schema_guard import ensure_lesson_columns
from models.game import Game
from models.game_event import GameEvent
from models.game_session import GameSession
from models.lesson import Lesson
from models.user import User
from schemas.game import GameEventCreate, GameSessionCreate

router = APIRouter(prefix="/games", tags=["games"])

try:
    ensure_lesson_columns(engine)
except Exception:
    pass


FIREBASE_PROJECT_ID = os.getenv("FIREBASE_PROJECT_ID", "chantri")
_jwks = jwt.PyJWKClient(
    "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com"
)


def _verified_uid(authorization: str | None) -> str | None:
    """uid lấy từ Firebase ID token đã kiểm chữ ký; token thiếu/sai → None (chơi với tư cách khách)."""
    if not authorization or not authorization.startswith("Bearer "):
        return None
    token = authorization[len("Bearer "):].strip()
    try:
        key = _jwks.get_signing_key_from_jwt(token).key
        claims = jwt.decode(
            token,
            key,
            algorithms=["RS256"],
            audience=FIREBASE_PROJECT_ID,
            issuer=f"https://securetoken.google.com/{FIREBASE_PROJECT_ID}",
        )
    except Exception:
        return None
    uid = claims.get("sub")
    return uid if isinstance(uid, str) and 0 < len(uid) <= 128 else None


def _resolve_or_create_user(db: Session, uid: str | None, user_name: str | None) -> User:
    if uid:
        user = db.scalar(select(User).where(User.firebase_uid == uid))
        if user is None:
            uname = f"fb_{uid[:48]}"
            user = db.scalar(select(User).where(User.username == uname))
            if user is None:
                user = User(
                    username=uname,
                    firebase_uid=uid,
                    password_hash="firebase",
                    name=(user_name or "Người chơi")[:100],
                )
                db.add(user)
                db.commit()
                db.refresh(user)
            elif not user.firebase_uid:
                user.firebase_uid = uid
                db.commit()
        return user

    guest = db.scalar(select(User).where(User.username == "guest_player"))
    if guest is None:
        guest = User(
            username="guest_player",
            password_hash="guest",
            name="Khách trải nghiệm",
        )
        db.add(guest)
        db.commit()
        db.refresh(guest)
    return guest


def _resolve_game(db: Session, payload: GameSessionCreate) -> Game | None:
    if payload.game_id:
        game = db.get(Game, payload.game_id)
        if game is not None:
            return game

    if payload.lesson_id:
        game = db.scalar(select(Game).where(Game.lesson_id == payload.lesson_id))
        if game is not None:
            return game
        lesson = db.get(Lesson, payload.lesson_id)
        if lesson is not None:
            gtype = payload.game_key or payload.game_type or lesson.game_type or "simulation"
            game = Game(
                lesson_id=lesson.id,
                name=(lesson.game_title or lesson.title)[:200],
                game_type=gtype[:50],  # cột games.game_type là String(50)
            )
            db.add(game)
            db.commit()
            db.refresh(game)
            return game

    return None


@router.post("/sessions")
def create_session(
    payload: GameSessionCreate,
    db: Session = Depends(get_db),
    authorization: str | None = Header(default=None),
):
    game = _resolve_game(db, payload)
    if game is None:
        raise HTTPException(status_code=404, detail="Game not found")

    # payload.user_id / firebase_uid do trình duyệt tự khai → bỏ qua, chỉ tin token
    user = _resolve_or_create_user(db, _verified_uid(authorization), payload.user_name)

    session = GameSession(
        user_id=user.id,
        game_id=game.id,
    )
    db.add(session)
    db.commit()
    db.refresh(session)

    return {
        "id": session.id,
        "user_id": session.user_id,
        "firebase_uid": user.firebase_uid,
        "game_id": session.game_id,
        "started_at": session.started_at,
        "score": session.score,
    }


def _own_session(db: Session, session_id: int, authorization: str | None) -> GameSession:
    """Phiên của tài khoản đã đăng nhập chỉ chủ tài khoản được ghi; phiên khách thì ai cũng ghi được."""
    session = db.get(GameSession, session_id)
    if session is None:
        raise HTTPException(status_code=404, detail="Game session not found")
    owner = db.get(User, session.user_id)
    if owner is not None and owner.firebase_uid and owner.firebase_uid != _verified_uid(authorization):
        raise HTTPException(status_code=403, detail="Not your game session")
    return session


@router.post("/sessions/{session_id}/events")
def add_event(
    session_id: int,
    payload: GameEventCreate,
    db: Session = Depends(get_db),
    authorization: str | None = Header(default=None),
):
    _own_session(db, session_id, authorization)

    action = (payload.action or payload.event_type or payload.type or "").strip()
    if not action:
        raise HTTPException(status_code=422, detail="Missing action")
    event_data = payload.event_data
    if event_data is None and payload.payload is not None:
        event_data = json.dumps(payload.payload, ensure_ascii=False)
        if len(event_data) > 4000:
            raise HTTPException(status_code=422, detail="payload too large")

    event = GameEvent(
        session_id=session_id,
        action=action,
        event_data=event_data,
    )
    db.add(event)
    db.commit()
    db.refresh(event)
    return {"id": event.id, "status": "recorded"}


@router.post("/sessions/{session_id}/finish")
def finish_session(
    session_id: int,
    score: int | None = Query(default=None, ge=0, le=10000),
    db: Session = Depends(get_db),
    authorization: str | None = Header(default=None),
):
    session = _own_session(db, session_id, authorization)

    if session.finished_at is not None:
        raise HTTPException(status_code=409, detail="Game session already finished")

    session.finished_at = datetime.now(timezone.utc)
    session.score = score
    db.commit()
    return {"status": "finished", "session_id": session.id, "score": score}
