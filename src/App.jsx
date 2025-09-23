import React from 'react'
import { BrowserRouter, Routes, Route, Navigate, Link, useLocation } from 'react-router-dom'
import Header from './components/Header'
import Login from './pages/Login'
import Home from './pages/Home'
import Profile from './pages/Profile'
import Patients from './pages/Patients'
import PatientForm from './pages/PatientForm'
import { I18nProvider, useI18n } from './i18n'
import { getUser, logout } from './state/store'
import './styles.css'

function useAuth() {
  const [u, setU] = React.useState(undefined)
  React.useEffect(() => { (async () => setU(await getUser()))() }, [])
  return [u, setU]
}

function Layout({ children }) {
  const { t } = useI18n()
  const [user, setUser] = useAuth()
  const loc = useLocation()
  return (
    <div className="app-shell">
      <Header />
      <nav className="container navbar">
        <Link className="btn muted" to="/">{t.home}</Link>
        <Link className="btn muted" to="/profile">{t.profile}</Link>
        <Link className="btn muted" to="/patients">{t.patients}</Link>
        {user && <button className="btn danger" onClick={async ()=>{ await logout(); setUser(null) }}> {t.logout} </button>}
      </nav>
      <div className="footer-space"></div>
      {children}
    </div>
  )
}

function RequireAuth({ children }) {
  const [user] = useAuth()
  const loc = useLocation()
  if (user === undefined) return <div className="container"><div className="card">Loading…</div></div>
  return user ? children : <Navigate to="/login" state={{ from: loc }} replace />
}

export default function App() {
  return (
    <I18nProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Layout><Login /></Layout>} />
          <Route path="/" element={<RequireAuth><Layout><Home /></Layout></RequireAuth>} />
          <Route path="/profile" element={<RequireAuth><Layout><Profile /></Layout></RequireAuth>} />
          <Route path="/patients" element={<RequireAuth><Layout><Patients /></Layout></RequireAuth>} />
          <Route path="/patients/:id" element={<RequireAuth><Layout><PatientForm /></Layout></RequireAuth>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </I18nProvider>
  )
}
