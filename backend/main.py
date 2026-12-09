"""MAGI System — FastAPI application entry point (Milestone 1: with DB persistence)."""
from __future__ import annotations

import asyncio
import logging
from contextlib import asynccontextmanager
from typing import AsyncIterator

import truststore

# Use the OS certificate store, so antivirus HTTPS scanning (e.g. Kaspersky) doesn't break provider calls.
truststore.inject_into_ssl()

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from config import settings
from database import engine, Base

# Import all ORM models so Alembic and create_all can discover them
import models  # noqa: F401

from api.routes import magi, models as models_route, history
from api.routes import conversations, runs, actions
from api.routes import settings as settings_router_module

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)

logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncIterator[None]:
    """Application lifespan — attempt DB connection, start in degraded mode if DB unavailable."""
    logger.info("[startup] MAGI system starting...")
    db_available = False

    async def _probe_db() -> None:
        async with engine.begin() as conn:
            await conn.run_sync(Base.metadata.create_all)

    try:
        await asyncio.wait_for(_probe_db(), timeout=6.0)
        db_available = True
        logger.info("[startup] Database tables verified.")
    except asyncio.TimeoutError:
        logger.warning("[startup] PostgreSQL connection timed out — degraded mode (no persistence).")
    except Exception as e:
        logger.warning(
            f"[startup] PostgreSQL unavailable — degraded mode. "
            f"{type(e).__name__}: {e}"
        )

    logger.info("[startup] MAGI system ready%s.", "" if db_available else " (NO DATABASE)")
    yield
    logger.info("[shutdown] Disposing DB engine...")
    await engine.dispose()


app = FastAPI(
    title="MAGI System API",
    description="Multi-agent AI orchestration — MELCHIOR · BALTHASAR · CASPER",
    version="2.0.0",
    lifespan=lifespan,
)

# ── CORS ─────────────────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Routes ───────────────────────────────────────────────────────────────────
app.include_router(magi.router)
app.include_router(conversations.router)
app.include_router(runs.router)
app.include_router(settings_router_module.router)
app.include_router(models_route.router)
app.include_router(actions.router)
app.include_router(history.router)          # backward compat


@app.get("/health")
async def health():
    return {"status": "ok", "system": "MAGI", "version": "2.0.0"}
