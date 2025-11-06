import React, { useEffect, useState, useRef } from 'react'
import { getUsers, getTasks, createRegistro, getRegistroByUser } from '../api'

export default function RegistrosView() {
  const [users, setUsers] = useState([])
  const [tasks, setTasks] = useState([])
  const [selectedUser, setSelectedUser] = useState('')
  const [registros, setRegistros] = useState([])
  const [form, setForm] = useState({ id_usuario: '', id_tarea: '', horas_trabajadas: '', fecha_trabajo: '' })
  const [message, setMessage] = useState(null)
  const timerRef = useRef(null)

  useEffect(() => {
    loadUsers()
    loadTasks()
  }, [])

  function showMessage(text, type = 'success', timeout = 4000) {
    setMessage({ text, type })
    if (timerRef.current) clearTimeout(timerRef.current)
    if (timeout > 0) timerRef.current = setTimeout(() => setMessage(null), timeout)
  }

  async function loadUsers() {
    try {
      const data = await getUsers()
      setUsers(Array.isArray(data) ? data : [])
    } catch (err) {
      showMessage(err.message || 'No se pudieron cargar usuarios', 'danger')
    }
  }

  async function loadTasks() {
    try {
      const data = await getTasks()
      setTasks(Array.isArray(data) ? data : [])
    } catch (err) {
      showMessage(err.message || 'No se pudieron cargar tareas', 'danger')
    }
  }

  async function loadRegistros(userId) {
    if (!userId) return setRegistros([])
    try {
      const data = await getRegistroByUser(userId)
      setRegistros(Array.isArray(data) ? data : [])
    } catch (err) {
      showMessage(err.message || 'No se pudieron cargar registros', 'danger')
    }
  }

  async function handleCreate(e) {
    e.preventDefault()
    try {
      const payload = { ...form, id_usuario: Number(form.id_usuario), id_tarea: Number(form.id_tarea), horas_trabajadas: Number(form.horas_trabajadas) }
      await createRegistro(payload)
      showMessage('Registro creado', 'success')
      setForm({ id_usuario: '', id_tarea: '', horas_trabajadas: '', fecha_trabajo: '' })
      if (selectedUser) await loadRegistros(selectedUser)
    } catch (err) {
      showMessage(err.message || 'Error al crear registro', 'danger')
    }
  }

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h3>Registros de Horas</h3>
      </div>

      {message && (
        <div className={`alert alert-${message.type} alert-dismissible`} role="alert">
          {message.text}
          <button type="button" className="btn-close" aria-label="Close" onClick={() => setMessage(null)}></button>
        </div>
      )}

      <div className="card mb-3 p-3">
        <div className="row g-2">
          <div className="col-md-4">
            <label className="form-label">Usuario</label>
            <select className="form-select" value={selectedUser} onChange={async (e) => { setSelectedUser(e.target.value); await loadRegistros(e.target.value) }}>
              <option value="">-- Seleccione --</option>
              {users.map(u => <option key={u.id_usuario || u.id} value={u.id_usuario || u.id}>{u.nombre} {u.apellido}</option>)}
            </select>
          </div>
          <div className="col-md-2 d-flex align-items-end">
            <button className="btn btn-secondary" onClick={() => loadRegistros(selectedUser)}>Recargar</button>
          </div>
        </div>
      </div>

      <div className="card p-3 mb-3">
        <h5>Nuevo registro</h5>
        <form onSubmit={handleCreate}>
          <div className="row g-2">
            <div className="col-md-3">
              <label className="form-label">Usuario</label>
              <select className="form-select" value={form.id_usuario} onChange={(e) => setForm({ ...form, id_usuario: e.target.value })} required>
                <option value="">-- Seleccione --</option>
                {users.map(u => <option key={u.id_usuario || u.id} value={u.id_usuario || u.id}>{u.nombre} {u.apellido}</option>)}
              </select>
            </div>
            <div className="col-md-3">
              <label className="form-label">Tarea</label>
              <select className="form-select" value={form.id_tarea} onChange={(e) => setForm({ ...form, id_tarea: e.target.value })} required>
                <option value="">-- Seleccione --</option>
                {tasks.map(t => <option key={t.id_tarea || t.id} value={t.id_tarea || t.id}>{t.nombre_tarea}</option>)}
              </select>
            </div>
            <div className="col-md-2">
              <label className="form-label">Horas</label>
              <input type="number" min="0" max="24" step="0.25" className="form-control" value={form.horas_trabajadas} onChange={(e) => setForm({ ...form, horas_trabajadas: e.target.value })} required />
            </div>
            <div className="col-md-2">
              <label className="form-label">Fecha</label>
              <input type="date" className="form-control" value={form.fecha_trabajo} onChange={(e) => setForm({ ...form, fecha_trabajo: e.target.value })} />
            </div>
            <div className="col-md-2 d-flex align-items-end">
              <button className="btn btn-primary w-100" type="submit">Guardar</button>
            </div>
          </div>
        </form>
      </div>

      <div className="card p-3">
        <h5>Lista de registros</h5>
        <div className="table-responsive">
          <table className="table table-striped">
            <thead>
              <tr>
                <th>ID</th>
                <th>Usuario</th>
                <th>Tarea</th>
                <th>Horas</th>
                <th>Fecha</th>
              </tr>
            </thead>
            <tbody>
              {(!registros || registros.length === 0) ? (
                <tr><td colSpan={5} className="text-muted">No hay registros.</td></tr>
              ) : registros.map(r => (
                <tr key={r.id_registro || r.id}>
                  <td>{r.id_registro || r.id}</td>
                  <td>{r.id_usuario}</td>
                  <td>{r.id_tarea}</td>
                  <td>{r.horas_trabajadas}</td>
                  <td>{r.fecha_trabajo}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
