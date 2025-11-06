import React from 'react'
import { NavLink } from 'react-router-dom'

export default function Sidebar({ open = true, onClose }) {
  const navClass = ({ isActive }) => (isActive ? 'sidebar-link active' : 'sidebar-link')

  return (
    <aside className={`sidebar bg-light ${open ? '' : 'collapsed'}`}>
      <div className="sidebar-inner p-3">
        <div className="d-flex justify-content-between align-items-center mb-3 d-lg-none">
          <strong>Menú</strong>
          <button className="btn btn-sm btn-outline-secondary" onClick={onClose}>Cerrar</button>
        </div>
        <nav className="nav flex-column">
          <NavLink to="/dashboard" className={navClass}><span className="me-2">🏠</span> Dashboard</NavLink>
          <NavLink to="/usuarios" className={navClass}><span className="me-2">👥</span> Usuarios</NavLink>
          <NavLink to="/proyectos" className={navClass}><span className="me-2">📁</span> Proyectos</NavLink>
          <NavLink to="/tareas" className={navClass}><span className="me-2">📝</span> Tareas</NavLink>
          <NavLink to="/asignaciones" className={navClass}><span className="me-2">🔗</span> Asignaciones</NavLink>
          <NavLink to="/reportes" className={navClass}><span className="me-2">📊</span> Reportes</NavLink>
          <NavLink to="/registros" className={navClass}><span className="me-2">⏱️</span> Registros</NavLink>
          <NavLink to="/gastos" className={navClass}><span className="me-2">💸</span> Gastos</NavLink>
          <NavLink to="/archivos" className={navClass}><span className="me-2">📎</span> Archivos</NavLink>
        </nav>
      </div>
    </aside>
  )
}
