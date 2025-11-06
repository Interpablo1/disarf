import React, { useEffect, useState, useRef } from 'react'
import { getTasks, getReportsByTask, createReport } from '../api'

export default function ReportsView() {
  const [tasks, setTasks] = useState([])
  const [selectedTask, setSelectedTask] = useState('')
  const [reports, setReports] = useState([])
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState(null)
  const timerRef = useRef(null)

  // form
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ id_tarea: '', fecha_reporte: '', descripcion_avance: '', porcentaje_avance: '', foto_evidencia: '' })

  useEffect(() => {
    loadTasks()
  }, [])

  function showMessage(text, type = 'success', timeout = 4000) {
    setMessage({ text, type })
    if (timerRef.current) clearTimeout(timerRef.current)
    if (timeout > 0) timerRef.current = setTimeout(() => setMessage(null), timeout)
  }

  async function loadTasks() {
    try {
      const data = await getTasks()
      setTasks(Array.isArray(data) ? data : [])
    } catch (err) {
      showMessage(err.message || 'No se pudieron cargar tareas', 'danger')
    }
  }

  async function loadReports(taskId) {
    if (!taskId) return setReports([])
    setLoading(true)
    try {
      const data = await getReportsByTask(taskId)
      setReports(Array.isArray(data) ? data : [])
    } catch (err) {
      showMessage(err.message || 'No se pudieron cargar reportes', 'danger')
    } finally {
      setLoading(false)
    }
  }

  async function handleCreate(e) {
    e.preventDefault()
    try {
      const payload = {
        id_tarea: Number(form.id_tarea),
        fecha_reporte: form.fecha_reporte,
        descripcion_avance: form.descripcion_avance,
        porcentaje_avance: Number(form.porcentaje_avance),
        foto_evidencia: form.foto_evidencia || null
      }
      await createReport(payload)
      setShowForm(false)
      setForm({ id_tarea: '', fecha_reporte: '', descripcion_avance: '', porcentaje_avance: '', foto_evidencia: '' })
      showMessage('Reporte creado', 'success')
      await loadReports(selectedTask || payload.id_tarea)
    } catch (err) {
      showMessage(err.message || 'Error al crear reporte', 'danger')
    }
  }

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h3>Reportes de avance</h3>
        <div>
          <button className="btn btn-sm btn-outline-primary" onClick={() => setShowForm(true)}>+ Reporte</button>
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
          <div className="col-md-6">
            <label className="form-label">Tarea</label>
            <select className="form-select" value={selectedTask} onChange={async (e) => { setSelectedTask(e.target.value); await loadReports(e.target.value) }}>
              <option value="">-- Seleccione --</option>
              {tasks.map(t => <option key={t.id_tarea || t.id} value={t.id_tarea || t.id}>{t.nombre_tarea}</option>)}
            </select>
          </div>
          <div className="col-md-6 d-flex align-items-end">
            <button className="btn btn-secondary" onClick={() => loadReports(selectedTask)}>Recargar</button>
          </div>
        </div>
      </div>

      <div className="card p-3">
        {loading ? <div>Cargando reportes...</div> : (
          <div className="table-responsive">
            <table className="table table-striped">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Fecha</th>
                  <th>Descripción</th>
                  <th>% Avance</th>
                  <th>Foto</th>
                </tr>
              </thead>
              <tbody>
                {reports.length === 0 ? <tr><td colSpan={5} className="text-muted">No hay reportes.</td></tr> : reports.map(r => (
                  <tr key={r.id_reporte || r.id}>
                    <td>{r.id_reporte || r.id}</td>
                    <td>{r.fecha_reporte}</td>
                    <td>{r.descripcion_avance}</td>
                    <td>{r.porcentaje_avance}</td>
                    <td>{r.foto_evidencia ? <a href={r.foto_evidencia} target="_blank" rel="noreferrer">ver</a> : ''}</td>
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
                    <h5 className="modal-title">Nuevo reporte</h5>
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
                      <label className="form-label">Fecha reporte</label>
                      <input type="date" className="form-control" value={form.fecha_reporte} onChange={(e) => setForm({ ...form, fecha_reporte: e.target.value })} required />
                    </div>
                    <div className="mb-2">
                      <label className="form-label">Descripción avance</label>
                      <textarea className="form-control" value={form.descripcion_avance} onChange={(e) => setForm({ ...form, descripcion_avance: e.target.value })} required />
                    </div>
                    <div className="mb-2">
                      <label className="form-label">% Avance</label>
                      <input type="number" step="0.01" min="0" max="100" className="form-control" value={form.porcentaje_avance} onChange={(e) => setForm({ ...form, porcentaje_avance: e.target.value })} required />
                    </div>
                    <div className="mb-2">
                      <label className="form-label">Foto evidencia (URL)</label>
                      <input className="form-control" value={form.foto_evidencia} onChange={(e) => setForm({ ...form, foto_evidencia: e.target.value })} />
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
 
