import uuid
from datetime import datetime

from sqlalchemy import DateTime, ForeignKey, Integer, String, UniqueConstraint, func
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class FMCSAProspect(Base):
    """A discovered FMCSA record, kept separate from verified dispatch carriers."""

    __tablename__ = "fmcsa_prospects"
    __table_args__ = (
        UniqueConstraint("dot_number", "user_id", name="uq_fmcsa_prospect_dot_user"),
    )

    id: Mapped[str] = mapped_column(
        String(36), primary_key=True, default=lambda: str(uuid.uuid4())
    )
    dot_number: Mapped[str] = mapped_column(String(20), nullable=False)
    legal_name: Mapped[str] = mapped_column(String(255), nullable=False)
    phone: Mapped[str] = mapped_column(String(30), default="")
    street: Mapped[str] = mapped_column(String(255), default="")
    city: Mapped[str] = mapped_column(String(120), default="")
    state: Mapped[str] = mapped_column(String(2), default="")
    zip_code: Mapped[str] = mapped_column(String(20), default="")
    power_units: Mapped[int] = mapped_column(Integer, default=0)
    truck_units: Mapped[int] = mapped_column(Integer, default=0)
    total_drivers: Mapped[int] = mapped_column(Integer, default=0)
    cargo: Mapped[str] = mapped_column(String(500), default="")
    source_status: Mapped[str] = mapped_column(String(20), default="unknown")
    qualification_status: Mapped[str] = mapped_column(String(30), default="unverified")
    user_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("users.id"), nullable=False, index=True
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime, server_default=func.now()
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, server_default=func.now(), onupdate=func.now()
    )
