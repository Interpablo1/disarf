import React, { useState } from 'react'
import { NavLink } from 'react-router-dom'

export default function Header({ onToggleSidebar }) {
  const nombre = localStorage.getItem('nombre')

  function handleLogout() {
    localStorage.removeItem('token')
    localStorage.removeItem('nombre')
    localStorage.removeItem('rol_id')
    window.location.href = '/'
  }

  return (
    <nav className="navbar navbar-dark bg-primary py-3">
      <div className="container-fluid">
        <div className="d-flex align-items-center">
          <button className="btn btn-sm btn-outline-light me-2 d-lg-none" onClick={onToggleSidebar} aria-label="Toggle sidebar">☰</button>
          <img src="/disar.png" alt="DISAR" className="me-2" style={{ height: 48 }} />
          <span className="navbar-brand fw-bold mb-0">DISAR</span>
        </div>

        <div className="d-flex align-items-center">
          <div className="me-3 text-white">{nombre ? `Hola, ${nombre}` : ''}</div>
          <button className="btn btn-outline-light btn-sm" onClick={handleLogout}>Cerrar sesión</button>
        </div>
      </div>
    </nav>
  )
}
