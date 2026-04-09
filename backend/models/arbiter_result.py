"""ORM model: ArbiterResult — one per run (1:1 with Run)."""
from __future__ import annotations

import uuid

from sqlalchemy import ForeignKey, String, Text
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship

from database import Base


class ArbiterResult(Base):
    __tablename__ = "arbiter_results"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    run_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("runs.id", ondelete="CASCADE"), nullable=False, unique=True
    )
    final_answer: Mapped[str] = mapped_column(Text, nullable=False)
    decision_mode: Mapped[str] = mapped_column(String(32), nullable=False)
    winner: Mapped[str] = mapped_column(String(32), nullable=False)
    explanation: Mapped[str] = mapped_column(Text, nullable=False, default="")
    agent_scores: Mapped[dict] = mapped_column(JSONB, nullable=False, default=dict)

    # Relationships
    run: Mapped["Run"] = relationship("Run", back_populates="arbiter_result")  # noqa: F821
