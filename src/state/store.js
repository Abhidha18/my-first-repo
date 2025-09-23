import localforage from 'localforage'

const appStore = localforage.createInstance({ name: 'asha-app', storeName: 'app' })
const patientStore = localforage.createInstance({ name: 'asha-app', storeName: 'patients' })

export async function getUser() {
  return appStore.getItem('user')
}
export async function setUser(user) {
  await appStore.setItem('user', user)
}
export async function logout() {
  await appStore.removeItem('user')
}

export async function getRole() { return (await appStore.getItem('role')) || 'asha' }
export async function setRole(role) { await appStore.setItem('role', role) }

export async function getAttendance() {
  return (await appStore.getItem('attendance')) || {}
}
export async function markAttendance(dateKey) {
  const att = await getAttendance()
  att[dateKey] = true
  await appStore.setItem('attendance', att)
  return att
}

function uid() { return Math.random().toString(36).slice(2, 10) }

export async function getPatients() {
  const arr = (await patientStore.getItem('list')) || []
  return arr.sort((a,b) => (b.updatedAt||0) - (a.updatedAt||0))
}
async function setPatients(list) { await patientStore.setItem('list', list) }

export async function addPatient(data) {
  const list = await getPatients()
  const record = { id: uid(), ...data, updatedAt: Date.now(), _pending: true }
  list.unshift(record)
  await setPatients(list)
  await enqueueSync({ type: 'add', payload: record })
  return record
}
export async function updatePatient(id, patch) {
  const list = await getPatients()
  const idx = list.findIndex(p => p.id === id)
  if (idx === -1) return null
  list[idx] = { ...list[idx], ...patch, updatedAt: Date.now(), _pending: true }
  await setPatients(list)
  await enqueueSync({ type: 'update', payload: list[idx] })
  return list[idx]
}
export async function deletePatient(id) {
  const list = await getPatients()
  const idx = list.findIndex(p => p.id === id)
  if (idx === -1) return false
  const [removed] = list.splice(idx, 1)
  await setPatients(list)
  await enqueueSync({ type: 'delete', payload: { id: removed.id } })
  return true
}

const queueStore = localforage.createInstance({ name: 'asha-app', storeName: 'queue' })
export async function getQueue() { return (await queueStore.getItem('pending')) || [] }
async function setQueue(q) { await queueStore.setItem('pending', q) }
export async function enqueueSync(item) {
  const q = await getQueue()
  q.push({ id: uid(), ...item })
  await setQueue(q)
}
export async function clearQueue() { await setQueue([]) }

export async function trySync() {
  const q = await getQueue()
  if (!navigator.onLine) return { ok: false, pending: q.length }
  // Simulated sync: mark records as not pending
  const patients = await getPatients()
  const map = new Map(patients.map(p => [p.id, p]))
  q.forEach(e => {
    if (e.type === 'delete') { map.delete(e.payload.id); return }
    if (e.payload?.id && map.has(e.payload.id)) {
      map.set(e.payload.id, { ...map.get(e.payload.id), _pending: false })
    }
  })
  await setPatients(Array.from(map.values()))
  await clearQueue()
  return { ok: true, pending: 0 }
}

export async function getSyncStatus() {
  const q = await getQueue()
  if (!navigator.onLine) return { status: 'offline', pending: q.length }
  return q.length ? { status: 'pending', pending: q.length } : { status: 'ok', pending: 0 }
}

export function onNetworkChange(cb) {
  const handler = () => cb(navigator.onLine)
  window.addEventListener('online', handler)
  window.addEventListener('offline', handler)
  return () => { window.removeEventListener('online', handler); window.removeEventListener('offline', handler) }
}
