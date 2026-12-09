# Rancangan Basis Data — Manajemen Agenda Kampus

**Database:** `agenda_kampus_124140142` (PostgreSQL)

## Diagram Relasi Tabel (ERD)

```mermaid
erDiagram
    KATEGORI ||--o{ AGENDA : "memiliki"

    KATEGORI {
        int id PK "SERIAL"
        varchar nama UK "VARCHAR(60), NOT NULL, CHECK len >= 2"
    }

    AGENDA {
        int id PK "SERIAL"
        varchar judul "VARCHAR(150), NOT NULL, CHECK len >= 3"
        int kategori_id FK "INT, NOT NULL, REFERENCES kategori(id) ON DELETE RESTRICT"
        varchar tanggal "VARCHAR(50), NOT NULL"
        varchar lokasi "VARCHAR(150), NOT NULL"
        varchar penyelenggara "VARCHAR(150), NOT NULL"
        timestamp created_at "TIMESTAMP, NOT NULL, DEFAULT CURRENT_TIMESTAMP"
    }
```

## Spesifikasi Tabel & Constraint

### 1. Tabel `kategori`
| Kolom | Tipe | Constraint | Keterangan |
|---|---|---|---|
| `id` | `SERIAL` | `PRIMARY KEY` | ID unik kategori (auto-increment) |
| `nama` | `VARCHAR(60)` | `UNIQUE`, `NOT NULL`, `CHECK (char_length(trim(nama)) >= 2)` | Nama kategori kegiatan (mis. `Seminar`, `Pameran`, `Sosialisasi`) |

### 2. Tabel `agenda` (Item)
| Kolom | Tipe | Constraint | Keterangan |
|---|---|---|---|
| `id` | `SERIAL` | `PRIMARY KEY` | ID unik agenda (auto-increment) |
| `judul` | `VARCHAR(150)` | `NOT NULL`, `CHECK (char_length(trim(judul)) >= 3)` | Judul agenda minimal 3 karakter |
| `kategori_id` | `INT` | `NOT NULL`, `FOREIGN KEY REFERENCES kategori(id) ON DELETE RESTRICT` | Relasi Many-to-One ke `kategori` |
| `tanggal` | `VARCHAR(50)` | `NOT NULL`, `CHECK (char_length(trim(tanggal)) >= 1)` | Tanggal pelaksanaan kegiatan |
| `lokasi` | `VARCHAR(150)` | `NOT NULL`, `CHECK (char_length(trim(lokasi)) >= 1)` | Tempat pelaksanaan |
| `penyelenggara` | `VARCHAR(150)` | `NOT NULL`, `CHECK (char_length(trim(penyelenggara)) >= 1)` | Pihak penyelenggara kegiatan |
| `created_at` | `TIMESTAMP` | `NOT NULL`, `DEFAULT CURRENT_TIMESTAMP` | Waktu pencatatan data |
