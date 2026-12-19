import type { Entry, Member, MediaType, Status, Title } from './types'

// DADOS FICTÍCIOS de teste (inspirados na planilha). Será trocado por Supabase + TMDB.
export const MEMBERS: Member[] = [
  { id: 'andrey', name: 'Andrey', color: '#40bcf4' },
  { id: 'sthefani', name: 'Sthefani', color: '#ff8000' },
]

let n = 9000
const t = (type: MediaType, title: string, year: number, genres: string[], overview?: string, seasons?: number): Title => {
  const tmdbId = n++
  return { id: `${type}-${tmdbId}`, tmdbId, type, title, year, genres, overview, seasons }
}

const parasita = t('movie', 'Parasita', 2019, ['Drama', 'Suspense'], 'Uma família pobre se infiltra, um a um, na casa de uma família rica — até que o plano começa a sair do controle.')
const coraline = t('movie', 'Coraline e o Mundo Secreto', 2009, ['Animação', 'Fantasia'], 'Coraline descobre uma porta para uma versão “melhor” da sua vida, mas tudo tem um preço.')
const duna2 = t('movie', 'Duna: Parte 2', 2024, ['Ficção científica', 'Aventura'], 'Paul Atreides se une aos Fremen e busca vingança contra os que destruíram sua família.')
const seven = t('movie', 'Se7en: Os Sete Crimes Capitais', 1995, ['Crime', 'Suspense'], 'Dois detetives perseguem um assassino que usa os sete pecados capitais como método.')
const oppenheimer = t('movie', 'Oppenheimer', 2023, ['Drama', 'História'], 'A história do físico J. Robert Oppenheimer e da criação da bomba atômica.')
const soul = t('movie', 'Soul', 2020, ['Animação', 'Comédia'], 'Um professor de música vai parar numa jornada pelo além e descobre o que torna a vida especial.')
const ratatouille = t('movie', 'Ratatouille', 2007, ['Animação', 'Comédia'], 'Um rato com talento culinário sonha em virar chef em Paris.')
const whiplash = t('movie', 'Whiplash: Em Busca da Perfeição', 2014, ['Drama', 'Música'])
const inception = t('movie', 'A Origem', 2010, ['Ficção científica', 'Ação'], 'Um ladrão que rouba segredos através dos sonhos recebe a missão de plantar uma ideia.')
const matrix = t('movie', 'Matrix', 1999, ['Ficção científica', 'Ação'], 'Um hacker descobre que a realidade é uma simulação.')
const shrek = t('movie', 'Shrek', 2001, ['Animação', 'Comédia'])
const zootopia = t('movie', 'Zootopia: Essa Cidade é o Bicho', 2016, ['Animação', 'Aventura'])
const barbie = t('movie', 'Barbie', 2023, ['Comédia', 'Fantasia'])
const moana = t('movie', 'Moana: Um Mar de Aventuras', 2016, ['Animação', 'Aventura'])
const truman = t('movie', 'O Show de Truman', 1998, ['Drama', 'Comédia'])
const donnie = t('movie', 'Donnie Darko', 2001, ['Ficção científica', 'Suspense'])
const coringa = t('movie', 'Coringa', 2019, ['Crime', 'Drama'])
const cisne = t('movie', 'Cisne Negro', 2010, ['Drama', 'Suspense'])
const garota = t('movie', 'Garota Exemplar', 2014, ['Suspense', 'Mistério'])
const mentes = t('movie', 'Mentes Sombrias', 2018, ['Ficção científica', 'Aventura'])
const morbius = t('movie', 'Morbius', 2022, ['Ação', 'Fantasia'])
const encanto = t('movie', 'Encanto', 2021, ['Animação', 'Família'])
const divertidamente = t('movie', 'Divertidamente', 2015, ['Animação', 'Comédia'])
const topgun = t('movie', 'Top Gun: Maverick', 2022, ['Ação', 'Drama'])
const zodiaco = t('movie', 'Zodíaco', 2007, ['Crime', 'Mistério'])
const aindaEstou = t('movie', 'Ainda Estou Aqui', 2024, ['Drama', 'História'])
const doomsday = t('movie', 'Vingadores: Doomsday', 2026, ['Ação', 'Ficção científica'])
const pobres = t('movie', 'Pobres Criaturas', 2023, ['Comédia', 'Fantasia'])
const zona = t('movie', 'Zona de Interesse', 2023, ['Drama', 'História'])
const cidade = t('movie', 'Cidade de Deus', 2002, ['Crime', 'Drama'])
const liberdade = t('movie', 'Um Sonho de Liberdade', 1994, ['Drama'])
const chegada = t('movie', 'A Chegada', 2016, ['Ficção científica', 'Drama'])
const bohemian = t('movie', 'Bohemian Rhapsody', 2018, ['Drama', 'Música'])

const office = t('tv', 'The Office', 2005, ['Comédia'], 'O dia a dia absurdo dos funcionários de uma filial de papel em Scranton.', 9)
const got = t('tv', 'Game of Thrones', 2011, ['Fantasia', 'Drama'], undefined, 8)
const ruptura = t('tv', 'Ruptura', 2022, ['Ficção científica', 'Suspense'], undefined, 2)
const tlou = t('tv', 'The Last of Us', 2023, ['Drama', 'Ação'], undefined, 2)
const breaking = t('tv', 'Breaking Bad', 2008, ['Crime', 'Drama'], undefined, 5)
const dark = t('tv', 'Dark', 2017, ['Ficção científica', 'Mistério'], undefined, 3)
const bear = t('tv', 'O Urso', 2022, ['Drama', 'Comédia'], undefined, 4)
const modern = t('tv', 'Modern Family', 2009, ['Comédia'], undefined, 11)
const pluribus = t('tv', 'Pluribus', 2025, ['Ficção científica', 'Drama'], undefined, 1)
const twd = t('tv', 'The Walking Dead', 2010, ['Terror', 'Drama'], undefined, 11)
const lotus = t('tv', 'The White Lotus', 2021, ['Comédia', 'Drama'], undefined, 3)

