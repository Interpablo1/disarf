import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import Login from './Login'
import DashboardStats from './components/DashboardStats'
import Layout from './components/Layout'
import UsersView from './views/UsersView'
import ProjectsView from './views/ProjectsView'
import TasksView from './views/TasksView'
import AssignmentsView from './views/AssignmentsView'
import ReportsView from './views/ReportsView'
import RegistrosView from './views/RegistrosView'
import ExpensesView from './views/ExpensesView'
import FilesView from './views/FilesView'

function Dashboard() {
  const nombre = localStorage.getItem('nombre')
  return (
    <main className="container py-5">
      <div className="text-center mb-3">
        <img src="/disar.png" alt="DISAR" style={{ height: 72 }} />
      </div>
      <div className="row justify-content-center">
        <div className="col-12 col-md-10 col-lg-8">
          <div className="card shadow-sm">
            <div className="card-body">
              <h2 className="card-title">Bienvenido{nombre ? `, ${nombre}` : ''}</h2>
              <p className="lead">Has iniciado sesión correctamente en el sistema DISAR.</p>
              <hr />
              <p>Puedes navegar por las funcionalidades desde el menú (próximamente).</p>
              <div className="mt-4">
                <h5 className="mb-3">Estadísticas</h5>
                <DashboardStats />
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}

function RequireAuth({ children }) {
  const token = localStorage.getItem('token')
  if (!token) return <Navigate to="/" replace />
  return children
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route element={<RequireAuth><Layout /></RequireAuth>}>
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="usuarios" element={<UsersView />} />
        <Route path="proyectos" element={<ProjectsView />} />
        <Route path="tareas" element={<TasksView />} />
        <Route path="asignaciones" element={<AssignmentsView />} />
  <Route path="reportes" element={<ReportsView />} />
  <Route path="registros" element={<RegistrosView />} />
        <Route path="gastos" element={<ExpensesView />} />
        <Route path="archivos" element={<FilesView />} />
      </Route>
    </Routes>
  )
}
