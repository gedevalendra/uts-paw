-- Skema Basis Data: Manajemen Agenda Kampus (UTS PAW)
-- Database: agenda_kampus_124140142

CREATE TABLE kategori (
    id SERIAL PRIMARY KEY,
    nama VARCHAR(60) UNIQUE NOT NULL CHECK (char_length(trim(nama)) >= 2)
);

CREATE TABLE agenda (
    id SERIAL PRIMARY KEY,
    judul VARCHAR(150) NOT NULL CHECK (char_length(trim(judul)) >= 3),
    kategori_id INT NOT NULL REFERENCES kategori(id) ON DELETE RESTRICT,
    tanggal VARCHAR(50) NOT NULL CHECK (char_length(trim(tanggal)) >= 1),
    lokasi VARCHAR(150) NOT NULL CHECK (char_length(trim(lokasi)) >= 1),
    penyelenggara VARCHAR(150) NOT NULL CHECK (char_length(trim(penyelenggara)) >= 1),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
