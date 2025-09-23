import React, { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useI18n } from '../i18n'
import { addPatient, getPatients, updatePatient } from '../state/store'

function useSpeech(setter) {
  const recRef = useRef(null)
  function start() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SR) return
    const rec = new SR()
    rec.lang = 'en-IN'
    rec.interimResults = false
    rec.maxAlternatives = 1
    rec.onresult = (e) => {
      const t = e.results[0][0].transcript
      setter((prev) => (prev ? (prev + ' ' + t) : t))
    }
    rec.onerror = () => {}
    recRef.current = rec
    rec.start()
  }
  return { start }
}

export default function PatientForm() {
  const { t } = useI18n()
  const nav = useNavigate()
  const params = useParams()
  const editId = params.id === 'new' ? null : params.id
  const [loading, setLoading] = useState(!!editId)
  const [name, setName] = useState('')
  const [address, setAddress] = useState('')
  const [age, setAge] = useState('')
  const [gender, setGender] = useState('Female')
  const [village, setVillage] = useState('')
  const [phone, setPhone] = useState('')
  const [familyMembers, setFamilyMembers] = useState(1)
  const [conditions, setConditions] = useState([])
  const [vaccinations, setVaccinations] = useState([{ name: 'TT', date: '', completed: false }])
  const [ancVisits, setAncVisits] = useState(0)

  useEffect(() => { (async () => {
    if (!editId) return setLoading(false)
    const list = await getPatients()
    const p = list.find(x => x.id === editId)
    if (p) {
      setName(p.name||''); setAddress(p.address||''); setAge(String(p.age||'')); setGender(p.gender||'Female'); setVillage(p.village||''); setPhone(p.phone||'');
      setFamilyMembers(p.familyMembers||1); setConditions(p.conditions||[]); setVaccinations(p.vaccinations||[{ name:'TT', date:'', completed:false }]); setAncVisits(p.ancVisits||0)
    }
    setLoading(false)
  })() }, [editId])

  async function onSubmit(e) {
    e.preventDefault()
    const data = { name, address, age: Number(age)||0, gender, village, phone, familyMembers: Number(familyMembers)||0, conditions, vaccinations, ancVisits: Number(ancVisits)||0 }
    if (editId) { await updatePatient(editId, data) } else { await addPatient(data) }
    nav('/patients')
  }

  const vsName = useSpeech(setName)
  const vsAddress = useSpeech(setAddress)

  const conditionOptions = useMemo(() => ['ASHA', 'PHC', 'High-risk', 'Diabetic', 'Hypertensive'], [])

  if (loading) return <div className="container"><div className="card">Loading…</div></div>

  return (
    <div className="container">
      <div className="card">
        <h3 style={{ marginTop: 0 }}>{editId ? t.editPatient : t.addPatient}</h3>
        <form onSubmit={onSubmit}>
          <div className="field"><div className="label">{t.name}</div>
            <div className="row">
              <input className="input" value={name} onChange={(e)=>setName(e.target.value)} />
              <button type="button" className="voice-btn" onClick={vsName.start}>{t.voiceInput}</button>
            </div>
          </div>
          <div className="field"><div className="label">{t.address}</div>
            <div className="row">
              <input className="input" value={address} onChange={(e)=>setAddress(e.target.value)} />
              <button type="button" className="voice-btn" onClick={vsAddress.start}>{t.voiceInput}</button>
            </div>
          </div>
          <div className="row">
            <div className="field"><div className="label">{t.age}</div><input className="input" inputMode="numeric" value={age} onChange={(e)=>setAge(e.target.value.replace(/\D/g,''))} /></div>
            <div className="field"><div className="label">{t.gender}</div>
              <select className="input" value={gender} onChange={(e)=>setGender(e.target.value)}>
                <option>{t.male}</option>
                <option>{t.female}</option>
                <option>{t.other}</option>
              </select>
            </div>
          </div>
          <div className="row">
            <div className="field"><div className="label">{t.village}</div><input className="input" value={village} onChange={(e)=>setVillage(e.target.value)} /></div>
            <div className="field"><div className="label">{t.phoneShort}</div><input className="input" value={phone} inputMode="numeric" onChange={(e)=>setPhone(e.target.value.replace(/\D/g,''))} /></div>
          </div>

          <div className="row">
            <div className="field"><div className="label">{t.familyMembers}</div><input className="input" value={familyMembers} inputMode="numeric" onChange={(e)=>setFamilyMembers(e.target.value.replace(/\D/g,''))} /></div>
            <div className="field"><div className="label">{t.ancVisits}</div><input className="input" value={ancVisits} inputMode="numeric" onChange={(e)=>setAncVisits(e.target.value.replace(/\D/g,''))} /></div>
          </div>

          <div className="field"><div className="label">{t.conditions}</div>
            <div className="row" style={{ flexWrap: 'wrap' }}>
              {conditionOptions.map(tag => (
                <label key={tag} className="badge" style={{ cursor: 'pointer' }}>
                  <input type="checkbox" checked={conditions.includes(tag)} onChange={(e)=>{
                    if (e.target.checked) setConditions([...conditions, tag])
                    else setConditions(conditions.filter(x=>x!==tag))
                  }} />
                  <span style={{ marginLeft: 6 }}>{tag}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="field"><div className="label">{t.vaccinations}</div>
            {vaccinations.map((v, i) => (
              <div key={i} className="row">
                <input className="input" placeholder="Name" value={v.name} onChange={(e)=>{
                  const arr = vaccinations.slice(); arr[i] = { ...arr[i], name: e.target.value }; setVaccinations(arr)
                }} />
                <input className="input" type="date" value={v.date} onChange={(e)=>{
                  const arr = vaccinations.slice(); arr[i] = { ...arr[i], date: e.target.value }; setVaccinations(arr)
                }} />
                <label className="badge" style={{ cursor: 'pointer' }}>
                  <input type="checkbox" checked={v.completed} onChange={(e)=>{
                    const arr = vaccinations.slice(); arr[i] = { ...arr[i], completed: e.target.checked }; setVaccinations(arr)
                  }} />
                  <span style={{ marginLeft: 6 }}>Done</span>
                </label>
              </div>
            ))}
            <div className="row">
              <button type="button" className="btn muted" onClick={()=>setVaccinations(v => [...v, { name: '', date: '', completed: false }])}>Add Vaccine</button>
            </div>
          </div>

          <div className="row" style={{ marginTop: 8 }}>
            <button className="btn" type="submit">{t.save}</button>
            <button className="btn muted" type="button" onClick={()=>nav('/patients')}>{t.cancel}</button>
          </div>
        </form>
      </div>
    </div>
  )
}
