// Ponte com o TMDB: esconde o token (segredo TMDB_TOKEN) e devolve os títulos no formato do app.
// Exige login (verify_jwt). Ações: search, trending, detail.

const BASE = 'https://api.themoviedb.org/3'
const LANG = 'pt-BR'

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } })

async function tmdb(path: string, params: Record<string, string> = {}) {
  const token = Deno.env.get('TMDB_TOKEN')
  if (!token) throw new Error('TMDB_TOKEN não configurado')
  const url = new URL(BASE + path)
  url.searchParams.set('language', LANG)
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v)
  const r = await fetch(url, { headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' } })
  if (!r.ok) throw new Error(`TMDB ${r.status}`)
  return r.json()
}

let genreMap: Map<number, string> | null = null
async function genres() {
  if (genreMap) return genreMap
  const [m, t] = await Promise.all([tmdb('/genre/movie/list'), tmdb('/genre/tv/list')])
  genreMap = new Map([...m.genres, ...t.genres].map((g: { id: number; name: string }) => [g.id, g.name]))
  return genreMap
}

// deno-lint-ignore no-explicit-any
function toTitle(r: any, type: 'movie' | 'tv', names?: string[]) {
  const date: string = (type === 'movie' ? r.release_date : r.first_air_date) ?? ''
  return {
    type,
    tmdbId: r.id as number,
    title: (r.title ?? r.name) as string,
    year: Number(date.slice(0, 4)) || 0,
    genres: names ?? [],
    overview: (r.overview || undefined) as string | undefined,
    posterPath: (r.poster_path ?? undefined) as string | undefined,
    backdropPath: (r.backdrop_path ?? undefined) as string | undefined,
    seasons: type === 'tv' && r.number_of_seasons
      // deno-lint-ignore no-explicit-any
      ? ((r.seasons ?? []).filter((s: any) => s.season_number > 0).length || r.number_of_seasons) as number
      : undefined,
  }
}

// deno-lint-ignore no-explicit-any
async function fromList(results: any[]) {
  const g = await genres()
  return results
    .filter((r) => r.media_type === 'movie' || r.media_type === 'tv')
    .map((r) => toTitle(r, r.media_type, (r.genre_ids ?? []).map((id: number) => g.get(id)).filter(Boolean)))
}

export async function handler(req: Request): Promise<Response> {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  try {
    const body = await req.json().catch(() => ({}))
    switch (body.action) {
      case 'search': {
        const q = String(body.query ?? '').trim()
        if (q.length < 2) return json({ titles: [] })
        const d = await tmdb('/search/multi', { query: q, include_adult: 'false', page: String(body.page ?? 1) })
        return json({ titles: await fromList(d.results) })
      }
      case 'trending': {
        const d = await tmdb('/trending/all/week')
        return json({ titles: await fromList(d.results) })
      }
      case 'detail': {
        const type = body.type === 'tv' ? 'tv' : 'movie'
        const id = Number(body.id)
        if (!Number.isInteger(id) || id <= 0) return json({ error: 'id inválido' }, 400)
        const d = await tmdb(`/${type}/${id}`)
        return json({ title: toTitle(d, type, (d.genres ?? []).map((g: { name: string }) => g.name)) })
      }
      default:
        return json({ error: 'ação desconhecida' }, 400)
    }
  } catch (e) {
    console.error(e)
    return json({ error: e instanceof Error ? e.message : 'erro' }, 502)
  }
}

Deno.serve(handler)
