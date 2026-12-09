from datetime import datetime

from sqlalchemy import CheckConstraint, DateTime, ForeignKey, Integer, String, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class Kategori(Base):
    __tablename__ = "kategori"
    __table_args__ = (
        CheckConstraint("char_length(trim(nama)) >= 2", name="kategori_nama_check"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    nama: Mapped[str] = mapped_column(String(60), unique=True, nullable=False)

    agenda_list: Mapped[list["Agenda"]] = relationship(back_populates="kategori_rel")


class Agenda(Base):
    __tablename__ = "agenda"
    __table_args__ = (
        CheckConstraint("char_length(trim(judul)) >= 3", name="agenda_judul_check"),
        CheckConstraint("char_length(trim(tanggal)) >= 1", name="agenda_tanggal_check"),
        CheckConstraint("char_length(trim(lokasi)) >= 1", name="agenda_lokasi_check"),
        CheckConstraint(
            "char_length(trim(penyelenggara)) >= 1",
            name="agenda_penyelenggara_check",
        ),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    judul: Mapped[str] = mapped_column(String(150), nullable=False)
    kategori_id: Mapped[int] = mapped_column(
        Integer,
        ForeignKey("kategori.id", ondelete="RESTRICT"),
        nullable=False,
    )
    tanggal: Mapped[str] = mapped_column(String(50), nullable=False)
    lokasi: Mapped[str] = mapped_column(String(150), nullable=False)
    penyelenggara: Mapped[str] = mapped_column(String(150), nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime,
        nullable=False,
        server_default=func.now(),
    )

    kategori_rel: Mapped[Kategori] = relationship(back_populates="agenda_list")
