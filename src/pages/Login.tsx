import { useState } from 'react'
import { Play } from 'lucide-react'
import PosterWall from '../components/PosterWall'
import { useAuth } from '../auth/AuthProvider'

const field = 'h-[54px] w-full rounded-[14px] border border-line bg-surface px-4 text-base text-ink placeholder:text-mute transition-colors focus:border-green focus:outline-none'

export default function Login() {
  const { signIn, signUp } = useAuth()
  const [mode, setMode] = useState<'in' | 'up'>('in')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [msg, setMsg] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setMsg(null)
    setMsg(mode === 'in' ? await signIn(email.trim(), password) : await signUp(name.trim(), email.trim(), password))
    setBusy(false)
  }

  return (
    <div className="relative mx-auto h-full max-w-md overflow-y-auto">
      <PosterWall />
      <div className="page-in relative flex min-h-full flex-col justify-end px-6 pb-11 pt-[380px]" style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 28px)' }}>
        <div className="flex items-center gap-[9px] text-base font-bold">
          <span className="flex h-[26px] w-[26px] items-center justify-center rounded-[7px] bg-green text-[#0b1410]"><Play size={14} strokeWidth={2.4} /></span>
          Assiste Logo
        </div>
        <h1 className="mt-[18px] text-balance text-[38px] font-extrabold leading-[1.03] tracking-[-0.04em]">O que vocês veem, em um só lugar.</h1>
        <p className="mt-3 text-[15px] leading-normal text-[#9aa9b5]">Marquem o que querem ver, o que estão vendo e o que já viram. Com nota em estrelas e a média do grupo.</p>

        <form onSubmit={submit} className="mt-6 space-y-3">
          {mode === 'up' && <input className={field} placeholder="Seu nome" aria-label="Seu nome" value={name} onChange={(e) => setName(e.target.value)} required autoComplete="name" />}
          <input className={field} type="email" placeholder="seu@email.com" aria-label="E-mail" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" autoCapitalize="none" />
          <input className={field} type="password" placeholder="Senha" aria-label="Senha" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} autoComplete={mode === 'in' ? 'current-password' : 'new-password'} />
          {msg && <p className="rounded-xl bg-raised px-3.5 py-2.5 text-sm text-orange" role="alert">{msg}</p>}
          <button disabled={busy} className="press h-[54px] w-full rounded-full bg-green text-base font-bold text-[#0b1410] disabled:opacity-60">
            {busy ? 'Aguarde…' : mode === 'in' ? 'Entrar' : 'Criar conta'}
          </button>
        </form>
        <button onClick={() => { setMode(mode === 'in' ? 'up' : 'in'); setMsg(null) }} className="mt-3 h-11 text-center text-sm font-semibold text-mute">
          {mode === 'in' ? 'Primeira vez? Criar conta' : 'Já tenho conta'}
        </button>
      </div>
    </div>
  )
}
