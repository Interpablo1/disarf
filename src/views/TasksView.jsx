import React, { useEffect, useState, useRef } from 'react'
import { getProjects, getTasks, createTask, updateTask, deleteTask } from '../api'

export default function TasksView() {
  const [projects, setProjects] = useState([])
  const [tasks, setTasks] = useState([])
  const [selectedProject, setSelectedProject] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState(null)
  const timerRef = useRef(null)

  // task form
  const [showForm, setShowForm] = useState(false)
  const [formMode, setFormMode] = useState('create')
  const [selectedId, setSelectedId] = useState(null)
  const [form, setForm] = useState({ id_proyecto: '', nombre_tarea: '', descripcion: '', fecha_inicio: '', fecha_fin_estimada: '', porcentaje_avance: 0 })

  useEffect(() => {
    loadProjects()
    loadTasks()
    return () => { if (timerRef.current) clearTimeout(timerRef.current) }
  }, [])

  function showMessage(text, type = 'success', timeout = 4000) {
    setMessage({ text, type })
    if (timerRef.current) clearTimeout(timerRef.current)
    if (timeout > 0) timerRef.current = setTimeout(() => setMessage(null), timeout)
  }

  async function loadProjects() {
    try {
      const data = await getProjects()
      setProjects(Array.isArray(data) ? data : [])
    } catch (err) {
      showMessage(err.message || 'No se pudieron cargar proyectos', 'danger')
    }
  }

  async function loadTasks(proyectoId = selectedProject) {
    setLoading(true)
    try {
      const data = await getTasks(proyectoId || null)
      setTasks(Array.isArray(data) ? data : [])
    } catch (err) {
      showMessage(err.message || 'No se pudieron cargar tareas', 'danger')
    } finally {
      setLoading(false)
    }
  }

  function openCreate() {
    setFormMode('create')
    setSelectedId(null)
    setForm({ id_proyecto: selectedProject || '', nombre_tarea: '', descripcion: '', fecha_inicio: '', fecha_fin_estimada: '', porcentaje_avance: 0 })
    setShowForm(true)
  }

  function openEdit(t) {
    setFormMode('edit')
    setSelectedId(t.id_tarea || t.id)
    setForm({ id_proyecto: t.id_proyecto || t.id_proyecto, nombre_tarea: t.nombre_tarea || '', descripcion: t.descripcion || '', fecha_inicio: t.fecha_inicio ? t.fecha_inicio.split('T')[0] : '', fecha_fin_estimada: t.fecha_fin_estimada ? t.fecha_fin_estimada.split('T')[0] : '', porcentaje_avance: t.porcentaje_avance || 0 })
    setShowForm(true)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    try {
      const payload = { id_proyecto: Number(form.id_proyecto), nombre_tarea: form.nombre_tarea, descripcion: form.descripcion, fecha_inicio: form.fecha_inicio, fecha_fin_estimada: form.fecha_fin_estimada, porcentaje_avance: Number(form.porcentaje_avance) }
      if (formMode === 'create') {
        await createTask(payload)
        showMessage('Tarea creada', 'success')
      } else {
        await updateTask(selectedId, payload)
        showMessage('Tarea actualizada', 'success')
      }
      setShowForm(false)
      await loadTasks()
    } catch (err) {
      showMessage(err.message || 'Error al guardar tarea', 'danger')
    }
  }

  async function handleDelete(id) {
    if (!confirm('¿Eliminar tarea?')) return
    try {
      await deleteTask(id)
      showMessage('Tarea eliminada', 'success')
      await loadTasks()
    } catch (err) {
      showMessage(err.message || 'Error al eliminar tarea', 'danger')
    }
  }

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h3>Tareas</h3>
        <div>
          <button className="btn btn-primary me-2" onClick={openCreate}>Crear tarea</button>
          <button className="btn btn-secondary" onClick={() => loadTasks()}>Recargar</button>
        </div>
      </div>

      {message && (
        <div className={`alert alert-${message.type} alert-dismissible`} role="alert">
          {message.text}
          <button type="button" className="btn-close" aria-label="Close" onClick={() => setMessage(null)}></button>
        </div>
      )}

      <div className="card mb-3 p-3">
        <div className="row g-2 align-items-end">
          <div className="col-md-6">
            <label className="form-label">Filtrar por proyecto</label>
            <select className="form-select" value={selectedProject} onChange={async (e) => { setSelectedProject(e.target.value); await loadTasks(e.target.value) }}>
              <option value="">-- Todos --</option>
              {projects.map(p => <option key={p.id_proyecto || p.id} value={p.id_proyecto || p.id}>{p.nombre_proyecto}</option>)}
            </select>
          </div>
        </div>
      </div>

      <div className="card p-3">
        {loading ? <div>Cargando tareas...</div> : (
          <div className="table-responsive">
            <table className="table table-striped">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Proyecto</th>
                  <th>Nombre</th>
                  <th>Descripción</th>
                  <th>Inicio</th>
                  <th>Fin estimada</th>
                  <th>% Avance</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {tasks.length === 0 ? <tr><td colSpan={8} className="text-muted">No hay tareas.</td></tr> : tasks.map(t => (
                  <tr key={t.id_tarea || t.id}>
                    <td>{t.id_tarea || t.id}</td>
                    <td>{t.nombre_proyecto || t.id_proyecto}</td>
                    <td>{t.nombre_tarea}</td>
                    <td>{t.descripcion}</td>
                    <td>{t.fecha_inicio ? t.fecha_inicio.split('T')[0] : ''}</td>
                    <td>{t.fecha_fin_estimada ? t.fecha_fin_estimada.split('T')[0] : ''}</td>
                    <td>{t.porcentaje_avance}</td>
                    <td>
                      <button className="btn btn-sm btn-outline-primary me-2" onClick={() => openEdit(t)}>Editar</button>
                      <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(t.id_tarea || t.id)}>Eliminar</button>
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
                <form onSubmit={handleSubmit}>
                  <div className="modal-header">
                    <h5 className="modal-title">{formMode === 'create' ? 'Crear tarea' : 'Editar tarea'}</h5>
                    <button type="button" className="btn-close" aria-label="Close" onClick={() => setShowForm(false)}></button>
                  </div>
                  <div className="modal-body">
                    <div className="mb-2">
                      <label className="form-label">Proyecto</label>
                      <select className="form-select" value={form.id_proyecto} onChange={(e) => setForm({ ...form, id_proyecto: e.target.value })} required>
                        <option value="">-- Seleccione --</option>
                        {projects.map(p => <option key={p.id_proyecto || p.id} value={p.id_proyecto || p.id}>{p.nombre_proyecto}</option>)}
                      </select>
                    </div>
                    <div className="mb-2">
                      <label className="form-label">Nombre de la tarea</label>
                      <input className="form-control" value={form.nombre_tarea} onChange={(e) => setForm({ ...form, nombre_tarea: e.target.value })} required />
                    </div>
                    <div className="mb-2">
                      <label className="form-label">Descripción</label>
                      <textarea className="form-control" value={form.descripcion} onChange={(e) => setForm({ ...form, descripcion: e.target.value })} />
                    </div>
                    <div className="row">
                      <div className="col-md-6 mb-2">
                        <label className="form-label">Fecha inicio</label>
                        <input type="date" className="form-control" value={form.fecha_inicio} onChange={(e) => setForm({ ...form, fecha_inicio: e.target.value })} />
                      </div>
                      <div className="col-md-6 mb-2">
                        <label className="form-label">Fecha fin estimada</label>
                        <input type="date" className="form-control" value={form.fecha_fin_estimada} onChange={(e) => setForm({ ...form, fecha_fin_estimada: e.target.value })} />
                      </div>
                    </div>
                    <div className="mb-2">
                      <label className="form-label">% Avance</label>
                      <input type="number" step="0.01" min="0" max="100" className="form-control" value={form.porcentaje_avance} onChange={(e) => setForm({ ...form, porcentaje_avance: e.target.value })} />
                    </div>
                  </div>
                  <div className="modal-footer">
                    <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>Cancelar</button>
                    <button type="submit" className="btn btn-primary">Guardar</button>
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

