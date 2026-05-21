import { useState, useEffect } from 'react'
import { Bars3Icon, BellIcon, MagnifyingGlassIcon, ArrowRightOnRectangleIcon } from '@heroicons/react/24/outline'
import { useAuth } from '../../context/AuthContext'
import api from '../../services/api'
import toast from 'react-hot-toast'

export default function Navbar({ toggleSidebar }) {
  const { user, logout } = useAuth()
  const [alerts, setAlerts] = useState({ low_stock: [], overdue: [] })
  const [showAlerts, setShowAlerts] = useState(false)

  useEffect(() => {
    const fetchAlerts = async () => {
      try {
        const res = await api.get('/dashboard')
        setAlerts({
          low_stock: res.data.low_stock_alerts || [],
          overdue: res.data.overdue_rentals_list || [],
        })
      } catch {}
    }
    fetchAlerts()
  }, [])

  const alertCount = alerts.low_stock.length + alerts.overdue.length

  const handleLogout = async () => {
    await logout()
    toast.success('Logged out successfully')
  }

  return (
    <div className="h-16 bg-navy-900 border-b border-navy-700 flex items-center px-4 gap-4">
      <button onClick={toggleSidebar} className="text-navy-300 hover:text-white transition-colors">
        <Bars3Icon className="w-6 h-6" />
      </button>

      {/* Search */}
      <div className="flex-1 max-w-md">
        <div className="relative">
          <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-navy-400" />
          <input
            type="text"
            placeholder="Search transactions, customers..."
            className="w-full pl-10 pr-4 py-2 bg-navy-800 border border-navy-700 rounded-lg text-sm text-white placeholder-navy-400 focus:outline-none focus:border-orange-500 transition-colors"
          />
        </div>
      </div>

      <div className="flex items-center gap-3 ml-auto">
        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => setShowAlerts(!showAlerts)}
            className="relative p-2 text-navy-300 hover:text-white transition-colors"
          >
            <BellIcon className="w-6 h-6" />
            {alertCount > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 rounded-full text-[10px] text-white flex items-center justify-center">
                {alertCount}
              </span>
            )}
          </button>

          {showAlerts && (
            <div className="absolute right-0 top-12 w-80 bg-navy-800 border border-navy-700 rounded-xl shadow-2xl z-50 animate-scale-in">
              <div className="p-4 border-b border-navy-700">
                <h3 className="text-white font-semibold">Alerts ({alertCount})</h3>
              </div>
              <div className="max-h-64 overflow-y-auto p-2">
                {alerts.low_stock.map((item, i) => (
                  <div key={i} className="p-3 rounded-lg hover:bg-navy-700 mb-1">
                    <p className="text-orange-400 text-xs font-medium">⚠️ Low Stock</p>
                    <p className="text-white text-sm">{item.name}</p>
                    <p className="text-navy-400 text-xs">Stock: {item.current_stock} (threshold: {item.low_stock_threshold})</p>
                  </div>
                ))}
                {alerts.overdue.map((r, i) => (
                  <div key={i} className="p-3 rounded-lg hover:bg-navy-700 mb-1">
                    <p className="text-red-400 text-xs font-medium">🔴 Overdue Rental</p>
                    <p className="text-white text-sm">{r.number}</p>
                    <p className="text-navy-400 text-xs">{r.customer} — Due: {r.end_date}</p>
                  </div>
                ))}
                {alertCount === 0 && <p className="text-navy-400 text-sm text-center py-4">No alerts</p>}
              </div>
            </div>
          )}
        </div>

        {/* User */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-orange-500 rounded-full flex items-center justify-center">
            <span className="text-white text-sm font-bold">{user?.name?.[0]?.toUpperCase()}</span>
          </div>
          {<span className="text-white text-sm font-medium hidden md:block">{user?.name}</span>}
        </div>

        <button onClick={handleLogout} className="p-2 text-navy-300 hover:text-red-400 transition-colors" title="Logout">
          <ArrowRightOnRectangleIcon className="w-5 h-5" />
        </button>
      </div>
    </div>
  )
}