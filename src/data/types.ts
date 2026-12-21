export type MediaType = 'movie' | 'tv'
export type Status = 'want' | 'watching' | 'watched'

export const STATUS_LABEL: Record<Status, string> = {
  want: 'Quero ver',
  watching: 'Assistindo',
  watched: 'Assistido',
}

export interface Title {
  id: string // `${type}-${tmdbId}`
  tmdbId: number
  type: MediaType
  title: string
  year: number
  genres: string[]
  overview?: string
  posterPath?: string
  backdropPath?: string
  seasons?: number // só séries
}

export interface Member {
  id: string
  name: string
  color: string
}

/**
 * Status, nota e comentário de uma pessoa.
 * season === null  → título inteiro (guarda o status e a nota "geral")
 * season === n     → nota daquela temporada (sempre implica "assistido")
 * rating: 0–10 em passos de 0,5 (= estrelas com precisão de 1/4).
 */
export interface Entry {
  userId: string
  titleId: string
  season: number | null
  status: Status
  rating: number | null
  review?: string
  suggestedBy: string[] // ids de membros; os dois = "ambos"
  date?: string // ISO yyyy-mm-dd
}
