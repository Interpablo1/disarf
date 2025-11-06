import React, { useEffect, useState, useRef } from 'react'
import { getUsers, getTasks, createAssignment, getAssignmentsByTask, getAssignmentsByUser, deleteAssignment } from '../api'

export default function AssignmentsView() {
  const [users, setUsers] = useState([])
  const [tasks, setTasks] = useState([])
  const [assignments, setAssignments] = useState([])
  const [filterTask, setFilterTask] = useState('')
  const [filterUser, setFilterUser] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState(null)
  const timerRef = useRef(null)

  // create form
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ id_tarea: '', id_usuario: '', fecha_asignacion: '' })

  useEffect(() => {
    loadUsers()
    loadTasks()
    // initial load of assignments (all)
    loadAssignments()
    return () => { if (timerRef.current) clearTimeout(timerRef.current) }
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

  async function loadAssignments(taskId = filterTask, userId = filterUser) {
    setLoading(true)
    try {
      let data = []
      if (taskId) data = await getAssignmentsByTask(taskId)
      else if (userId) data = await getAssignmentsByUser(userId)
      else {
        // if neither filter, try to load by first task (fallback) or empty
        data = []
      }
      setAssignments(Array.isArray(data) ? data : [])
    } catch (err) {
      showMessage(err.message || 'No se pudieron cargar asignaciones', 'danger')
    } finally {
      setLoading(false)
    }
  }

  async function handleCreate(e) {
    e.preventDefault()
    try {
      await createAssignment({ id_tarea: Number(form.id_tarea), id_usuario: Number(form.id_usuario), fecha_asignacion: form.fecha_asignacion })
      setShowForm(false)
      setForm({ id_tarea: '', id_usuario: '', fecha_asignacion: '' })
      showMessage('Asignación creada', 'success')
      await loadAssignments(filterTask, filterUser)
    } catch (err) {
      showMessage(err.message || 'Error al crear asignación', 'danger')
    }
  }

  async function handleDelete(id) {
    if (!confirm('¿Eliminar asignación?')) return
    try {
      await deleteAssignment(id)
      showMessage('Asignación eliminada', 'success')
      await loadAssignments(filterTask, filterUser)
    } catch (err) {
      showMessage(err.message || 'Error al eliminar asignación', 'danger')
    }
  }

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h3>Asignaciones</h3>
        <div>
          <button className="btn btn-sm btn-outline-primary" onClick={() => setShowForm(true)}>+ Asignar tarea</button>
        </div>
      </div>

      {message && (
        <div className={`alert alert-${message.type} alert-dismissible`} role="alert">
          {message.text}
          <button type="button" className="btn-close" aria-label="Close" onClick={() => setMessage(null)}></button>
        </div>
      )}

      <div className="card mb-3 p-3">
        <div className="row g-2">
          <div className="col-md-5">
            <label className="form-label">Filtrar por tarea</label>
            <select className="form-select" value={filterTask} onChange={async (e) => { setFilterTask(e.target.value); setFilterUser(''); await loadAssignments(e.target.value, '') }}>
              <option value="">-- Seleccione --</option>
              {tasks.map(t => <option key={t.id_tarea || t.id} value={t.id_tarea || t.id}>{t.nombre_tarea}</option>)}
            </select>
          </div>
          <div className="col-md-5">
            <label className="form-label">Filtrar por usuario</label>
            <select className="form-select" value={filterUser} onChange={async (e) => { setFilterUser(e.target.value); setFilterTask(''); await loadAssignments('', e.target.value) }}>
              <option value="">-- Seleccione --</option>
              {users.map(u => <option key={u.id_usuario || u.id} value={u.id_usuario || u.id}>{u.nombre} {u.apellido}</option>)}
            </select>
          </div>
          <div className="col-md-2 d-flex align-items-end">
            <button className="btn btn-secondary" onClick={() => loadAssignments(filterTask, filterUser)}>Recargar</button>
          </div>
        </div>
      </div>

      <div className="card p-3">
        {loading ? <div>Cargando asignaciones...</div> : (
          <div className="table-responsive">
            <table className="table table-striped">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>ID Tarea</th>
                  <th>Nombre tarea</th>
                  <th>ID Usuario</th>
                  <th>Usuario</th>
                  <th>Fecha asignación</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {assignments.length === 0 ? <tr><td colSpan={7} className="text-muted">No hay asignaciones.</td></tr> : assignments.map(a => (
                  <tr key={a.id_asignacion || a.id}>
                    <td>{a.id_asignacion || a.id}</td>
                    <td>{a.id_tarea}</td>
                    <td>{a.nombre_tarea || ''}</td>
                    <td>{a.id_usuario}</td>
                    <td>{(a.nombre || a.nombre_usuario) ? `${a.nombre || ''} ${a.apellido || ''}` : ''}</td>
                    <td>{a.fecha_asignacion}</td>
                    <td>
                      <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(a.id_asignacion || a.id)}>Eliminar</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showForm && (
        <div>
          <div className="modal-backdrop show" style={{ position: 'fixed', inset: 0, zIndex: 1050 }}></div>
          <div className="modal d-block" tabIndex="-1" role="dialog" style={{ zIndex: 1060 }}>
            <div className="modal-dialog" role="document">
              <div className="modal-content">
                <form onSubmit={handleCreate}>
                  <div className="modal-header">
                    <h5 className="modal-title">Asignar tarea</h5>
                    <button type="button" className="btn-close" aria-label="Close" onClick={() => setShowForm(false)}></button>
                  </div>
                  <div className="modal-body">
                    <div className="mb-2">
                      <label className="form-label">Tarea</label>
                      <select className="form-select" value={form.id_tarea} onChange={(e) => setForm({ ...form, id_tarea: e.target.value })} required>
                        <option value="">-- Seleccione --</option>
                        {tasks.map(t => <option key={t.id_tarea || t.id} value={t.id_tarea || t.id}>{t.nombre_tarea}</option>)}
                      </select>
                    </div>
                    <div className="mb-2">
                      <label className="form-label">Usuario</label>
                      <select className="form-select" value={form.id_usuario} onChange={(e) => setForm({ ...form, id_usuario: e.target.value })} required>
                        <option value="">-- Seleccione --</option>
                        {users.map(u => <option key={u.id_usuario || u.id} value={u.id_usuario || u.id}>{u.nombre} {u.apellido}</option>)}
                      </select>
                    </div>
                    <div className="mb-2">
                      <label className="form-label">Fecha asignación</label>
                      <input type="date" className="form-control" value={form.fecha_asignacion} onChange={(e) => setForm({ ...form, fecha_asignacion: e.target.value })} required />
                    </div>
                  </div>
                  <div className="modal-footer">
                    <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>Cancelar</button>
                    <button type="submit" className="btn btn-primary">Asignar</button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

