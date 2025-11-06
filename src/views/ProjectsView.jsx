import React, { useEffect, useState, useRef } from 'react'
import { getProjects, createProject, updateProject, deleteProject } from '../api'

export default function ProjectsView() {
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState(null)
  const timerRef = useRef(null)

  // form state
  const [showForm, setShowForm] = useState(false)
  const [formMode, setFormMode] = useState('create') // create | edit
  const [selectedId, setSelectedId] = useState(null)
  const [form, setForm] = useState({ nombre_proyecto: '', descripcion: '', ubicacion: '', fecha_inicio: '', fecha_fin_estimada: '', presupuesto_total: '' })

  useEffect(() => {
    load()
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [])

  function showMessage(text, type = 'success', timeout = 4000) {
    setMessage({ text, type })
    if (timerRef.current) clearTimeout(timerRef.current)
    if (timeout > 0) timerRef.current = setTimeout(() => setMessage(null), timeout)
  }

  async function load() {
    setLoading(true)
    try {
      const data = await getProjects()
      setProjects(Array.isArray(data) ? data : [])
    } catch (err) {
      showMessage(err.message || 'No se pudieron cargar proyectos', 'danger')
    } finally {
      setLoading(false)
    }
  }

  function openCreate() {
    setFormMode('create')
    setForm({ nombre_proyecto: '', descripcion: '', ubicacion: '', fecha_inicio: '', fecha_fin_estimada: '', presupuesto_total: '' })
    setSelectedId(null)
    setShowForm(true)
  }

  function openEdit(p) {
    setFormMode('edit')
    setSelectedId(p.id_proyecto || p.id)
    setForm({ nombre_proyecto: p.nombre_proyecto || '', descripcion: p.descripcion || '', ubicacion: p.ubicacion || '', fecha_inicio: p.fecha_inicio ? p.fecha_inicio.split('T')[0] : '', fecha_fin_estimada: p.fecha_fin_estimada ? p.fecha_fin_estimada.split('T')[0] : '', presupuesto_total: p.presupuesto_total || '' })
    setShowForm(true)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    try {
      if (formMode === 'create') {
        await createProject(form)
        showMessage('Proyecto creado', 'success')
      } else {
        await updateProject(selectedId, form)
        showMessage('Proyecto actualizado', 'success')
      }
      setShowForm(false)
      await load()
    } catch (err) {
      showMessage(err.message || 'Error al guardar proyecto', 'danger')
    }
  }

  async function handleDelete(id) {
    if (!confirm('¿Eliminar proyecto? Esta acción eliminará tareas y datos relacionados.')) return
    try {
      await deleteProject(id)
      showMessage('Proyecto eliminado', 'success')
      await load()
    } catch (err) {
      showMessage(err.message || 'Error al eliminar proyecto', 'danger')
    }
  }

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h3>Proyectos</h3>
        <div>
          <button className="btn btn-primary me-2" onClick={openCreate}>Crear proyecto</button>
          <button className="btn btn-secondary" onClick={load}>Recargar</button>
        </div>
      </div>

      {message && (
        <div className={`alert alert-${message.type} alert-dismissible`} role="alert">
          {message.text}
          <button type="button" className="btn-close" aria-label="Close" onClick={() => setMessage(null)}></button>
        </div>
      )}

      {loading ? (
        <div>Cargando proyectos...</div>
      ) : (
        <div className="table-responsive">
          <table className="table table-striped">
            <thead>
              <tr>
                <th>ID</th>
                <th>Nombre</th>
                <th>Ubicación</th>
                <th>Fecha Inicio</th>
                <th>Fecha Fin Estimada</th>
                <th>Presupuesto</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {projects.length === 0 ? (
                <tr><td colSpan={7} className="text-muted">No hay proyectos.</td></tr>
              ) : projects.map(p => (
                <tr key={p.id_proyecto || p.id}>
                  <td>{p.id_proyecto || p.id}</td>
                  <td>{p.nombre_proyecto}</td>
                  <td>{p.ubicacion}</td>
                  <td>{p.fecha_inicio ? p.fecha_inicio.split('T')[0] : ''}</td>
                  <td>{p.fecha_fin_estimada ? p.fecha_fin_estimada.split('T')[0] : ''}</td>
                  <td>{p.presupuesto_total}</td>
                  <td>
                    <button className="btn btn-sm btn-outline-primary me-2" onClick={() => openEdit(p)}>Editar</button>
                    <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(p.id_proyecto || p.id)}>Eliminar</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showForm && (
        <div>
          <div className="modal-backdrop show" style={{ position: 'fixed', inset: 0, zIndex: 1050 }}></div>
          <div className="modal d-block" tabIndex="-1" role="dialog" style={{ zIndex: 1060 }}>
            <div className="modal-dialog" role="document">
              <div className="modal-content">
                <form onSubmit={handleSubmit}>
                  <div className="modal-header">
                    <h5 className="modal-title">{formMode === 'create' ? 'Crear proyecto' : 'Editar proyecto'}</h5>
                    <button type="button" className="btn-close" aria-label="Close" onClick={() => setShowForm(false)}></button>
                  </div>
                  <div className="modal-body">
                    <div className="mb-2">
                      <label className="form-label">Nombre</label>
                      <input className="form-control" value={form.nombre_proyecto} onChange={(e) => setForm({ ...form, nombre_proyecto: e.target.value })} required />
                    </div>
                    <div className="mb-2">
                      <label className="form-label">Descripción</label>
                      <textarea className="form-control" value={form.descripcion} onChange={(e) => setForm({ ...form, descripcion: e.target.value })} />
                    </div>
                    <div className="mb-2">
                      <label className="form-label">Ubicación</label>
                      <input className="form-control" value={form.ubicacion} onChange={(e) => setForm({ ...form, ubicacion: e.target.value })} />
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
                      <label className="form-label">Presupuesto total</label>
                      <input type="number" step="0.01" className="form-control" value={form.presupuesto_total} onChange={(e) => setForm({ ...form, presupuesto_total: e.target.value })} />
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