export const TITLES: Title[] = [
  parasita, coraline, duna2, seven, oppenheimer, soul, ratatouille, whiplash, inception, matrix, shrek, zootopia,
  barbie, moana, truman, donnie, coringa, cisne, garota, mentes, morbius, encanto, divertidamente, topgun, zodiaco,
  aindaEstou, doomsday, pobres, zona, cidade, liberdade, chegada, bohemian,
  office, got, ruptura, tlou, breaking, dark, bear, modern, pluribus, twd, lotus,
]

const A = 'andrey'
const S = 'sthefani'
const BOTH = [A, S]

// [título, status do Andrey, nota Andrey, status da Sthefani, nota Sthefani, sugerido por]
type Row = [Title, Status | null, number | null, Status | null, number | null, string[]]
const rows: Row[] = [
  [parasita, 'watched', 10, 'watched', 10, [S]],
  [coraline, 'watched', 10, 'watched', 10, [S]],
  [duna2, 'watched', 10, 'watched', 10, [A]],
  [seven, 'watched', 10, 'watched', 10, BOTH],
  [oppenheimer, 'watched', 10, 'watched', 10, [S]],
  [soul, 'watched', 10, 'watched', 9, BOTH],
  [ratatouille, 'watched', 10, 'watched', 10, [A]],
  [whiplash, 'watched', 10, 'watched', 9, [A]],
  [inception, 'watched', 9.5, 'watched', 8, [A]],
  [matrix, 'watched', 10, 'watched', 9.5, [A]],
  [shrek, 'watched', 10, 'watched', 8, [A]],
  [zootopia, 'watched', 10, 'watched', 10, [S]],
  [barbie, 'watched', 9, 'watched', 10, [S]],
  [moana, 'watched', 9.5, 'watched', 10, [S]],
  [truman, 'watched', 10, 'watched', 10, [A]],
  [donnie, 'watched', 10, 'watched', 10, BOTH],
  [coringa, 'watched', 10, 'watched', 10, [A]],
  [cisne, 'watched', 10, 'watched', 9, [S]],
  [garota, 'watched', 9.5, 'watched', 10, [S]],
  [mentes, 'watched', 6.5, 'watched', 5, [S]],
  [morbius, 'watched', 2, 'watched', 2, BOTH],
  [encanto, 'watched', 10, 'watched', 10, [S]],
  [divertidamente, 'watched', 9, 'watched', 9, BOTH],
  [topgun, 'watched', 10, 'watched', 10, [S]],
  [zodiaco, 'watched', 8.5, 'watched', 9, BOTH],
  [aindaEstou, 'watched', 9, 'watched', 9.5, [S]],
  [doomsday, 'watched', 5, 'watched', 4, BOTH],
  [pobres, null, null, 'want', null, [S]],
  [zona, null, null, 'want', null, [S]],
  [cidade, 'want', null, null, null, [A]],
  [liberdade, null, null, 'want', null, [S]],
  [chegada, 'want', null, null, null, [A]],
  [bohemian, 'want', null, null, null, [A]],
  [office, 'watched', 10, 'watched', 10, [A]],
  [got, 'watched', 9.5, 'watched', 10, BOTH],
  [ruptura, 'watched', 10, 'watched', 10, [A]],
  [tlou, 'watched', 10, 'watched', 10, [A]],
  [breaking, 'want', null, null, null, [A]],
  [dark, 'want', null, 'want', null, BOTH],
  [bear, 'want', null, 'want', null, BOTH],
  [modern, 'watched', 9, 'watched', 10, [S]],
  [pluribus, 'watched', 9.5, 'watched', 9.5, [A]],
  [twd, 'watching', null, 'watching', null, BOTH],
  [lotus, 'watching', null, 'watching', null, BOTH],
]

// Notas por temporada (exemplo): [título, temporada, Andrey, Sthefani]
const seasonRows: [Title, number, number, number][] = [
  [office, 1, 8, 8.5], [office, 2, 9.5, 9], [office, 3, 10, 10], [office, 4, 10, 9.5], [office, 5, 10, 10],
  [got, 1, 10, 10], [got, 2, 9.5, 9.5], [got, 3, 10, 10], [got, 8, 6, 7],
]

const day = (i: number) => new Date(Date.UTC(2026, 11, 14) - i * 3 * 86400000).toISOString().slice(0, 10)

export const ENTRIES: Entry[] = [
  ...rows.flatMap(([title, sa, ra, ss, rs, sug], i) => {
    const out: Entry[] = []
    if (sa) out.push({ userId: A, titleId: title.id, season: null, status: sa, rating: ra, suggestedBy: sug, date: sa === 'watched' ? day(i) : undefined })
    if (ss) out.push({ userId: S, titleId: title.id, season: null, status: ss, rating: rs, suggestedBy: sug, date: ss === 'watched' ? day(i) : undefined })
    return out
  }),
  ...seasonRows.flatMap(([title, season, ra, rs]): Entry[] => [
    { userId: A, titleId: title.id, season, status: 'watched', rating: ra, suggestedBy: [] },
    { userId: S, titleId: title.id, season, status: 'watched', rating: rs, suggestedBy: [] },
  ]),
]
