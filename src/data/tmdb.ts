// Quando o TMDB for integrado, `posterPath`/`backdropPath` virão preenchidos
// e estas URLs passam a funcionar. Sem path, a UI mostra um placeholder.
const BASE = 'https://image.tmdb.org/t/p'
export const poster = (path?: string, size: 'w185' | 'w342' | 'w500' = 'w342') => (path ? `${BASE}/${size}${path}` : undefined)
export const backdrop = (path?: string) => (path ? `${BASE}/w780${path}` : undefined)
