import React, { useEffect, useState, useRef } from 'react'
import { getUsers, createUser, updateUser, deleteUser, getRoles, createRole } from '../api'

export default function UsersView() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  // message: { text, type } where type is 'success'|'danger'|'info'
  const [message, setMessage] = useState(null)
  const messageTimer = useRef(null)

  const [showForm, setShowForm] = useState(false)
  const [formMode, setFormMode] = useState('create') // 'create' | 'edit'
  const [formData, setFormData] = useState({ nombre: '', apellido: '', correo: '', contrasena: '', rol_id: 4 })
  const [selectedId, setSelectedId] = useState(null)
  const [roles, setRoles] = useState([])
  const [activeTab, setActiveTab] = useState('consultar') // 'crear' | 'consultar' | 'roles'
  const [showCreateRole, setShowCreateRole] = useState(false)
  const [newRoleName, setNewRoleName] = useState('')

  useEffect(() => {
    load()
    loadRoles()
  }, [])

  async function load() {
    setLoading(true)
    // clear any previous message when reloading
    // (do not clear success messages automatically here to allow user to see them briefly)
    try {
      const data = await getUsers()
      setUsers(Array.isArray(data) ? data : [])
    } catch (err) {
      showMessage(err.message || 'Error al cargar usuarios', 'danger')
    } finally {
      setLoading(false)
    }
  }

  function showMessage(text, type = 'success', timeout = 4000) {
    // clear previous timer
    if (messageTimer.current) {
      clearTimeout(messageTimer.current)
      messageTimer.current = null
    }
    setMessage({ text, type })
    if (timeout > 0) {
      messageTimer.current = setTimeout(() => {
        setMessage(null)
        messageTimer.current = null
      }, timeout)
    }
  }

  async function loadRoles() {
    try {
      const data = await getRoles()
      setRoles(Array.isArray(data) ? data : [])
    } catch (err) {
      // show a brief warning (non-fatal)
      showMessage('No se pudieron cargar los roles', 'danger')
    }
  }

  function openCreate() {
    setFormMode('create')
    setFormData({ nombre: '', apellido: '', correo: '', contrasena: '', rol_id: 4 })
    setSelectedId(null)
    setActiveTab('crear')
  }

  function openEdit(user) {
    setFormMode('edit')
    setFormData({ nombre: user.nombre || '', apellido: user.apellido || '', correo: user.correo || '', contrasena: '' , rol_id: user.rol_id || 4 })
    setSelectedId(user.id_usuario || user.id || null)
    setActiveTab('consultar')
    setShowForm(true)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    try {
      if (formMode === 'create') {
        await createUser(formData)
        showMessage('Usuario creado correctamente', 'success')
      } else if (formMode === 'edit') {
        await updateUser(selectedId, formData)
        showMessage('Usuario actualizado correctamente', 'success')
      }
      setShowForm(false)
      setActiveTab('consultar')
      await load()
    } catch (err) {
      showMessage(err.message || 'Error al guardar usuario', 'danger')
    }
  }

  async function handleDelete(id) {
    if (!confirm('¿Eliminar usuario? Esta acción no se puede deshacer.')) return
    try {
      await deleteUser(id)
      await load()
      showMessage('Usuario eliminado', 'success')
    } catch (err) {
      showMessage(err.message || 'Error al eliminar', 'danger')
    }
  }

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h3>Usuarios</h3>
        <div>
          <button className="btn btn-primary me-2" onClick={openCreate}>Crear</button>
          <button className="btn btn-secondary" onClick={load}>Recargar</button>
        </div>
      </div>

      <ul className="nav nav-tabs mb-3">
        <li className="nav-item">
          <button className={`nav-link ${activeTab === 'consultar' ? 'active' : ''}`} onClick={() => setActiveTab('consultar')}>Consultar</button>
        </li>
        <li className="nav-item">
          <button className={`nav-link ${activeTab === 'crear' ? 'active' : ''}`} onClick={() => setActiveTab('crear')}>Crear</button>
        </li>
        <li className="nav-item">
          <button className={`nav-link ${activeTab === 'roles' ? 'active' : ''}`} onClick={() => setActiveTab('roles')}>Roles</button>
        </li>
      </ul>

      {message && (
        <div className={`alert alert-${message.type} alert-dismissible fade show`} role="alert">
          {message.text}
          <button type="button" className="btn-close" aria-label="Close" onClick={() => setMessage(null)}></button>
        </div>
      )}

      {activeTab === 'consultar' && (
        <>
          {loading ? (
            <div>Cargando usuarios...</div>
          ) : (
            <div className="table-responsive">
              <table className="table table-striped align-middle">
                <thead>
                  <tr>
                    <th>Id</th>
                    <th>Nombre</th>
                    <th>Correo</th>
                    <th>Rol</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.id_usuario || u.id}>
                      <td>{u.id_usuario || u.id}</td>
                      <td>{u.nombre} {u.apellido}</td>
                      <td>{u.correo}</td>
                      <td>{u.rol || u.rol_id}</td>
                      <td>
                        <button className="btn btn-sm btn-outline-primary me-2" onClick={() => openEdit(u)}>Editar</button>
                        <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(u.id_usuario || u.id)}>Eliminar</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      {activeTab === 'crear' && (
        <div className="card p-3">
          <form onSubmit={handleSubmit}>
            <div className="row">
              <div className="col-md-4 mb-3">
                <label className="form-label">Nombre</label>
                <input className="form-control" value={formData.nombre} onChange={(e) => setFormData({ ...formData, nombre: e.target.value })} required />
              </div>
              <div className="col-md-4 mb-3">
                <label className="form-label">Apellido</label>
                <input className="form-control" value={formData.apellido} onChange={(e) => setFormData({ ...formData, apellido: e.target.value })} required />
              </div>
              <div className="col-md-4 mb-3">
                <label className="form-label">Correo</label>
                <input type="email" className="form-control" value={formData.correo} onChange={(e) => setFormData({ ...formData, correo: e.target.value })} required />
              </div>
            </div>
            <div className="row">
              <div className="col-md-4 mb-3">
                <label className="form-label">Contraseña</label>
                <input type="password" className="form-control" value={formData.contrasena} onChange={(e) => setFormData({ ...formData, contrasena: e.target.value })} required />
              </div>
              <div className="col-md-4 mb-3">
                <label className="form-label">Rol</label>
                <select className="form-select" value={formData.rol_id} onChange={(e) => setFormData({ ...formData, rol_id: Number(e.target.value) })}>
                  {roles.length > 0 ? roles.map(r => <option key={r.id_rol || r.id} value={r.id_rol || r.id}>{r.nombre_rol || r.nombre}</option>) : (
                    <>
                      <option value={1}>Administrador</option>
                      <option value={2}>Arquitecto</option>
                      <option value={3}>Supervisor</option>
                      <option value={4}>Obrero</option>
                    </>
                  )}
                </select>
              </div>
              <div className="col-md-4 d-flex align-items-end mb-3">
                <div>
                  <button className="btn btn-primary me-2" type="submit">Crear usuario</button>
                  <button className="btn btn-outline-secondary" type="button" onClick={() => setActiveTab('consultar')}>Volver</button>
                </div>
              </div>
            </div>
          </form>
        </div>
      )}

      {activeTab === 'roles' && (
        <div className="card p-3">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h5 className="mb-0">Roles</h5>
            <div>
              <button className="btn btn-sm btn-outline-primary" onClick={() => setShowCreateRole(true)}>+ Rol</button>
            </div>
          </div>

          <div className="list-group">
            {roles.length === 0 ? <div className="text-muted">No hay roles cargados.</div> : roles.map(r => (
              <div key={r.id_rol || r.id} className="list-group-item d-flex justify-content-between align-items-center">
                <div>
                  <strong>{r.nombre_rol || r.nombre}</strong>
                </div>
                <div className="text-muted">ID: {r.id_rol || r.id}</div>
              </div>
            ))}
          </div>

          { /* Create role modal */ }
          {showCreateRole && (
            <div>
              <div className="modal-backdrop show" style={{ position: 'fixed', inset: 0, zIndex: 1050 }}></div>
              <div className="modal d-block" tabIndex="-1" role="dialog" style={{ zIndex: 1060 }}>
                <div className="modal-dialog" role="document">
                  <div className="modal-content">
                    <form onSubmit={async (e) => {
                      e.preventDefault()
                      try {
                        await createRole({ nombre_rol: newRoleName })
                        setShowCreateRole(false)
                        setNewRoleName('')
                        await loadRoles()
                        showMessage('Rol creado', 'success')
                      } catch (err) {
                        showMessage(err.message || 'Error al crear rol', 'danger')
                      }
                    }}>
                      <div className="modal-header">
                        <h5 className="modal-title">Crear rol</h5>
                        <button type="button" className="btn-close" aria-label="Close" onClick={() => setShowCreateRole(false)}></button>
                      </div>
                      <div className="modal-body">
                        <div className="mb-3">
                          <label className="form-label">Nombre del rol</label>
                          <input className="form-control" value={newRoleName} onChange={(e) => setNewRoleName(e.target.value)} required />
                        </div>
                        {message && message.type === 'danger' && <div className="alert alert-danger">{message.text}</div>}
                      </div>
                      <div className="modal-footer">
                        <button type="button" className="btn btn-secondary" onClick={() => setShowCreateRole(false)}>Cancelar</button>
                        <button type="submit" className="btn btn-primary">Crear</button>
                      </div>
                    </form>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Inline edit modal for Consultar */}
      {showForm && (
        <div>
          <div className="modal-backdrop show" style={{ position: 'fixed', inset: 0, zIndex: 1050 }}></div>
          <div className="modal d-block" tabIndex="-1" role="dialog" style={{ zIndex: 1060 }}>
            <div className="modal-dialog" role="document">
              <div className="modal-content">
                <form onSubmit={handleSubmit}>
                  <div className="modal-header">
                    <h5 className="modal-title">{formMode === 'create' ? 'Crear usuario' : 'Editar usuario'}</h5>
                    <button type="button" className="btn-close" aria-label="Close" onClick={() => setShowForm(false)}></button>
                  </div>
                  <div className="modal-body">
                    <div className="mb-3">
                      <label className="form-label">Nombre</label>
                      <input className="form-control" value={formData.nombre} onChange={(e) => setFormData({ ...formData, nombre: e.target.value })} required />
                    </div>
                    <div className="mb-3">
                      <label className="form-label">Apellido</label>
                      <input className="form-control" value={formData.apellido} onChange={(e) => setFormData({ ...formData, apellido: e.target.value })} required />
                    </div>
                    <div className="mb-3">
                      <label className="form-label">Correo</label>
                      <input type="email" className="form-control" value={formData.correo} onChange={(e) => setFormData({ ...formData, correo: e.target.value })} required />
                    </div>
                    <div className="mb-3">
                      <label className="form-label">Contraseña {formMode === 'edit' ? <small className="text-muted">(dejar vacío para mantener)</small> : null}</label>
                      <input type="password" className="form-control" value={formData.contrasena} onChange={(e) => setFormData({ ...formData, contrasena: e.target.value })} {...(formMode === 'create' ? { required: true } : {})} />
                    </div>
                    <div className="mb-3">
                      <label className="form-label">Rol</label>
                      <select className="form-select" value={formData.rol_id} onChange={(e) => setFormData({ ...formData, rol_id: Number(e.target.value) })}>
                        {roles.length > 0 ? roles.map(r => <option key={r.id_rol || r.id} value={r.id_rol || r.id}>{r.nombre_rol || r.nombre}</option>) : (
                          <>
                            <option value={1}>Administrador</option>
                            <option value={2}>Arquitecto</option>
                            <option value={3}>Supervisor</option>
                            <option value={4}>Obrero</option>
                          </>
                        )}
                      </select>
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
