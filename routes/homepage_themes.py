from datetime import datetime, timezone
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, Response
from pydantic import BaseModel, AwareDatetime, Field
from sqlalchemy import text
from sqlalchemy.orm import Session

from database import get_db
from routes.auth import get_current_admin, has_permission

router = APIRouter(prefix="/homepage-themes")


class Theme(BaseModel):
    theme: Literal["christmas", "newyear"]
    starts_at: AwareDatetime
    ends_at: AwareDatetime
    enabled: bool
    animations: bool
    message: str = Field(min_length=1, max_length=120)


@router.get("")
def schedule(response: Response, db: Session = Depends(get_db)):
    response.headers["Cache-Control"] = "no-store"
    rows = db.execute(text("SELECT * FROM homepage_themes ORDER BY theme")).mappings()
    return {"themes": [dict(row) for row in rows], "now": datetime.now(timezone.utc)}


@router.put("", dependencies=[Depends(get_current_admin), Depends(has_permission("manage_products"))])
def save(items: list[Theme], db: Session = Depends(get_db)):
    if len(items) != 2 or {i.theme for i in items} != {"christmas", "newyear"}:
        raise HTTPException(422, "Les deux thèmes sont requis.")
    a, b = sorted(items, key=lambda i: i.starts_at)
    if any(i.starts_at >= i.ends_at or not i.message.strip() for i in items):
        raise HTTPException(422, "Vérifiez les dates et les messages.")
    if a.enabled and b.enabled and a.ends_at > b.starts_at:
        raise HTTPException(422, "Les périodes actives se chevauchent.")
    for item in sorted(items, key=lambda i: i.theme):
        result = db.execute(text("""
            UPDATE homepage_themes SET starts_at=:starts_at, ends_at=:ends_at,
            enabled=:enabled, animations=:animations, message=:message WHERE theme=:theme
        """), item.model_dump())
        if not result.rowcount:
            raise HTTPException(409, "Initialisez les thèmes avec le script SQL.")
    db.commit()
    return {"saved": True}
