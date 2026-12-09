from datetime import datetime
from typing import Annotated

from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session, joinedload

from app.database import get_db
from app.models import Agenda, Kategori

app = FastAPI(title="API Manajemen Agenda Kampus")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_methods=["*"],
    allow_headers=["*"],
)

Sesi = Annotated[Session, Depends(get_db)]


class KategoriIn(BaseModel):
    nama: str = Field(min_length=2, max_length=60)


class KategoriOut(KategoriIn):
    id: int
    model_config = ConfigDict(from_attributes=True)


class AgendaIn(BaseModel):
    judul: str = Field(min_length=3, max_length=150)
    kategori: str = Field(min_length=2, max_length=60)
    tanggal: str = Field(min_length=1, max_length=50)
    lokasi: str = Field(min_length=1, max_length=150)
    penyelenggara: str = Field(min_length=1, max_length=150)


class AgendaOut(BaseModel):
    id: int
    judul: str
    kategori: str
    kategori_id: int
    tanggal: str
    lokasi: str
    penyelenggara: str
    created_at: datetime


def serialize_agenda(item: Agenda) -> AgendaOut:
    return AgendaOut(
        id=item.id,
        judul=item.judul,
        kategori=item.kategori_rel.nama,
        kategori_id=item.kategori_id,
        tanggal=item.tanggal,
        lokasi=item.lokasi,
        penyelenggara=item.penyelenggara,
        created_at=item.created_at,
    )


def resolve_kategori(db: Session, nama_kategori: str) -> Kategori:
    nama_bersih = nama_kategori.strip()
    kat = db.scalar(select(Kategori).where(Kategori.nama == nama_bersih))
    if kat is None:
        raise HTTPException(
            status_code=404,
            detail=f"Kategori '{nama_bersih}' tidak ditemukan",
        )
    return kat


@app.get("/")
def beranda():
    return {"pesan": "API Manajemen Agenda Kampus berjalan"}


@app.get("/kategori", response_model=list[KategoriOut])
def daftar_kategori(db: Sesi):
    return db.scalars(select(Kategori).order_by(Kategori.nama)).all()


@app.post("/kategori", response_model=KategoriOut, status_code=201)
def tambah_kategori(data: KategoriIn, db: Sesi):
    baru = Kategori(nama=data.nama.strip())
    db.add(baru)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=409, detail="Kategori sudah ada")
    db.refresh(baru)
    return baru


@app.get("/agenda", response_model=list[AgendaOut])
def daftar_agenda(
    db: Sesi,
    kategori: str | None = None,
    q: str | None = None,
):
    stmt = (
        select(Agenda)
        .options(joinedload(Agenda.kategori_rel))
        .order_by(Agenda.id)
    )
    if kategori:
        stmt = stmt.join(Agenda.kategori_rel).where(Kategori.nama == kategori.strip())
    if q:
        pola = f"%{q.strip()}%"
        stmt = stmt.where(
            Agenda.judul.ilike(pola)
            | Agenda.lokasi.ilike(pola)
            | Agenda.penyelenggara.ilike(pola)
        )
    hasil = db.scalars(stmt).all()
    return [serialize_agenda(item) for item in hasil]


@app.get("/agenda/{agenda_id}", response_model=AgendaOut)
def detail_agenda(agenda_id: int, db: Sesi):
    stmt = (
        select(Agenda)
        .options(joinedload(Agenda.kategori_rel))
        .where(Agenda.id == agenda_id)
    )
    item = db.scalar(stmt)
    if item is None:
        raise HTTPException(status_code=404, detail="Agenda tidak ditemukan")
    return serialize_agenda(item)


@app.post("/agenda", response_model=AgendaOut, status_code=201)
def tambah_agenda(data: AgendaIn, db: Sesi):
    kat = resolve_kategori(db, data.kategori)
    baru = Agenda(
        judul=data.judul.strip(),
        kategori_id=kat.id,
        tanggal=data.tanggal.strip(),
        lokasi=data.lokasi.strip(),
        penyelenggara=data.penyelenggara.strip(),
    )
    db.add(baru)
    db.commit()
    db.refresh(baru)
    baru.kategori_rel = kat
    return serialize_agenda(baru)


@app.put("/agenda/{agenda_id}", response_model=AgendaOut)
def ubah_agenda(agenda_id: int, data: AgendaIn, db: Sesi):
    stmt = (
        select(Agenda)
        .options(joinedload(Agenda.kategori_rel))
        .where(Agenda.id == agenda_id)
    )
    item = db.scalar(stmt)
    if item is None:
        raise HTTPException(status_code=404, detail="Agenda tidak ditemukan")

    kat = resolve_kategori(db, data.kategori)
    item.judul = data.judul.strip()
    item.kategori_id = kat.id
    item.tanggal = data.tanggal.strip()
    item.lokasi = data.lokasi.strip()
    item.penyelenggara = data.penyelenggara.strip()
    db.commit()
    db.refresh(item)
    item.kategori_rel = kat
    return serialize_agenda(item)


@app.delete("/agenda/{agenda_id}", status_code=204)
def hapus_agenda(agenda_id: int, db: Sesi):
    item = db.scalar(select(Agenda).where(Agenda.id == agenda_id))
    if item is None:
        raise HTTPException(status_code=404, detail="Agenda tidak ditemukan")
    db.delete(item)
    db.commit()
