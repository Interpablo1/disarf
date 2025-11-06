import React, { useEffect, useState } from 'react'
import { getCounts } from '../api'

export default function DashboardStats() {
  const [counts, setCounts] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let mounted = true
    async function load() {
      setLoading(true)
      setError(null)
      try {
        const data = await getCounts()
        if (!mounted) return
        setCounts(data)
      } catch (err) {
        if (!mounted) return
        setError(err.message || 'Error al obtener estadísticas')
      } finally {
        if (mounted) setLoading(false)
      }
    }
    load()
    return () => {
      mounted = false
    }
  }, [])

  if (loading) return <div className="text-center py-4">Cargando estadísticas...</div>
  if (error) return <div className="alert alert-danger">{error}</div>

  // counts may have numeric values or error objects for each key
  const cards = [
    { key: 'usuarios', label: 'Usuarios', color: 'primary' },
    { key: 'proyectos', label: 'Proyectos', color: 'success' },
    { key: 'tareas', label: 'Tareas', color: 'warning' },
    { key: 'archivos', label: 'Archivos', color: 'info' }
  ]

  return (
    <div className="row g-3">
      {cards.map((c) => {
        const value = counts && counts[c.key]
        const isError = value && typeof value === 'object' && value.error
        return (
          <div className="col-12 col-sm-6 col-lg-3" key={c.key}>
            <div className={`card border-${c.color} h-100`}>
              <div className={`card-body text-${c.color}`}> 
                <h5 className="card-title">{c.label}</h5>
                <p className="display-6 mb-0">
                  {isError ? (
                    <span className="text-danger">Error</span>
                  ) : (
                    <span>{value}</span>
                  )}
                </p>
                {isError && <small className="text-muted">{value.error}</small>}
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
