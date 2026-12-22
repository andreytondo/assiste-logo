import { useState } from 'react'
import { LogOut } from 'lucide-react'
import Sheet from '../components/Sheet'
import Button from '../components/Button'
import Avatar from '../components/Avatar'
import Section from '../components/Section'
import { useStore } from '../data/store'
import { useAuth } from '../auth/AuthProvider'
import { fmt } from '../data/stats'

export default function Profile() {
  const auth = useAuth()
  const { me, members, entries, titles, setMe, reset, mock } = useStore()
  const [sel, setSel] = useState<number | null>(null)
  const [out, setOut] = useState(false)
  const mine = entries.filter((e) => e.userId === me.id && e.season === null)
  const watched = mine.filter((e) => e.status === 'watched')
  const rated = mine.filter((e) => e.rating != null)
  const mean = rated.length ? rated.reduce((s, e) => s + e.rating!, 0) / rated.length : null

  // histograma: nota 0–10 agrupada em inteiros (10 = bucket 10)
  const hist = Array.from({ length: 10 }, (_, i) => rated.filter((e) => Math.max(1, Math.ceil(e.rating!)) === i + 1).length)
  const max = Math.max(1, ...hist)

  const genreCount = new Map<string, number>()
  watched.forEach((e) => titles.find((t) => t.id === e.titleId)?.genres.forEach((g) => genreCount.set(g, (genreCount.get(g) ?? 0) + 1)))
  const topGenres = [...genreCount].sort((a, b) => b[1] - a[1]).slice(0, 5)
  const genreMax = Math.max(1, ...topGenres.map((g) => g[1]))

  return (
    <>
      <div className="safe-top flex items-center gap-4 px-5 pt-8">
        <span className="rounded-full" style={{ boxShadow: `0 0 0 3px #14181c, 0 0 0 5px ${me.color}` }}><Avatar member={me} size={76} /></span>
        <div className="min-w-0">
          <h1 className="truncate text-[26px] font-extrabold tracking-[-0.03em]">{auth.profile?.name ?? me.name}</h1>
          <p className="mt-[3px] truncate text-sm text-mute">{auth.group?.name ?? auth.session?.user.email ?? 'Modo de teste · dados fictícios'}</p>
        </div>
      </div>

      <div className="mx-5 mt-[26px] grid grid-cols-3 gap-2.5">
        {[[watched.length, 'Assistidos', ''], [mean != null ? fmt(mean) : '—', 'Nota média', 'text-green'], [mine.filter((e) => e.status === 'want').length, 'Quero ver', '']].map(([v, l, c]) => (
          <div key={String(l)} className="rounded-2xl bg-surface px-3.5 py-4"><p className={`text-[30px] font-extrabold tracking-[-0.04em] tabular-nums ${c}`}>{v}</p><p className="mt-0.5 text-xs text-mute">{l}</p></div>
        ))}
      </div>

      <Section title="Distribuição das notas" aside="toque numa barra">
        <div className="relative mx-5 h-[178px]" onClick={() => setSel(null)}>
          {sel != null && (
            <div
              className="page-in pointer-events-none absolute top-0 z-10 -translate-x-1/2 whitespace-nowrap rounded-[10px] bg-ink px-[11px] py-[6px] text-center text-[12.5px] font-bold leading-tight text-bg"
              style={{ left: `${Math.min(84, Math.max(16, (sel + 0.5) * 10))}%` }}
            >
              <p>{hist[sel]} {hist[sel] === 1 ? 'título' : 'títulos'}</p>
              <p className="text-[11px] font-semibold text-bg/60">notas {fmt(sel + 0.5)} e {sel + 1}</p>
            </div>
          )}
          <div className="absolute inset-x-0 bottom-6 top-10 flex items-end gap-1.5">
            {hist.map((c, i) => (
              <button
                key={i}
                onClick={(ev) => { ev.stopPropagation(); setSel(sel === i ? null : i) }}
                aria-label={`Nota ${i + 1}: ${c} ${c === 1 ? 'título' : 'títulos'}`}
                className="flex h-full flex-1 items-end"
              >
                <div
                  className={`w-full rounded-t-[5px] rounded-b-sm transition-[height,background-color] duration-500 ${sel === i ? 'bg-green' : 'bg-green/60'}`}
                  style={{ height: `${(c / max) * 100}%`, minHeight: 4, opacity: c ? 1 : 0.25 }}
                />
              </button>
            ))}
          </div>
          <div className="absolute inset-x-0 bottom-0 flex h-5 gap-1.5">
            {hist.map((_, i) => <span key={i} className={`flex-1 text-center text-[11px] font-semibold ${sel === i ? 'text-ink' : 'text-mute'}`}>{i + 1}</span>)}
          </div>
        </div>
      </Section>

      {topGenres.length > 0 && (
        <Section title="Gêneros favoritos">
          <div className="flex flex-col gap-3.5 px-5">
            {topGenres.map(([g, c], i) => (
              <div key={g}>
                <div className="flex justify-between text-sm font-semibold"><span>{g}</span><span className="font-medium text-mute">{c}</span></div>
                <div className="mt-[7px] h-1.5 rounded-full bg-raised"><div className="h-full rounded-full" style={{ width: `${(c / genreMax) * 100}%`, background: i === 0 ? '#00e054' : '#40bcf4' }} /></div>
              </div>
            ))}
          </div>
        </Section>
      )}

      {mock && (
        <Section title="Testar como outra pessoa">
          <div className="mx-5 flex gap-2">
            {members.map((m) => (
              <button key={m.id} onClick={() => setMe(m.id)} className={`press flex flex-1 items-center gap-2 rounded-xl p-3 text-sm ${m.id === me.id ? 'bg-raised ring-1 ring-green' : 'bg-surface'}`}>
                <Avatar member={m} size={24} /> {m.name}
              </button>
            ))}
          </div>
          <button onClick={() => confirm('Voltar aos dados fictícios originais?') && reset()} className="press mx-5 mt-3 w-[calc(100%-2.5rem)] rounded-xl bg-surface py-3 text-sm text-mute">
            Restaurar dados de exemplo
          </button>
        </Section>
      )}

      {auth.enabled && (
        <Button variant="outline" onClick={() => setOut(true)} icon={<LogOut size={20} strokeWidth={2} />} className="mx-5 mt-10 !h-[52px] w-[calc(100%-2.5rem)] !text-orange">Sair da conta</Button>
      )}
      <p className="mt-[22px] pb-8 text-center text-[11px] leading-normal text-mute">Catálogo, pôsteres e imagens por TMDB.<br />Assiste Logo 1.0</p>

      <Sheet open={out} onClose={() => setOut(false)}>
        <h2 className="text-[21px] font-extrabold tracking-[-0.025em]">Sair da conta?</h2>
        <p className="mt-2 text-sm leading-normal text-mute">Suas notas e listas continuam salvas no grupo. É só entrar de novo.</p>
        <button onClick={auth.signOut} className="press mt-[22px] h-[52px] w-full rounded-full bg-orange text-[15px] font-bold text-[#1a0d00]">Sair</button>
        <button onClick={() => setOut(false)} className="press mt-2.5 h-[52px] w-full rounded-full border border-line text-[15px] font-semibold">Cancelar</button>
      </Sheet>
    </>
  )
}
