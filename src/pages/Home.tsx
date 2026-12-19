import PageHeader from '../components/PageHeader'
import Poster from '../components/Poster'
import Stars from '../components/Stars'

const demo = ['Duna 2', 'Parasita', 'Coraline', 'Seven', 'Oppenheimer', 'Soul']

export default function Home() {
  return (
    <>
      <PageHeader title="Assiste Logo" subtitle="O que vamos ver hoje?" />
      <section className="mt-2">
        <h2 className="px-5 pb-2 text-xs font-semibold uppercase tracking-widest text-mute">Em alta</h2>
        <div className="no-scrollbar flex gap-3 overflow-x-auto px-5 pb-2">
          {demo.map((t, i) => (
            <div key={t} className="w-28 shrink-0">
              <Poster title={t} hue={i * 55} />
            </div>
          ))}
        </div>
      </section>
      <section className="mt-6 px-5">
        <h2 className="pb-2 text-xs font-semibold uppercase tracking-widest text-mute">Atividade do grupo</h2>
        <ul className="divide-y divide-line rounded-xl bg-surface">
          {[
            ['Sthefani', 'Coraline', 10],
            ['Andrey', 'Duna 3', 9],
          ].map(([who, title, n]) => (
            <li key={String(title)} className="flex items-center gap-3 p-3">
              <div className="w-10 shrink-0"><Poster title="" hue={Number(n) * 20} /></div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm"><b>{who}</b> assistiu <b>{title}</b></p>
                <Stars value={Number(n)} />
              </div>
            </li>
          ))}
        </ul>
        <p className="pt-3 text-center text-xs text-mute">Dados de exemplo — o TMDB e o Supabase entram na próxima fase.</p>
      </section>
    </>
  )
}
