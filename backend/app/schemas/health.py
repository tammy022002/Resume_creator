from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field


class HealthResponse(BaseModel):
    """Response schema for the backend health check endpoint."""

    status: Literal["ok"] = "ok"
    service: str = Field(..., examples=["ResumeAI API"])
    version: str = Field(..., examples=["0.1.0"])
    environment: str = Field(..., examples=["development"])
    timestamp: datetime
