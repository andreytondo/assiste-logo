import { NavLink } from 'react-router-dom'
import { Bookmark, Home, Search, User, Users } from 'lucide-react'

const tabs = [
  { to: '/', label: 'Início', icon: Home },
  { to: '/buscar', label: 'Buscar', icon: Search },
  { to: '/listas', label: 'Listas', icon: Bookmark },
  { to: '/grupo', label: 'Grupo', icon: Users },
  { to: '/perfil', label: 'Perfil', icon: User },
]

export default function TabBar() {
  return (
    <nav className="safe-bottom border-t border-white/[.07] bg-[rgba(18,22,26,.9)] backdrop-blur-xl">
      <ul className="flex px-2 pt-2">
        {tabs.map(({ to, label, icon: Icon }) => (
          <li key={to} className="flex-1">
            <NavLink
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `press flex h-[50px] flex-col items-center justify-center gap-1 text-[10.5px] font-semibold ${isActive ? 'text-green' : 'text-mute'}`
              }
            >
              <Icon size={24} strokeWidth={1.9} />
              {label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
