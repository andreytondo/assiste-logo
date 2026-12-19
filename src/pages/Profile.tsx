import PageHeader from '../components/PageHeader'
import Avatar from '../components/Avatar'
import Section from '../components/Section'
import { useStore } from '../data/store'
import { useAuth } from '../auth/AuthProvider'
import { fmt } from '../data/stats'

export default function Profile() {
  const auth = useAuth()
  const { me, members, entries, titles, setMe, reset, mock } = useStore()
  const mine = entries.filter((e) => e.userId === me.id && e.season === null)
  const watched = mine.filter((e) => e.status === 'watched')
  const rated = mine.filter((e) => e.rating != null)
  const mean = rated.length ? rated.reduce((s, e) => s + e.rating!, 0) / rated.length : null

  // histograma: nota 0–10 agrupada em inteiros (10 = bucket 10)
  const hist = Array.from({ length: 10 }, (_, i) => rated.filter((e) => Math.ceil(e.rating!) === i + 1).length)
  const max = Math.max(1, ...hist)

  const genreCount = new Map<string, number>()
  watched.forEach((e) => titles.find((t) => t.id === e.titleId)?.genres.forEach((g) => genreCount.set(g, (genreCount.get(g) ?? 0) + 1)))
  const topGenres = [...genreCount].sort((a, b) => b[1] - a[1]).slice(0, 5)

  return (
    <>
      <PageHeader title="Perfil" />
      <div className="mx-5 flex items-center gap-3 rounded-2xl bg-surface p-4">
        <Avatar member={me} size={48} />
        <div>
          <p className="text-lg font-semibold">{auth.profile?.name ?? me.name}</p>
          <p className="text-xs text-mute">{auth.session?.user.email ?? 'Modo de teste · dados fictícios'}</p>
        </div>
      </div>

      <div className="mx-5 mt-3 grid grid-cols-3 gap-2 text-center">
        {[[watched.length, 'assistidos'], [mean != null ? fmt(mean) : '—', 'nota média'], [mine.filter((e) => e.status === 'want').length, 'quero ver']].map(([v, l]) => (
          <div key={String(l)} className="rounded-2xl bg-surface py-3"><p className="text-2xl font-bold tabular-nums">{v}</p><p className="text-[11px] text-mute">{l}</p></div>
        ))}
      </div>

      <Section title="Suas notas">
        <div className="mx-5 rounded-2xl bg-surface p-4">
          <div className="flex h-24 items-end gap-1.5">
            {hist.map((c, i) => (
              <div key={i} className="flex flex-1 flex-col items-center justify-end gap-1">
                <div className="w-full rounded-sm bg-green/80" style={{ height: `${(c / max) * 100}%`, minHeight: c ? 3 : 0 }} />
              </div>
            ))}
          </div>
          <div className="mt-1 flex gap-1.5 text-[10px] text-mute">{hist.map((_, i) => <span key={i} className="flex-1 text-center">{i + 1}</span>)}</div>
        </div>
      </Section>

      {topGenres.length > 0 && (
        <Section title="Gêneros favoritos">
          <div className="mx-5 flex flex-wrap gap-2">
            {topGenres.map(([g, c]) => <span key={g} className="rounded-full bg-surface px-3 py-1.5 text-sm">{g} <b className="text-mute">{c}</b></span>)}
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
        <button onClick={auth.signOut} className="press mx-5 mt-6 w-[calc(100%-2.5rem)] rounded-xl bg-surface py-3 text-sm text-orange">Sair da conta</button>
      )}
      <div className="h-8" />
    </>
  )
}
