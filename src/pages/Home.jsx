import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useI18n } from '../i18n'
import { getPatients, getRole, setRole } from '../state/store'

export default function Home() {
  const { t } = useI18n()
  const [role, setRoleState] = useState('asha')
  const [stats, setStats] = useState({ due: 0, anc: 0 })

  useEffect(() => { (async () => { setRoleState(await getRole()) })() }, [])
  useEffect(() => { (async () => {
    const list = await getPatients()
    const due = list.filter(p => p.vaccinations?.some(v => !v.completed)).length
    const anc = list.filter(p => (p.ancVisits || 0) < 4).length
    setStats({ due, anc })
  })() }, [])

  async function onRoleChange(e) {
    const r = e.target.value
    setRoleState(r)
    await setRole(r)
  }

  return (
    <div className="container">
      <div className="row" style={{ marginBottom: 12 }}>
        <select className="input" value={role} onChange={onRoleChange} aria-label={t.role}>
          <option value="asha">{t.asha}</option>
          <option value="phc">{t.phc}</option>
        </select>
      </div>

      <div className="grid">
        <Link to="/patients/new" className="btn" style={{ textDecoration: 'none' }}>{t.newPatient}</Link>
        <Link to="/patients" className="btn secondary" style={{ textDecoration: 'none' }}>{t.searchPatient}</Link>
      </div>

      <div className="card">
        <h3 style={{ marginTop:0 }}>{t.reminders}</h3>
        <div className="grid">
          <div className="card"><div className="label">{t.vaccinationsDue}</div><div style={{ fontSize: 28, fontWeight: 700 }}>{stats.due}</div></div>
          <div className="card"><div className="label">{t.ancCheckups}</div><div style={{ fontSize: 28, fontWeight: 700 }}>{stats.anc}</div></div>
        </div>
      </div>
    </div>
  )
}
