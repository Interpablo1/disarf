import React, { useState } from 'react'
import { Outlet } from 'react-router-dom'
import Header from './Header'
import Sidebar from './Sidebar'

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(true)

  return (
    <div className="app-container d-flex">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex-grow-1">
        <Header onToggleSidebar={() => setSidebarOpen((s) => !s)} />
        <div className="content">
          <Outlet />
        </div>
      </div>
    </div>
  )
}
