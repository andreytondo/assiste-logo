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
    <nav className="safe-bottom border-t border-line bg-bg/80 backdrop-blur-xl">
      <ul className="flex">
        {tabs.map(({ to, label, icon: Icon }) => (
          <li key={to} className="flex-1">
            <NavLink
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `press flex flex-col items-center gap-0.5 pb-1.5 pt-2.5 text-[10px] font-medium ${
                  isActive ? 'text-green' : 'text-mute'
                }`
              }
            >
              <Icon size={24} strokeWidth={2} />
              {label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
