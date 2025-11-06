export const BASE_URL = 'https://disarb.onrender.com'

export async function login({ correo, contrasena }) {
  const res = await fetch(`${BASE_URL}/api/usuarios/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ correo, contrasena })
  })

  const data = await res.json().catch(() => ({ message: 'Respuesta no JSON' }))
  if (!res.ok) {
    const message = data && data.message ? data.message : 'Error en login'
    throw new Error(message)
  }
  return data
}

// Helper to call protected endpoints with the stored token
export async function fetchWithToken(path, options = {}) {
  const token = localStorage.getItem('token')
  const headers = Object.assign({}, options.headers || {})
  if (token) headers['Authorization'] = `Bearer ${token}`
  if (!headers['Content-Type'] && !(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json'
  }

  const res = await fetch(`${BASE_URL}${path}`, Object.assign({}, options, { headers }))
  // Attempt to parse JSON; if not JSON return null
  const data = await res.json().catch(() => null)
  // If the token is expired or invalid, perform frontend logout and redirect to login
  if (res.status === 401) {
    try {
      // remove stored auth data
      localStorage.removeItem('token')
      localStorage.removeItem('nombre')
      localStorage.removeItem('rol')
      localStorage.removeItem('rol_id')
    } catch (e) {
      // ignore
    }
    // redirect to login page
    if (typeof window !== 'undefined') {
      // preserve an optional message via location state query param
      window.location.href = '/'
    }
    const err = new Error((data && data.message) ? data.message : 'No autorizado')
    err.status = 401
    throw err
  }

  if (!res.ok) {
    const message = data && data.message ? data.message : `Error ${res.status}`
    const err = new Error(message)
    err.status = res.status
    throw err
  }
  return data
}

// Fetch several resources and return simple counts for the dashboard
export async function getCounts() {
  // Endpoints used: /api/usuarios, /api/proyectos, /api/tareas, /api/archivos
  const paths = [
    ['/api/usuarios', 'usuarios'],
    ['/api/proyectos', 'proyectos'],
    ['/api/tareas', 'tareas'],
    ['/api/archivos', 'archivos']
  ]

  const promises = paths.map(([p]) => fetchWithToken(p, { method: 'GET' }).catch((e) => ({ _error: e.message, _status: e.status })))
  const results = await Promise.all(promises)

  const counts = {}
  results.forEach((res, idx) => {
    const key = paths[idx][1]
    if (res && Array.isArray(res)) counts[key] = res.length
    else if (res && typeof res === 'object' && res._error) counts[key] = { error: res._error, status: res._status }
    else counts[key] = 0
  })

  return counts
}

// --- Usuarios API ---
export async function getUsers() {
  try {
    const data = await fetchWithToken('/api/usuarios', { method: 'GET' })
    return data
  } catch (err) {
    // rethrow for UI handling
    throw err
  }
}

export async function createUser({ nombre, apellido, correo, contrasena, rol_id }) {
  const body = { nombre, apellido, correo, contrasena, rol_id }
  const data = await fetchWithToken('/api/usuarios/register', { method: 'POST', body: JSON.stringify(body) })
  return data
}

export async function updateUser(id, payload) {
  const data = await fetchWithToken(`/api/usuarios/${id}`, { method: 'PUT', body: JSON.stringify(payload) })
  return data
}

export async function deleteUser(id) {
  const data = await fetchWithToken(`/api/usuarios/${id}`, { method: 'DELETE' })
  return data
}

// Roles
export async function getRoles() {
  const data = await fetchWithToken('/api/roles', { method: 'GET' })
  return data
}

export async function createRole(payload) {
  const data = await fetchWithToken('/api/roles', { method: 'POST', body: JSON.stringify(payload) })
  return data
}

// Projects
export async function getProjects() {
  const data = await fetchWithToken('/api/proyectos', { method: 'GET' })
  return data
}
export async function getProjectById(id) {
  const data = await fetchWithToken(`/api/proyectos/${id}`, { method: 'GET' })
  return data
}

export async function createProject(payload) {
  const data = await fetchWithToken('/api/proyectos', { method: 'POST', body: JSON.stringify(payload) })
  return data
}

export async function updateProject(id, payload) {
  const data = await fetchWithToken(`/api/proyectos/${id}`, { method: 'PUT', body: JSON.stringify(payload) })
  return data
}

export async function deleteProject(id) {
  const data = await fetchWithToken(`/api/proyectos/${id}`, { method: 'DELETE' })
  return data
}

// --- Tareas (Tasks) ---
export async function getTasks(proyectoId) {
  const path = proyectoId ? `/api/tareas?proyecto=${proyectoId}` : '/api/tareas'
  const data = await fetchWithToken(path, { method: 'GET' })
  return data
}

export async function getTaskById(id) {
  const data = await fetchWithToken(`/api/tareas/${id}`, { method: 'GET' })
  return data
}

export async function createTask(payload) {
  const data = await fetchWithToken('/api/tareas', { method: 'POST', body: JSON.stringify(payload) })
  return data
}

export async function updateTask(id, payload) {
  const data = await fetchWithToken(`/api/tareas/${id}`, { method: 'PUT', body: JSON.stringify(payload) })
  return data
}

export async function deleteTask(id) {
  const data = await fetchWithToken(`/api/tareas/${id}`, { method: 'DELETE' })
  return data
}

// --- Asignaciones (Assignments) ---
export async function createAssignment(payload) {
  const data = await fetchWithToken('/api/asignaciones', { method: 'POST', body: JSON.stringify(payload) })
  return data
}

export async function getAssignmentsByUser(userId) {
  const data = await fetchWithToken(`/api/asignaciones/usuario/${userId}`, { method: 'GET' })
  return data
}

export async function getAssignmentsByTask(tareaId) {
  const data = await fetchWithToken(`/api/asignaciones/tarea/${tareaId}`, { method: 'GET' })
  return data
}

export async function deleteAssignment(id) {
  const data = await fetchWithToken(`/api/asignaciones/${id}`, { method: 'DELETE' })
  return data
}

// --- Reportes (Progress Reports) ---
export async function createReport(payload) {
  const data = await fetchWithToken('/api/reportes', { method: 'POST', body: JSON.stringify(payload) })
  return data
}

export async function getReportsByTask(tareaId) {
  const data = await fetchWithToken(`/api/reportes/tarea/${tareaId}`, { method: 'GET' })
  return data
}

export async function getReports() {
  const data = await fetchWithToken('/api/reportes', { method: 'GET' }).catch(() => null)
  return data
}

// Categories (Gastos)
export async function getCategories() {
  const data = await fetchWithToken('/api/categorias', { method: 'GET' })
  return data
}

export async function createCategory(payload) {
  const data = await fetchWithToken('/api/categorias', { method: 'POST', body: JSON.stringify(payload) })
  return data
}

// Gastos
export async function getExpensesByProject(proyectoId) {
  const data = await fetchWithToken(`/api/gastos/proyecto/${proyectoId}`, { method: 'GET' })
  return data
}

export async function createExpense(payload) {
  const data = await fetchWithToken('/api/gastos', { method: 'POST', body: JSON.stringify(payload) })
  return data
}

// --- Registros (Time logs) ---
export async function createRegistro(payload) {
  const data = await fetchWithToken('/api/registro', { method: 'POST', body: JSON.stringify(payload) })
  return data
}

export async function getRegistroByUser(userId) {
  const data = await fetchWithToken(`/api/registro/usuario/${userId}`, { method: 'GET' }).catch(() => null)
  return data
}

// --- Archivos (Files) ---
export async function getFiles() {
  const data = await fetchWithToken('/api/archivos', { method: 'GET' }).catch(() => null)
  return data
}

export async function createFile(payload) {
  const data = await fetchWithToken('/api/archivos', { method: 'POST', body: JSON.stringify(payload) })
  return data
}
