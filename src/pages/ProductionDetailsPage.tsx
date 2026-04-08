import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { fetchProductionDetails } from '../api/streamingApi'
import type { ProductionDetails } from '../types/streaming'

export default function ProductionDetailsPage() {
  const { name } = useParams<{ name: string }>()
  const navigate = useNavigate()
  const [details, setDetails] = useState<ProductionDetails | null>(null)
  const [loading, setLoading] = useState(true)
  const [openSeasons, setOpenSeasons] = useState<Set<string>>(new Set())

  useEffect(() => {
    if (!name) return
    fetchProductionDetails(name)
      .then((d) => {
        setDetails(d)
        // Open the first season by default
        if (d.seasons && d.seasons.length > 0) {
          setOpenSeasons(new Set([d.seasons[0].name]))
        }
      })
      .catch(() => navigate('/'))
      .finally(() => setLoading(false))
  }, [name, navigate])

  if (loading) return <div className="loading">Loading…</div>
  if (!details) return null

  const { summary } = details

  const toggleSeason = (seasonName: string) => {
    setOpenSeasons((prev) => {
      const next = new Set(prev)
      next.has(seasonName) ? next.delete(seasonName) : next.add(seasonName)
      return next
    })
  }

  const yearLabel = (() => {
    if (!summary.releaseYearStart) return null
    if (summary.releaseYearEnd && summary.releaseYearEnd !== summary.releaseYearStart) {
      return `${summary.releaseYearStart}–${summary.releaseYearEnd}`
    }
    return String(summary.releaseYearStart)
  })()

  return (
    <div className="page">
      <div className="details-hero">
        <Link to="/" className="back-btn">
          ← Back
        </Link>

        <div className="hero-content">
          <div className="hero-poster">
            <img
              src={summary.posterUrl}
              alt={summary.title ?? name}
              onError={(e) => {
                e.currentTarget.style.display = 'none'
              }}
            />
          </div>

          <div className="hero-info">
            <h1>{summary.title || name}</h1>

            <div className="hero-meta">
              {summary.type === 'TV_SERIES' ? 'TV Series' : 'Movie'}
              {yearLabel && ` · ${yearLabel}`}
              {summary.rating != null && ` · ★ ${summary.rating.toFixed(1)}`}
              {summary.country && ` · ${summary.country}`}
            </div>

            {summary.description && (
              <p className="hero-description">{summary.description}</p>
            )}

            {summary.categories && summary.categories.length > 0 && (
              <div className="hero-tags">
                {summary.categories.map((c) => (
                  <span key={c} className="tag">
                    {c}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="episodes-section">
        {/* TV Series: seasons accordion */}
        {details.seasons && (
          <div className="seasons-list">
            {details.seasons.map((season) => (
              <div key={season.name} className="season-accordion">
                <button
                  className="season-header"
                  onClick={() => toggleSeason(season.name)}
                >
                  <span>{season.name}</span>
                  <span>{openSeasons.has(season.name) ? '▲' : '▼'}</span>
                </button>

                {openSeasons.has(season.name) && (
                  <div className="episodes-list">
                    {season.episodes.map((ep) => (
                      <Link
                        key={ep.id}
                        to={`/player/${encodeURIComponent(name!)}/${ep.id}`}
                        className="episode-item"
                      >
                        <span className="ep-name">{ep.name}</span>
                        <span className="ep-play">▶</span>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Movie / Other: flat episode list */}
        {details.episodes && (
          <div className="episodes-list">
            {details.episodes.map((ep) => (
              <Link
                key={ep.id}
                to={`/player/${encodeURIComponent(name!)}/${ep.id}`}
                className="episode-item"
              >
                <span className="ep-name">{ep.name}</span>
                <span className="ep-play">▶</span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
