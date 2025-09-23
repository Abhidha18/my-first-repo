import React, { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useI18n } from '../i18n'
import { deletePatient, getPatients } from '../state/store'

export default function Patients() {
  const { t } = useI18n()
  const [query, setQuery] = useState('')
  const [list, setList] = useState([])
  const nav = useNavigate()

  async function load() { setList(await getPatients()) }
  useEffect(() => { load() }, [])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return list
    return list.filter(p => [p.name, p.phone, p.gender, p.village].filter(Boolean).some(v => String(v).toLowerCase().includes(q)))
  }, [list, query])

  async function onDelete(id) {
    if (!confirm('Delete patient?')) return
    await deletePatient(id)
    load()
  }

  return (
    <div className="container">
      <div className="toolbar" style={{ marginBottom: 12 }}>
        <div className="search" style={{ flex: 1 }}>
          <span>🔎</span>
          <input placeholder={t.search} value={query} onChange={(e)=>setQuery(e.target.value)} />
        </div>
        <Link className="btn" to="/patients/new" style={{ textDecoration: 'none', width: 180 }}>{t.addPatient}</Link>
      </div>

      <div className="card">
        <table className="list">
          <thead>
            <tr>
              <th>{t.serial}</th>
              <th>{t.name}</th>
              <th>{t.phoneShort}</th>
              <th>{t.gender}</th>
              <th>{t.village}</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((p, idx) => (
              <tr key={p.id}>
                <td>{idx+1}</td>
                <td>{p.name}</td>
                <td>{p.phone}</td>
                <td>{p.gender}</td>
                <td>{p.village}</td>
                <td style={{ textAlign: 'right' }}>
                  <button className="btn muted" onClick={()=>nav(`/patients/${p.id}`)} style={{ width: 80 }}>Edit</button>
                  <button className="btn danger" onClick={()=>onDelete(p.id)} style={{ width: 80, marginLeft: 6 }}>Delete</button>
                  {p._pending && <span className="badge pending" style={{ marginLeft: 8 }}>{t.syncPending}</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
