import React, { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useI18n } from '../i18n'
import { setUser } from '../state/store'

function genOtp() { return ('' + Math.floor(100000 + Math.random()*900000)) }

export default function Login() {
  const { t } = useI18n()
  const nav = useNavigate()
  const loc = useLocation()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [phone, setPhone] = useState('')
  const [otp, setOtp] = useState('')
  const [serverOtp, setServerOtp] = useState('')
  const [otpSent, setOtpSent] = useState(false)

  useEffect(() => {
    const qp = new URLSearchParams(loc.search)
    const demo = qp.get('demo')
    if (demo === '1' || demo === 'true') {
      ;(async () => { await setUser({ id: 'demo', username: 'Demo User', phone: '9999999999' }); nav('/patients') })()
    }
  }, [loc.search])

  async function onLoginPassword(e) {
    e.preventDefault()
    if (!username || !password) return
    await setUser({ id: username, username, phone: null })
    nav('/')
  }

  function onSendOtp(e) {
    e.preventDefault()
    if (!/^[0-9]{10}$/.test(phone)) return
    const code = genOtp()
    setServerOtp(code)
    localStorage.setItem('lastOtp:'+phone, code)
    setOtpSent(true)
  }
  async function onVerifyOtp(e) {
    e.preventDefault()
    const expected = localStorage.getItem('lastOtp:'+phone)
    if (otp && expected && otp === expected) {
      await setUser({ id: phone, username: phone, phone })
      nav('/')
    }
  }

  return (
    <div className="container">
      <div className="card">
        <h2 style={{ margin: 0 }}>{t.login}</h2>
        <form onSubmit={onLoginPassword}>
          <div className="field"><div className="label">{t.username}</div><input className="input" value={username} onChange={e=>setUsername(e.target.value)} /></div>
          <div className="field"><div className="label">{t.password}</div><input className="input" type="password" value={password} onChange={e=>setPassword(e.target.value)} /></div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn" type="submit">{t.login}</button>
            <button type="button" className="btn muted" onClick={async()=>{ await setUser({ id: 'demo', username: 'Demo User', phone: '9999999999' }); nav('/patients') }}>Demo Login</button>
          </div>
        </form>
      </div>

      <div className="card">
        <h3 style={{ marginTop: 0 }}>{t.signup}</h3>
        <form>
          <div className="field"><div className="label">{t.phone}</div><input className="input" inputMode="numeric" pattern="[0-9]*" maxLength={10} value={phone} onChange={e=>setPhone(e.target.value.replace(/\D/g,''))} /></div>
          <div className="row">
            <button className="btn secondary" onClick={onSendOtp}>{t.sendOtp}</button>
            <button className="btn" onClick={onVerifyOtp}>{t.verifyOtp}</button>
          </div>
          {otpSent && (
            <div className="field">
              <div className="label">{t.otp}</div>
              <input className="input" inputMode="numeric" pattern="[0-9]*" maxLength={6} value={otp} onChange={(e)=>setOtp(e.target.value.replace(/\D/g,''))} />
              <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 6 }} aria-live="polite">OTP: {serverOtp}</div>
            </div>
          )}
        </form>
      </div>
    </div>
  )
}
