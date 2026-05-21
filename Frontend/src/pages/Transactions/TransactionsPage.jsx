import { useState, useEffect, useCallback } from 'react'
import api from '../../services/api'
import toast from 'react-hot-toast'
import Badge from '../../components/UI/Badge'
import LoadingSpinner from '../../components/UI/LoadingSpinner'
import { MagnifyingGlassIcon, ArrowsRightLeftIcon } from '@heroicons/react/24/outline'

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({ type: '', status: '', start_date: '', end_date: '', search: '' })

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const res = await api.get('/transactions', { params: filters })
      setTransactions(res.data)
    } catch { toast.error('Failed to load transactions') }
    finally { setLoading(false) }
  }, [filters])

  useEffect(() => { fetchData() }, [fetchData])

  const total = transactions.reduce((sum, t) => sum + Number(t.amount), 0)

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-green-500/10 rounded-xl"><ArrowsRightLeftIcon className="w-6 h-6 text-green-400" /></div>
        <div>
          <h1 className="text-2xl font-bold text-white">All Transactions</h1>
          <p className="text-navy-400 text-sm">View all sales and rentals in one place</p>
        </div>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-navy-800 border border-navy-700 rounded-xl p-4">
          <p className="text-navy-400 text-xs">Total Records</p>
          <p className="text-white text-2xl font-bold">{transactions.length}</p>
        </div>
        <div className="bg-navy-800 border border-navy-700 rounded-xl p-4">
          <p className="text-navy-400 text-xs">Total Value</p>
          <p className="text-green-400 text-2xl font-bold">LKR {total.toLocaleString()}</p>
        </div>
        <div className="bg-navy-800 border border-navy-700 rounded-xl p-4">
          <p className="text-navy-400 text-xs">Sales / Rentals</p>
          <p className="text-white text-2xl font-bold">
            <span className="text-orange-400">{transactions.filter(t => t.type === 'Sale').length}</span>
            <span className="text-navy-500 mx-2">/</span>
            <span className="text-purple-400">{transactions.filter(t => t.type === 'Rental').length}</span>
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-navy-800 border border-navy-700 rounded-xl p-4 flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-48">
          <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-navy-400" />
          <input value={filters.search} onChange={e => setFilters(f => ({...f, search: e.target.value}))} placeholder="Search..." className="w-full pl-10 pr-4 py-2 bg-navy-900 border border-navy-700 rounded-lg text-white placeholder-navy-400 focus:outline-none focus:border-orange-500 text-sm" />
        </div>
        <select value={filters.type} onChange={e => setFilters(f => ({...f, type: e.target.value}))} className="px-3 py-2 bg-navy-900 border border-navy-700 rounded-lg text-white text-sm focus:outline-none focus:border-orange-500">
          <option value="">All Types</option>
          <option value="Sale">Sale</option>
          <option value="Rental">Rental</option>
        </select>
        <select value={filters.status} onChange={e => setFilters(f => ({...f, status: e.target.value}))} className="px-3 py-2 bg-navy-900 border border-navy-700 rounded-lg text-white text-sm focus:outline-none focus:border-orange-500">
          <option value="">All Status</option>
          <option>Pending</option>
          <option>Delivered</option>
          <option>Received</option>
          <option>Active</option>
          <option>Completed</option>
          <option>Overdue</option>
        </select>
        <input type="date" value={filters.start_date} onChange={e => setFilters(f => ({...f, start_date: e.target.value}))} className="px-3 py-2 bg-navy-900 border border-navy-700 rounded-lg text-white text-sm focus:outline-none focus:border-orange-500" />
        <input type="date" value={filters.end_date} onChange={e => setFilters(f => ({...f, end_date: e.target.value}))} className="px-3 py-2 bg-navy-900 border border-navy-700 rounded-lg text-white text-sm focus:outline-none focus:border-orange-500" />
        <button onClick={() => setFilters({ type: '', status: '', start_date: '', end_date: '', search: '' })} className="px-3 py-2 bg-navy-700 text-navy-300 rounded-lg text-sm hover:bg-navy-600">
          Reset
        </button>
      </div>

      {/* Table */}
      <div className="bg-navy-800 border border-navy-700 rounded-xl overflow-hidden">
        {loading ? <LoadingSpinner /> : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-navy-700 bg-navy-900/50">
                  {['#', 'Type', 'Customer', 'Amount', 'Status', 'Date'].map(h => (
                    <th key={h} className="text-left text-navy-400 text-xs font-medium uppercase px-6 py-3">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {transactions.map((t, i) => (
                  <tr key={i} className="border-b border-navy-700/50 hover:bg-navy-700/30 transition-colors">
                    <td className="px-6 py-4 text-orange-400 text-sm font-mono">{t.number}</td>
                    <td className="px-6 py-4"><Badge status={t.type} /></td>
                    <td className="px-6 py-4 text-white text-sm">{t.customer}</td>
                    <td className="px-6 py-4 text-green-400 text-sm font-medium">LKR {Number(t.amount).toLocaleString()}</td>
                    <td className="px-6 py-4"><Badge status={t.status} /></td>
                    <td className="px-6 py-4 text-navy-400 text-sm">{t.date}</td>
                  </tr>
                ))}
                {!transactions.length && <tr><td colSpan={6} className="text-center text-navy-400 py-12">No transactions found</td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}