import React, { useEffect, useState } from 'react'
import { useI18n } from '../i18n'
import { getSyncStatus, trySync, onNetworkChange } from '../state/store'

export default function Header({ onMenu }) {
  const { t, lang, setLang } = useI18n()
  const [sync, setSync] = useState({ status: 'ok', pending: 0 })

  async function refresh() {
    const s = await getSyncStatus()
    setSync(s)
  }
  useEffect(() => {
    refresh()
    const off = onNetworkChange(async () => { await trySync(); refresh() })
    const int = setInterval(async () => { await trySync(); refresh() }, 5000)
    return () => { off(); clearInterval(int) }
  }, [])

  return (
    <header className="app-header">
      <div className="brand" role="banner">
        <div className="brand-logo">⛑️</div>
        <span>{t.appName}</span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div className={`sync-indicator ${sync.status === 'ok' ? 'sync-ok' : sync.status === 'pending' ? 'sync-pending' : 'sync-error'}`} aria-live="polite">
          <span>{sync.status === 'ok' ? '☁️' : sync.status === 'pending' ? '⛅' : '⚠️'}</span>
          <span>{sync.status === 'ok' ? t.syncOk : sync.status === 'pending' ? `${t.syncPending} (${sync.pending})` : t.syncError}</span>
        </div>
        <select className="lang-select" aria-label={t.language} value={lang} onChange={(e) => setLang(e.target.value)}>
          <option value="en">EN</option>
          <option value="hi">हिं</option>
          <option value="mr">मरा</option>
        </select>
      </div>
    </header>
  )
}
