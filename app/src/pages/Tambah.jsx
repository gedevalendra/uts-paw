import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import useKoleksi from '../hooks/useKoleksi.js'
import './Tambah.css'

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'
const AWAL = { judul: '', kategori: 'Seminar', tanggal: '', lokasi: '', penyelenggara: '' }

export default function Tambah() {
  const { kategoriList = [], tambah } = useKoleksi()
  const navigate = useNavigate()
  const [form, setForm] = useState(AWAL)
  const [galat, setGalat] = useState('')
  const [mengirim, setMengirim] = useState(false)

  // State fitur AI (Tugas 4)
  const [memuatAi, setMemuatAi] = useState(false)
  const [statusAi, setStatusAi] = useState('')
  const [galatAi, setGalatAi] = useState('')
  const [saranAi, setSaranAi] = useState(null) // { kategori, keyakinan, alasan, keyakinan_rendah }
  const aiControllerRef = useRef(null)

  const ubah = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const mintaSaranAi = async () => {
    if (form.judul.trim().length < 3) {
      setGalatAi('Isi judul kegiatan minimal 3 karakter terlebih dahulu sebelum meminta saran AI.')
      return
    }
    setGalatAi('')
    setStatusAi('Meminta saran kategori AI... perkiraan 2–5 detik.')
    setMemuatAi(true)

    const controller = new AbortController()
    aiControllerRef.current = controller

    try {
      const res = await fetch(`${API_URL}/agenda/saran-kategori`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          judul: form.judul.trim(),
          penyelenggara: form.penyelenggara.trim(),
          lokasi: form.lokasi.trim(),
        }),
        signal: controller.signal,
      })
      const data = await res.json().catch(() => null)

      if (res.status === 502) {
        setGalatAi(`Layanan AI bermasalah (HTTP 502): ${data?.detail || 'Keluaran model tidak valid.'}`)
        setStatusAi('')
        return
      }
      if (!res.ok) {
        setGalatAi(data?.detail || `Gagal meminta saran AI (HTTP ${res.status}).`)
        setStatusAi('')
        return
      }

      setSaranAi(data)
      if (!data.keyakinan_rendah) {
        setForm((prev) => ({ ...prev, kategori: data.kategori }))
        setStatusAi('Saran kategori diterapkan. Kamu tetap dapat mengubahnya secara manual.')
      } else {
        setStatusAi('Keyakinan model rendah. Silakan pilih kategori secara manual.')
      }
    } catch (err) {
      if (err.name === 'AbortError') {
        setStatusAi('Permintaan saran AI dibatalkan.')
      } else {
        setGalatAi(`Gagal terhubung ke server AI (${err.message}).`)
        setStatusAi('')
      }
    } finally {
      setMemuatAi(false)
      aiControllerRef.current = null
    }
  }

  const batalSaranAi = () => {
    if (aiControllerRef.current) {
      aiControllerRef.current.abort()
    }
  }

  const simpan = async (e) => {
    e.preventDefault()
    if (form.judul.trim().length < 3) {
      setGalat('Judul wajib diisi, minimal 3 karakter.')
      return
    }
    if (!form.tanggal.trim() || !form.lokasi.trim() || !form.penyelenggara.trim()) {
      setGalat('Tanggal, lokasi, dan penyelenggara wajib diisi.')
      return
    }

    setGalat('')
    setMengirim(true)
    try {
      await tambah({
        ...form,
        judul: form.judul.trim(),
        lokasi: form.lokasi.trim(),
        penyelenggara: form.penyelenggara.trim(),
      })
      navigate('/koleksi')
    } catch (err) {
      setGalat(err.message)
    } finally {
      setMengirim(false)
    }
  }

  return (
    <section className='w-full p-[5%] flex flex-col items-center justify-center'>
      <form className="formulir max-w-2xl flex flex-col " onSubmit={simpan} noValidate>
        <h1 className='text-4xl italic font-semibold'>Tambah Agenda Kegiatan Kampus</h1>

        <div className="">
          <label htmlFor="judul">Judul Kegiatan</label>
          <input id="judul" name="judul" value={form.judul} onChange={ubah} className='w-full' placeholder='ex. Seminar INFEST' />
          {galat && <p role="alert">{galat}</p>}
        </div>

        <div className="">
          <div className="flex items-center justify-between gap-2 mb-1">
            <label htmlFor="kategori">Kategori</label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={mintaSaranAi}
                disabled={memuatAi}
                className="px-3 py-1 text-xs font-semibold rounded-md bg-blue-600 text-white disabled:opacity-50"
              >
                {memuatAi ? 'Menganalisis...' : 'Saran Kategori AI'}
              </button>
              {memuatAi && (
                <button
                  type="button"
                  onClick={batalSaranAi}
                  className="px-3 py-1 text-xs font-semibold rounded-md border border-red-600 text-red-600 bg-white"
                >
                  Batal
                </button>
              )}
            </div>
          </div>

          <select className='w-full' id="kategori" name="kategori" value={form.kategori} onChange={ubah} >
            {kategoriList.length > 0 ? (
              kategoriList.map((k) => (
                <option key={k.id} value={k.nama}>
                  {k.nama}
                </option>
              ))
            ) : (
              <option value="Seminar">Seminar</option>
            )}
          </select>

          {statusAi && (
            <p role="status" className="text-xs text-blue-700 mt-1">
              {statusAi}
            </p>
          )}
          {galatAi && (
            <p role="alert" className="text-xs text-red-600 mt-1">
              {galatAi}
            </p>
          )}

          {saranAi && (
            <div className="mt-2 p-3 rounded-md border border-blue-200 bg-blue-50 text-sm">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="inline-block px-2 py-0.5 text-xs font-bold rounded-full bg-blue-200 text-blue-900">
                  Dibuat AI
                </span>
                <span className="text-xs text-slate-600">
                  Saran: <strong>{saranAi.kategori}</strong> ({Math.round(saranAi.keyakinan * 100)}%)
                </span>
              </div>
              {saranAi.keyakinan_rendah && (
                <p className="text-xs text-amber-800 bg-amber-100 px-2 py-1 rounded mb-2">
                  Model belum cukup yakin ({Math.round(saranAi.keyakinan * 100)}%). Silakan pilih kategori secara manual di dropdown atas.
                </p>
              )}
              <label htmlFor="alasan-ai" className="block text-xs font-semibold text-slate-700 mb-1">
                Catatan / Alasan AI (dapat diedit):
              </label>
              <textarea
                id="alasan-ai"
                rows={2}
                value={saranAi.alasan}
                onChange={(e) => setSaranAi((prev) => ({ ...prev, alasan: e.target.value }))}
                className="w-full p-2 text-xs rounded border border-slate-300 bg-white"
              />
            </div>
          )}
        </div>

        <div className="">
          <label htmlFor="tanggal">Tanggal</label>
          <input className='w-full' id="tanggal" name="tanggal" type="date" value={form.tanggal} onChange={ubah} />
        </div>
        <div className="">
          <label htmlFor="lokasi">Lokasi</label>
          <input className='w-full' id="lokasi" name="lokasi" type="text" value={form.lokasi} onChange={ubah} placeholder='ex. Aula GK2 - ITERA' />
        </div>
        <div className="">
          <label htmlFor="penyelenggara">Penyelenggara</label>
          <input className='w-full' id="penyelenggara" name="penyelenggara" type="text" value={form.penyelenggara} onChange={ubah} placeholder='ex. HMIF' />
        </div>
        <div className="flex items-center justify-between gap-4">
          <button
            type="reset"
            onClick={() => {
              setForm(AWAL)
              setGalat('')
              setSaranAi(null)
              setStatusAi('')
              setGalatAi('')
            }}
            className='bg-transparent outline outline-2 outline-gray-400 py-2 px-6 rounded-md w-full hover:scale-95 transition-all duration-200 ease-in-out'
          >
            Reset
          </button>
          <button type="submit" disabled={mengirim} className='bg-gray-800 outline outline-2 outline-gray-800 text-white py-2 px-6 rounded-md w-full hover:scale-95 transition-all duration-200 ease-in-out'>
            {mengirim ? 'Menyimpan...' : 'Simpan'}
          </button>
        </div>
      </form>
    </section>
  )
}
