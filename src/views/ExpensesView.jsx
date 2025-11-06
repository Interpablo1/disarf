import React, { useEffect, useState } from 'react'
import { getProjects, getCategories, getExpensesByProject, createExpense, createCategory } from '../api'

export default function ExpensesView() {
  const [projects, setProjects] = useState([])
  const [categories, setCategories] = useState([])
  const [selectedProject, setSelectedProject] = useState(null)
  const [expenses, setExpenses] = useState([])
  const [loading, setLoading] = useState(false)

  // form state for new expense
  const [descripcion, setDescripcion] = useState('')
  const [monto, setMonto] = useState('')
  const [fechaGasto, setFechaGasto] = useState('')
  const [categoriaId, setCategoriaId] = useState('')

  // category modal
  const [showCategory, setShowCategory] = useState(false)
  const [newCategoryName, setNewCategoryName] = useState('')

  // transient message
  const [message, setMessage] = useState(null)

  useEffect(() => {
    loadProjects()
    loadCategories()
  }, [])

  async function loadProjects() {
    try {
      const data = await getProjects()
      setProjects(Array.isArray(data) ? data : [])
    } catch (err) {
      setMessage({ text: err.message || 'No se pudieron cargar proyectos', type: 'danger' })
    }
  }

  async function loadCategories() {
    try {
      const data = await getCategories()
      setCategories(Array.isArray(data) ? data : [])
    } catch (err) {
      setMessage({ text: err.message || 'No se pudieron cargar categorías', type: 'danger' })
    }
  }

  async function loadExpenses(proyectoId) {
    if (!proyectoId) return
    setLoading(true)
    try {
      const data = await getExpensesByProject(proyectoId)
      setExpenses(Array.isArray(data) ? data : [])
    } catch (err) {
      setMessage({ text: err.message || 'No se pudieron cargar gastos', type: 'danger' })
    } finally {
      setLoading(false)
    }
  }

  async function handleCreateExpense(e) {
    e.preventDefault()
    if (!selectedProject) {
      setMessage({ text: 'Seleccione un proyecto', type: 'danger' })
      return
    }
    try {
      const payload = {
        id_proyecto: Number(selectedProject),
        descripcion,
        monto: Number(monto),
        fecha_gasto: fechaGasto,
        id_categoria_gasto: Number(categoriaId)
      }
      await createExpense(payload)
      setDescripcion('')
      setMonto('')
      setFechaGasto('')
      setCategoriaId('')
      setMessage({ text: 'Gasto creado', type: 'success' })
      await loadExpenses(selectedProject)
    } catch (err) {
      setMessage({ text: err.message || 'Error al crear gasto', type: 'danger' })
    }
  }

  async function handleCreateCategory(e) {
    e.preventDefault()
    try {
      await createCategory({ nombre_categoria: newCategoryName })
      setNewCategoryName('')
      setShowCategory(false)
      setMessage({ text: 'Categoría creada', type: 'success' })
      await loadCategories()
    } catch (err) {
      setMessage({ text: err.message || 'Error al crear categoría', type: 'danger' })
    }
  }

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h3>Gastos</h3>
        <div>
          <button className="btn btn-sm btn-outline-primary me-2" onClick={() => setShowCategory(true)}>+ Categoría</button>
        </div>
      </div>

      {message && (
        <div className={`alert alert-${message.type} alert-dismissible`} role="alert">
          {message.text}
          <button type="button" className="btn-close" aria-label="Close" onClick={() => setMessage(null)}></button>
        </div>
      )}

      <div className="card mb-4 p-3">
        <div className="row g-2">
          <div className="col-md-6">
            <label className="form-label">Proyecto</label>
            <select className="form-select" value={selectedProject || ''} onChange={async (e) => { setSelectedProject(e.target.value); await loadExpenses(e.target.value) }}>
              <option value="">-- Seleccione --</option>
              {projects.map(p => <option key={p.id_proyecto || p.id} value={p.id_proyecto || p.id}>{p.nombre_proyecto || p.nombre_proyecto}</option>)}
            </select>
          </div>
        </div>
      </div>

      <div className="row">
        <div className="col-md-5">
          <div className="card mb-3 p-3">
            <h5>Nuevo gasto</h5>
            <form onSubmit={handleCreateExpense}>
              <div className="mb-2">
                <label className="form-label">Descripción</label>
                <input className="form-control" value={descripcion} onChange={(e) => setDescripcion(e.target.value)} required />
              </div>
              <div className="mb-2">
                <label className="form-label">Monto</label>
                <input type="number" step="0.01" className="form-control" value={monto} onChange={(e) => setMonto(e.target.value)} required />
              </div>
              <div className="mb-2">
                <label className="form-label">Fecha</label>
                <input type="date" className="form-control" value={fechaGasto} onChange={(e) => setFechaGasto(e.target.value)} required />
              </div>
              <div className="mb-2">
                <label className="form-label">Categoría</label>
                <select className="form-select" value={categoriaId || ''} onChange={(e) => setCategoriaId(e.target.value)} required>
                  <option value="">-- Seleccione --</option>
                  {categories.map(c => <option key={c.id_categoria_gasto || c.id} value={c.id_categoria_gasto || c.id}>{c.nombre_categoria || c.nombre_categoria}</option>)}
                </select>
              </div>
              <div className="d-grid">
                <button className="btn btn-primary" type="submit">Crear gasto</button>
              </div>
            </form>
          </div>
        </div>

        <div className="col-md-7">
          <div className="card p-3">
            <h5>Gastos del proyecto</h5>
            {loading ? (
              <div>Cargando...</div>
            ) : (
              <div className="table-responsive">
                <table className="table table-sm">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Descripción</th>
                      <th>Monto</th>
                      <th>Fecha</th>
                      <th>Categoría</th>
                    </tr>
                  </thead>
                  <tbody>
                    {expenses.length === 0 ? (
                      <tr><td colSpan={5} className="text-muted">No hay gastos.</td></tr>
                    ) : expenses.map(g => (
                      <tr key={g.id_gasto || g.id}>
                        <td>{g.id_gasto || g.id}</td>
                        <td>{g.descripcion}</td>
                        <td>{g.monto}</td>
                        <td>{g.fecha_gasto}</td>
                        <td>{g.nombre_categoria || g.nombre_categoria}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>

      {showCategory && (
        <div>
          <div className="modal-backdrop show" style={{ position: 'fixed', inset: 0, zIndex: 1050 }}></div>
          <div className="modal d-block" tabIndex="-1" role="dialog" style={{ zIndex: 1060 }}>
            <div className="modal-dialog" role="document">
              <div className="modal-content">
                <form onSubmit={handleCreateCategory}>
                  <div className="modal-header">
                    <h5 className="modal-title">Crear categoría</h5>
                    <button type="button" className="btn-close" aria-label="Close" onClick={() => setShowCategory(false)}></button>
                  </div>
                  <div className="modal-body">
                    <div className="mb-3">
                      <label className="form-label">Nombre</label>
                      <input className="form-control" value={newCategoryName} onChange={(e) => setNewCategoryName(e.target.value)} required />
                    </div>
                  </div>
                  <div className="modal-footer">
                    <button type="button" className="btn btn-secondary" onClick={() => setShowCategory(false)}>Cancelar</button>
                    <button type="submit" className="btn btn-primary">Crear</button>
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
