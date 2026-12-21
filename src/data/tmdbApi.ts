import { supabase } from '../lib/supabase'
import type { MediaType, Title } from './types'

// Fala com a Edge Function `tmdb` (que guarda o token do TMDB).
interface Raw { type: MediaType; tmdbId: number; title: string; year: number; genres: string[]; overview?: string; posterPath?: string; backdropPath?: string; seasons?: number }
const toTitle = (r: Raw): Title => ({ ...r, id: `${r.type}-${r.tmdbId}` })

async function call<T>(body: Record<string, unknown>): Promise<T> {
  const { data, error } = await supabase!.functions.invoke('tmdb', { body })
  if (error) {
    let msg = 'Não consegui falar com o catálogo.'
    try { msg = (await (error as { context: Response }).context.json()).error ?? msg } catch { /* mantém padrão */ }
    throw new Error(msg === 'TMDB_TOKEN não configurado' ? 'O catálogo ainda não foi configurado (falta o token do TMDB no Supabase).' : msg)
  }
  return data as T
}

export const searchTitles = async (query: string) => (await call<{ titles: Raw[] }>({ action: 'search', query })).titles.map(toTitle)
export const trendingTitles = async () => (await call<{ titles: Raw[] }>({ action: 'trending' })).titles.map(toTitle)
export const titleDetail = async (type: MediaType, id: number) => toTitle((await call<{ title: Raw }>({ action: 'detail', type, id })).title)

export const parseTitleId = (titleId: string) => {
  const i = titleId.indexOf('-')
  return { type: titleId.slice(0, i) as MediaType, tmdbId: Number(titleId.slice(i + 1)) }
}
