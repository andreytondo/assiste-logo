import { useState } from 'react'
import { ChevronLeft, Plus, Users } from 'lucide-react'
import { useAuth } from '../auth/AuthProvider'

const big = 'w-full rounded-2xl border border-line bg-surface text-ink placeholder:text-mute transition-colors focus:border-green focus:outline-none'

type Step = 'choose' | 'create' | 'join'

export default function Onboarding() {
  const { profile, createGroup, joinGroup, signOut } = useAuth()
  const [step, setStep] = useState<Step>('choose')
  const [name, setName] = useState('')
  const [code, setCode] = useState('')
  const [msg, setMsg] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const run = async (fn: () => Promise<string | null>) => {
    setBusy(true); setMsg(null); setMsg(await fn()); setBusy(false)
  }
  const go = (s: Step) => { setStep(s); setMsg(null) }
  const codeReady = code.replace(/[^A-Za-z0-9]/g, '').length >= 8

  return (
    <div className="safe-top mx-auto h-full max-w-md overflow-y-auto px-6">
      <div key={step} className="page-in pb-10 pt-12">
        {step !== 'choose' && (
          <button onClick={() => go('choose')} aria-label="Voltar" className="press -ml-2.5 mb-3.5 flex h-11 w-11 items-center justify-center rounded-full"><ChevronLeft size={24} strokeWidth={2.2} /></button>
        )}

        {step === 'choose' && (
          <>
            <h1 className="mt-2.5 text-[34px] font-extrabold leading-[1.05] tracking-[-0.035em]">{profile ? `Oi, ${profile.name}!` : 'Com quem você assiste?'}</h1>
            <p className="mt-2.5 text-[15px] leading-normal text-[#9aa9b5]">Um grupo junta as listas e as notas de vocês. Dá para criar um agora ou entrar em um que já existe.</p>
            {[
              { s: 'create' as const, t: 'Criar um grupo', d: 'Vocês começam do zero e convidam quem quiser.', icon: <Plus size={26} strokeWidth={2.2} />, tone: 'bg-active text-green' },
              { s: 'join' as const, t: 'Tenho um código', d: 'Entre no grupo de alguém com o código de convite.', icon: <Users size={26} strokeWidth={1.9} />, tone: 'bg-[#0d2a3b] text-blue' },
            ].map((o) => (
              <button key={o.s} onClick={() => go(o.s)} className="press mt-3 flex w-full items-center gap-4 rounded-[22px] border border-line bg-surface p-5 text-left first-of-type:mt-8">
                <span className={`flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-2xl ${o.tone}`}>{o.icon}</span>
                <span><span className="block text-[17px] font-bold">{o.t}</span><span className="mt-0.5 block text-[13px] leading-snug text-mute">{o.d}</span></span>
              </button>
            ))}
            <button onClick={signOut} className="mt-8 h-11 w-full text-sm font-semibold text-mute">Sair da conta</button>
          </>
        )}

        {step === 'create' && (
          <form onSubmit={(e) => { e.preventDefault(); run(() => createGroup(name.trim())) }}>
            <h1 className="text-[34px] font-extrabold leading-[1.05] tracking-[-0.035em]">Dê um nome ao grupo</h1>
            <p className="mt-2.5 text-[15px] leading-normal text-[#9aa9b5]">O nome aparece no topo da aba Grupo.</p>
            <input className={`${big} mt-7 h-[60px] px-[18px] text-xl font-semibold`} placeholder="Ex.: Sessão das Dez" aria-label="Nome do grupo" value={name} onChange={(e) => setName(e.target.value)} required autoFocus />
            {msg && <p className="mt-3 rounded-xl bg-raised px-3.5 py-2.5 text-sm text-orange" role="alert">{msg}</p>}
            <button disabled={busy || !name.trim()} className="press mt-5 h-[54px] w-full rounded-full bg-green text-base font-bold text-[#0b1410] disabled:bg-raised disabled:text-mute">{busy ? 'Aguarde…' : 'Criar grupo'}</button>
          </form>
        )}

        {step === 'join' && (
          <form onSubmit={(e) => { e.preventDefault(); run(() => joinGroup(code)) }}>
            <h1 className="text-[34px] font-extrabold leading-[1.05] tracking-[-0.035em]">Digite o código</h1>
            <p className="mt-2.5 text-[15px] leading-normal text-[#9aa9b5]">É o código de 8 caracteres que aparece na aba Grupo de quem criou.</p>
            <input className={`${big} mt-7 h-[68px] px-[18px] text-center text-[28px] font-extrabold uppercase tracking-[0.14em] ${msg ? '!border-orange' : codeReady ? '!border-green' : ''}`} placeholder="CÓDIGO" aria-label="Código do grupo" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} maxLength={12} autoCapitalize="characters" autoComplete="off" required autoFocus />
            <p className="mt-2.5 min-h-[18px] text-center text-[13px] text-orange" role="alert">{msg}</p>
            <button disabled={busy || !codeReady} className="press mt-3.5 h-[54px] w-full rounded-full bg-green text-base font-bold text-[#0b1410] disabled:bg-raised disabled:text-mute">{busy ? 'Aguarde…' : 'Entrar no grupo'}</button>
          </form>
        )}
      </div>
    </div>
  )
}
