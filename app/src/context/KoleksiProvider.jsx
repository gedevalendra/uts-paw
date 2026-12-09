import { useCallback, useEffect, useState } from 'react'
import { KoleksiContext } from './koleksiContext.js'

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

export function KoleksiProvider({ children }) {
  const [items, setItems] = useState([])
  const [kategoriList, setKategoriList] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const muatUlang = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [resAgenda, resKategori] = await Promise.all([
        fetch(`${API_URL}/agenda`),
        fetch(`${API_URL}/kategori`),
      ])
      if (!resAgenda.ok) {
        throw new Error(`Gagal memuat agenda (status ${resAgenda.status})`)
      }
      if (!resKategori.ok) {
        throw new Error(`Gagal memuat kategori (status ${resKategori.status})`)
      }
      const [dataAgenda, dataKategori] = await Promise.all([
        resAgenda.json(),
        resKategori.json(),
      ])
      setItems(dataAgenda)
      setKategoriList(dataKategori)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    muatUlang()
  }, [muatUlang])

  const tambah = async (item) => {
    const res = await fetch(`${API_URL}/agenda`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(item),
    })
    const data = await res.json().catch(() => null)
    if (!res.ok) {
      const pesan = Array.isArray(data?.detail)
        ? data.detail.map((d) => `${d.loc?.at(-1)}: ${d.msg}`).join('; ')
        : data?.detail || `Gagal menambah agenda (status ${res.status})`
      throw new Error(pesan)
    }
    setItems((lama) => [...lama, data])
    return data
  }

  const ubah = async (id, item) => {
    const res = await fetch(`${API_URL}/agenda/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(item),
    })
    const data = await res.json().catch(() => null)
    if (!res.ok) {
      const pesan = Array.isArray(data?.detail)
        ? data.detail.map((d) => `${d.loc?.at(-1)}: ${d.msg}`).join('; ')
        : data?.detail || `Gagal mengubah agenda (status ${res.status})`
      throw new Error(pesan)
    }
    setItems((lama) => lama.map((it) => (String(it.id) === String(id) ? data : it)))
    return data
  }

  const hapus = async (id) => {
    const res = await fetch(`${API_URL}/agenda/${id}`, {
      method: 'DELETE',
    })
    if (!res.ok) {
      const data = await res.json().catch(() => null)
      throw new Error(data?.detail || `Gagal menghapus agenda (status ${res.status})`)
    }
    setItems((lama) => lama.filter((item) => String(item.id) !== String(id)))
  }

  return (
    <KoleksiContext.Provider
      value={{ items, kategoriList, loading, error, tambah, ubah, hapus, muatUlang }}
    >
      {children}
    </KoleksiContext.Provider>
  )
}
