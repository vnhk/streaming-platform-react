import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { fetchProductions } from '../api/streamingApi'
import type { ProductionSummary } from '../types/streaming'

type TypeFilter = 'ALL' | 'TV_SERIES' | 'MOVIE'

export default function ProductionListPage() {
  const [productions, setProductions] = useState<ProductionSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('ALL')

  useEffect(() => {
    fetchProductions()
      .then(setProductions)
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

  const filtered = productions.filter((p) => {
    const q = search.toLowerCase()
    const matchesSearch =
      !q ||
      p.title?.toLowerCase().includes(q) ||
      p.description?.toLowerCase().includes(q) ||
      p.categories?.some((c) => c.toLowerCase().includes(q)) ||
      p.tags?.some((t) => t.toLowerCase().includes(q))
    const matchesType = typeFilter === 'ALL' || p.type === typeFilter
    return matchesSearch && matchesType
  })

  if (loading) return <div className="loading">Loading…</div>

  if (error) {
    return (
      <div className="error-state">
        {error === 'UNAUTHORIZED'
          ? 'Not logged in. Please log in to the main app first.'
          : `Error: ${error}`}
      </div>
    )
  }

  return (
    <div className="page">
      <div className="page-header">
        <h1>Streaming Platform</h1>
        <Link to="/remote" className="btn-secondary">
          📱 Remote
        </Link>
      </div>

      <div className="search-bar">
        <input
          type="text"
          className="search-input"
          placeholder="Search title, description, tags…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className="type-filters">
          {(['ALL', 'TV_SERIES', 'MOVIE'] as TypeFilter[]).map((t) => (
            <button
              key={t}
              className={`filter-btn ${typeFilter === t ? 'active' : ''}`}
              onClick={() => setTypeFilter(t)}
            >
              {t === 'ALL' ? 'All' : t === 'TV_SERIES' ? 'TV Series' : 'Movies'}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="empty-state">No productions found.</p>
      ) : (
        <div className="production-grid">
          {filtered.map((p) => (
            <Link
              key={p.productionName}
              to={`/production/${encodeURIComponent(p.productionName)}`}
              className="production-card"
            >
              <div className="card-poster">
                <img
                  src={p.posterUrl}
                  alt={p.title ?? p.productionName}
                  onError={(e) => {
                    e.currentTarget.style.display = 'none'
                  }}
                />
              </div>
              <div className="card-info">
                <div className="card-title">{p.title || p.productionName}</div>
                <div className="card-meta">
                  {p.releaseYearStart && <span>{p.releaseYearStart}</span>}
                  {p.rating != null && <span>★ {p.rating.toFixed(1)}</span>}
                  {p.type && (
                    <span className="card-type">
                      {p.type === 'TV_SERIES' ? 'TV' : 'Movie'}
                    </span>
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
