import { poster } from '../data/tmdb'

// Pôsteres públicos do TMDB só para ambientar as telas de entrada.
const WALL = [
  '/7fQTmvKgVGxifieVryqqlxohkoW.jpg', '/dutnVGV9ljCZh84bkTE1TVZ4s4Y.jpg', '/8LJJjLjAzAwXS40S5mx79PJ2jSs.jpg',
  '/xLxgVxFWvb9hhUyCDDXxRPPnFck.jpg', '/nUG2CEEYbuvaARFUdyWXAIvM8RR.jpg', '/rranXmvqPT4NoXzmxhFtXr9nNYT.jpg',
  '/j2AtZFsflxiluaNtajMTI0Avm8C.jpg', '/tsfaRkZfUl5Ve9GMV8oY0UuLH52.jpg', '/u6gFTFI22YAnjoUCUyRveN48S06.jpg',
  '/8OGQCOp6BxwvekhZBQCzVd77Y6l.jpg', '/z2aPe57jyW0TPYLVBXb8T0yBFGQ.jpg', '/azeGbAUMGQesSCRMYkUZ6C9y70E.jpg',
]

/** Mural inclinado de pôsteres, em 3 colunas, que desbota para o fundo. */
export default function PosterWall() {
  const cols = [WALL.slice(0, 4), WALL.slice(4, 8), WALL.slice(8, 12)]
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[470px] overflow-hidden">
      <div className="flex justify-center gap-2.5 pt-5" style={{ transform: 'rotate(-6deg) scale(1.12)', transformOrigin: 'center top' }}>
        {cols.map((c, i) => (
          <div key={i} className="flex flex-col gap-2.5" style={{ marginTop: i === 1 ? 36 : i === 2 ? 12 : 0 }}>
            {c.map((p) => <img key={p} src={poster(p, 'w185')} alt="" className="h-[168px] w-[112px] rounded-lg object-cover opacity-90 ring-1 ring-white/10" />)}
          </div>
        ))}
      </div>
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(20,24,28,.35)_0,rgba(20,24,28,.2)_35%,#14181c_92%)]" />
    </div>
  )
}
