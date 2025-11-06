import React, { useEffect, useState, useRef } from 'react'
import { getFiles, createFile } from '../api'

export default function FilesView() {
  const [files, setFiles] = useState([])
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({ bucket: '', tipo_archivo: '', ruta_archivo: '' })
  const [message, setMessage] = useState(null)
  const timerRef = useRef(null)

  useEffect(() => {
    loadFiles()
  }, [])

  function showMessage(text, type = 'success', timeout = 4000) {
    setMessage({ text, type })
    if (timerRef.current) clearTimeout(timerRef.current)
    if (timeout > 0) timerRef.current = setTimeout(() => setMessage(null), timeout)
  }

  async function loadFiles() {
    setLoading(true)
    try {
      const data = await getFiles()
      setFiles(Array.isArray(data) ? data : [])
    } catch (err) {
      showMessage(err.message || 'No se pudieron cargar archivos', 'danger')
    } finally {
      setLoading(false)
    }
  }

  async function handleCreate(e) {
    e.preventDefault()
    try {
      const payload = { ...form }
      await createFile(payload)
      showMessage('Archivo registrado', 'success')
      setForm({ bucket: '', tipo_archivo: '', ruta_archivo: '' })
      await loadFiles()
    } catch (err) {
      showMessage(err.message || 'Error al crear archivo', 'danger')
    }
  }

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h3>Archivos</h3>
      </div>

      {message && (
        <div className={`alert alert-${message.type} alert-dismissible`} role="alert">
          {message.text}
          <button type="button" className="btn-close" aria-label="Close" onClick={() => setMessage(null)}></button>
        </div>
      )}

      <div className="card mb-3 p-3">
        <h5>Subir / Registrar archivo</h5>
        <form onSubmit={handleCreate}>
          <div className="row g-2">
            <div className="col-md-3">
              <label className="form-label">Bucket</label>
              <input className="form-control" value={form.bucket} onChange={(e) => setForm({ ...form, bucket: e.target.value })} />
            </div>
            <div className="col-md-3">
              <label className="form-label">Tipo</label>
              <input className="form-control" value={form.tipo_archivo} onChange={(e) => setForm({ ...form, tipo_archivo: e.target.value })} />
            </div>
            <div className="col-md-4">
              <label className="form-label">Ruta (URL o path)</label>
              <input className="form-control" value={form.ruta_archivo} onChange={(e) => setForm({ ...form, ruta_archivo: e.target.value })} required />
            </div>
            <div className="col-md-2 d-flex align-items-end">
              <button className="btn btn-primary w-100" type="submit">Registrar</button>
            </div>
          </div>
        </form>
      </div>

      <div className="card p-3">
        <h5>Lista de archivos</h5>
        {loading ? <div>Cargando archivos...</div> : (
          <div className="table-responsive">
            <table className="table table-striped">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Bucket</th>
                  <th>Tipo</th>
                  <th>Ruta</th>
                </tr>
              </thead>
              <tbody>
                {(!files || files.length === 0) ? (
                  <tr><td colSpan={4} className="text-muted">No hay archivos registrados.</td></tr>
                ) : files.map(f => (
                  <tr key={f.id_archivo || f.id}>
                    <td>{f.id_archivo || f.id}</td>
                    <td>{f.bucket}</td>
                    <td>{f.tipo_archivo}</td>
                    <td>{f.ruta_archivo ? <a href={f.ruta_archivo} target="_blank" rel="noreferrer">ver</a> : ''}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
