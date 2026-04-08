import type { ProductionSummary, ProductionDetails, VideoInfo } from '../types/streaming'

const JSON_HEADERS = { Accept: 'application/json' }

async function parseJson<T>(res: Response): Promise<T> {
  // With Accept: application/json, Spring Security returns 401 instead of
  // redirecting to the login page. But add a fallback just in case.
  const text = await res.text()
  if (text.trimStart().startsWith('<')) {
    // Got HTML — likely the login page despite the Accept header
    throw new Error('UNAUTHORIZED')
  }
  return JSON.parse(text) as T
}

export async function fetchProductions(): Promise<ProductionSummary[]> {
  const res = await fetch('/api/streaming/productions', { headers: JSON_HEADERS })
  if (res.status === 401 || res.status === 403) throw new Error('UNAUTHORIZED')
  if (!res.ok) throw new Error(`Server error ${res.status}`)
  return parseJson(res)
}

export async function fetchProductionDetails(name: string): Promise<ProductionDetails> {
  const res = await fetch(`/api/streaming/productions/${encodeURIComponent(name)}`, {
    headers: JSON_HEADERS,
  })
  if (res.status === 401 || res.status === 403) throw new Error('UNAUTHORIZED')
  if (!res.ok) throw new Error(`Server error ${res.status}`)
  return parseJson(res)
}

export async function fetchVideoInfo(
  productionName: string,
  videoFolderId: string
): Promise<VideoInfo> {
  const res = await fetch(
    `/api/streaming/light-player/video-info/${encodeURIComponent(productionName)}/${videoFolderId}`,
    { headers: JSON_HEADERS }
  )
  if (res.status === 401 || res.status === 403) throw new Error('UNAUTHORIZED')
  if (!res.ok) throw new Error(`Server error ${res.status}`)
  return parseJson(res)
}

export async function saveWatchProgress(videoId: string, currentTime: number): Promise<void> {
  await fetch('/api/streaming/light-player/watch-progress', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ videoId, currentTime }),
  })
}
