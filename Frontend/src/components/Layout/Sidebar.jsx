import { NavLink } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import {
  HomeIcon, UsersIcon, CubeIcon, WrenchScrewdriverIcon,
  BeakerIcon, ClipboardDocumentListIcon, TruckIcon,
  ArrowsRightLeftIcon, DocumentTextIcon, ChevronLeftIcon, ChevronRightIcon, BuildingOffice2Icon
} from '@heroicons/react/24/outline'

const allNavItems = [
  { to: '/dashboard', icon: HomeIcon, label: 'Dashboard', roles: ['admin', 'site_agent'] },
  { to: '/customers', icon: UsersIcon, label: 'Customers', roles: ['admin'] },
  { label: 'INVENTORY', type: 'section', roles: ['admin'] },
  { to: '/consumables', icon: CubeIcon, label: 'Consumables', roles: ['admin'] },
  { to: '/manufacturing', icon: WrenchScrewdriverIcon, label: 'Tools & Equipment', roles: ['admin'] },
  { to: '/raw-materials', icon: BeakerIcon, label: 'Raw Materials', roles: ['admin'] },
  { label: 'TRANSACTIONS', type: 'section', roles: ['admin', 'site_agent'] },
  { to: '/job-cards', icon: ClipboardDocumentListIcon, label: 'Job Cards', roles: ['admin', 'site_agent'] },
  { to: '/rentals', icon: TruckIcon, label: 'Rentals', roles: ['admin', 'site_agent'] },
  { to: '/transactions', icon: ArrowsRightLeftIcon, label: 'All Transactions', roles: ['admin', 'site_agent'] },
  { to: '/documents', icon: DocumentTextIcon, label: 'Documents', roles: ['admin'] },
]

export default function Sidebar({ open, setOpen }) {
  const { user } = useAuth()
  const role = user?.role || 'site_agent'

  const navItems = allNavItems.filter(item => !item.roles || item.roles.includes(role))

  return (
    <div className={`${open ? 'w-64' : 'w-16'} transition-all duration-300 bg-navy-900 border-r border-navy-700 flex flex-col relative`}>
      {/* Logo */}
      <div className="h-16 flex items-center px-4 border-b border-navy-700">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center flex-shrink-0">
            <BuildingOffice2Icon className="w-5 h-5 text-white" />
          </div>
          {open && (
            <div>
              <p className="text-white font-bold text-sm">BuildTrack</p>
              <p className="text-navy-400 text-xs">Construction Suite</p>
            </div>
          )}
        </div>
      </div>

      {/* Toggle Button */}
      <button
        onClick={() => setOpen(!open)}
        className="absolute -right-3 top-20 w-6 h-6 bg-orange-500 rounded-full flex items-center justify-center z-10 hover:bg-orange-600 transition-colors"
      >
        {open ? <ChevronLeftIcon className="w-3 h-3 text-white" /> : <ChevronRightIcon className="w-3 h-3 text-white" />}
      </button>

      {/* Nav Items */}
      <nav className="flex-1 overflow-y-auto py-4 px-2 space-y-1">
        {navItems.map((item, idx) => {
          if (item.type === 'section') {
            return open ? (
              <p key={idx} className="text-navy-400 text-[10px] font-semibold uppercase px-3 pt-4 pb-1 tracking-wider">{item.label}</p>
            ) : <div key={idx} className="h-px bg-navy-700 my-2 mx-2" />
          }
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group
                ${isActive
                  ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/20'
                  : 'text-navy-300 hover:bg-navy-700 hover:text-white'}`
              }
            >
              <item.icon className="w-5 h-5 flex-shrink-0" />
              {open && <span className="text-sm font-medium">{item.label}</span>}
            </NavLink>
          )
        })}
      </nav>

      {/* Role Badge */}
      {open && (
        <div className="p-4 border-t border-navy-700">
          <div className={`px-3 py-2 rounded-lg text-xs font-medium text-center ${role === 'admin' ? 'bg-orange-500/20 text-orange-400' : 'bg-blue-500/20 text-blue-400'}`}>
            {role === 'admin' ? '👑 Administrator' : '🔧 Site Agent'}
          </div>
        </div>
      )}
    </div>
  )
}