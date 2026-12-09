-- Seed Data Awal: Manajemen Agenda Kampus (dari app/public/data/koleksi.json)

INSERT INTO kategori (nama) VALUES
    ('Pameran'),
    ('Seminar'),
    ('Sosialisasi'),
    ('Dies Natalis'),
    ('Politik Kampus');

INSERT INTO agenda (judul, kategori_id, tanggal, lokasi, penyelenggara) VALUES
    ('Pameran PKM Mahasiswa Teknik Informatika', (SELECT id FROM kategori WHERE nama = 'Pameran'), '1 November 2026', 'Gedung E - ITERA', 'HMIF ITERA'),
    ('Seminar Cyber Security', (SELECT id FROM kategori WHERE nama = 'Seminar'), '19 November 2026', 'Aula GK2 - ITERA', 'Raven Community ITERA'),
    ('Sosialisasi Kurikulum Baru Teknik Informatika', (SELECT id FROM kategori WHERE nama = 'Sosialisasi'), '20 November 2026', 'Aula GK2 - ITERA', 'Teknik Informatika ITERA'),
    ('Pengenalan Prodi Teknik Informatika Mahasiswa Baru', (SELECT id FROM kategori WHERE nama = 'Sosialisasi'), '26 Juli 2026', 'Aula GK1 - ITERA', 'PPLK ITERA'),
    ('Riuh Wisuda Ke-20 ITERA', (SELECT id FROM kategori WHERE nama = 'Pameran'), '27 November 2026', 'ITERA', 'ITERA'),
    ('Dies Natalis ITERA Ke-14', (SELECT id FROM kategori WHERE nama = 'Dies Natalis'), '12 November 2026', 'Aula GK2 - ITERA', 'ITERA'),
    ('Pemilihan Umum Raya KM ITERA', (SELECT id FROM kategori WHERE nama = 'Politik Kampus'), '18 Desember 2026', 'WICO GK2 - ITERA', 'KM ITERA'),
    ('Anugrah Humas ITERA (AHI)', (SELECT id FROM kategori WHERE nama = 'Pameran'), '12 Desember 2026', 'Pelataran Embung C - ITERA', 'Humas ITERA'),
    ('Sosialisasi Kuliah Kerja Nyata (KKN) ITERA Periode Ke-18', (SELECT id FROM kategori WHERE nama = 'Sosialisasi'), '14 November 2026', 'Aula GK2 - ITERA', 'KKN ITERA'),
    ('Sosialisasi Qris Tap dan Peresmian BRT ITERA', (SELECT id FROM kategori WHERE nama = 'Sosialisasi'), '10 Agustus 2026', 'Aula GK2 - ITERA', 'ITERA');
