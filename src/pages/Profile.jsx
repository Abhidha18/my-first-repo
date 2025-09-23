import React, { useEffect, useState } from 'react'
import { useI18n } from '../i18n'
import { getAttendance, markAttendance, getUser } from '../state/store'
import { getPatients } from '../state/store'

export default function Profile() {
  const { t } = useI18n()
  const [att, setAtt] = useState({})
  const [user, setUserState] = useState(null)
  const [counts, setCounts] = useState({ patients: 0, visits: 0 })
  useEffect(() => { (async () => {
    const a = await getAttendance();
    setAtt(a);
    setUserState(await getUser());
    const p = await getPatients();
    const visits = Object.values(a).filter(Boolean).length;
    setCounts({ patients: p.length, visits });
  })() }, [])

  async function onMark() {
    const key = new Date().toISOString().slice(0,10)
    const a = await markAttendance(key)
    setAtt(a)
    const visits = Object.values(a).filter(Boolean).length
    setCounts((c) => ({ ...c, visits }))
  }

  const todayKey = new Date().toISOString().slice(0,10)

  return (
    <div className="container">
      <div className="card">
        <h3 style={{ marginTop: 0 }}>{t.profile}</h3>
        <div className="kv">
          <div>{t.name}</div><div>{user?.username || '-'}</div>
          <div>{t.phoneShort}</div><div>{user?.phone || '-'}</div>
          <div>Sector</div><div>A01</div>
        </div>
      </div>

      <div className="card">
        <h4 style={{ marginTop: 0 }}>{t.attendance}</h4>
        <div className="row">
          <button className="btn" onClick={onMark} disabled={!!att[todayKey]}>{t.markPresent}</button>
          <div className={`badge ${att[todayKey] ? 'synced' : 'pending'}`}>{t.today}: {att[todayKey] ? '✔' : '—'}</div>
        </div>
        <div style={{ marginTop: 10 }} className="label">{t.quickStats}</div>
        <div style={{ display:'flex', gap: 8, marginTop: 6 }}>
          <div className="badge">Patients: {counts.patients}</div>
          <div className="badge">Visits: {counts.visits}</div>
        </div>
      </div>
    </div>
  )
}
