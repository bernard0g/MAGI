"""ORM model: Run."""
from __future__ import annotations

import uuid
from datetime import datetime, timezone

from sqlalchemy import DateTime, ForeignKey, Integer, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from database import Base


class Run(Base):
    __tablename__ = "runs"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    conversation_id: Mapped[str | None] = mapped_column(
        String(36), ForeignKey("conversations.id", ondelete="SET NULL"), nullable=True
    )
    prompt: Mapped[str] = mapped_column(Text, nullable=False)
    routing_mode: Mapped[str] = mapped_column(String(64), nullable=False, default="ollama")
    decision_mode: Mapped[str] = mapped_column(String(32), nullable=False)
    winner: Mapped[str] = mapped_column(String(32), nullable=False)
    duration_ms: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )

    # Relationships
    conversation: Mapped["Conversation | None"] = relationship(  # noqa: F821
        "Conversation", back_populates="runs"
    )
    agent_results: Mapped[list["AgentResult"]] = relationship(  # noqa: F821
        "AgentResult", back_populates="run", cascade="all, delete-orphan"
    )
    arbiter_result: Mapped["ArbiterResult | None"] = relationship(  # noqa: F821
        "ArbiterResult", back_populates="run", uselist=False, cascade="all, delete-orphan"
    )
