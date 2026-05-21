import { useEffect, useState } from 'react'
import api from '../services/api'
import StatCard from '../components/UI/StatCard'
import SalesTrendChart from '../components/Charts/SalesTrendChart'
import RentalUtilizationChart from '../components/Charts/RentalUtilizationChart'
import Badge from '../components/UI/Badge'
import LoadingSpinner from '../components/UI/LoadingSpinner'
import {
  UsersIcon, TruckIcon, CurrencyDollarIcon, ExclamationTriangleIcon,
  ClockIcon, WrenchScrewdriverIcon
} from '@heroicons/react/24/outline'

export default function Dashboard() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/dashboard').then(res => {
      setData(res.data)
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [])

  if (loading) return <LoadingSpinner size="lg" />

  const stats = data?.stats || {}

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Dashboard</h1>
          <p className="text-navy-400 text-sm mt-0.5">Welcome back! Here's what's happening today.</p>
        </div>
        <div className="px-4 py-2 bg-navy-800 border border-navy-700 rounded-xl">
          <p className="text-navy-400 text-xs">Today</p>
          <p className="text-white text-sm font-medium">{new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        <StatCard title="Total Customers" value={stats.total_customers || 0} icon={UsersIcon} color="blue" subtitle="Active clients" />
        <StatCard title="Active Rentals" value={stats.active_rentals || 0} icon={TruckIcon} color="green" subtitle="Ongoing agreements" />
        <StatCard title="Today's Sales" value={`LKR ${(stats.todays_sales || 0).toLocaleString()}`} icon={CurrencyDollarIcon} color="orange" subtitle="Job card revenue" />
        <StatCard title="Low Stock Items" value={stats.low_stock_items || 0} icon={ExclamationTriangleIcon} color="yellow" subtitle="Need restocking" />
        <StatCard title="Overdue Rentals" value={stats.overdue_rentals || 0} icon={ClockIcon} color="red" subtitle="Require attention" />
        <StatCard title="Tools In Use" value={stats.tools_in_use || 0} icon={WrenchScrewdriverIcon} color="purple" subtitle="Currently rented" />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <div className="xl:col-span-2 bg-navy-800 border border-navy-700 rounded-xl p-6">
          <h3 className="text-white font-semibold mb-4">Monthly Sales Trend</h3>
          <SalesTrendChart data={data?.monthly_sales || []} />
        </div>
        <div className="bg-navy-800 border border-navy-700 rounded-xl p-6">
          <h3 className="text-white font-semibold mb-4">Rental Utilization</h3>
          <RentalUtilizationChart data={data?.rental_utilization || []} />
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="bg-navy-800 border border-navy-700 rounded-xl overflow-hidden">
        <div className="p-6 border-b border-navy-700">
          <h3 className="text-white font-semibold">Recent Transactions</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-navy-700">
                <th className="text-left text-navy-400 text-xs font-medium uppercase px-6 py-3">Number</th>
                <th className="text-left text-navy-400 text-xs font-medium uppercase px-6 py-3">Type</th>
                <th className="text-left text-navy-400 text-xs font-medium uppercase px-6 py-3">Customer</th>
                <th className="text-left text-navy-400 text-xs font-medium uppercase px-6 py-3">Amount</th>
                <th className="text-left text-navy-400 text-xs font-medium uppercase px-6 py-3">Status</th>
                <th className="text-left text-navy-400 text-xs font-medium uppercase px-6 py-3">Date</th>
              </tr>
            </thead>
            <tbody>
              {(data?.recent_transactions || []).map((t, i) => (
                <tr key={i} className="border-b border-navy-700/50 hover:bg-navy-700/30 transition-colors">
                  <td className="px-6 py-4 text-orange-400 text-sm font-mono">{t.number}</td>
                  <td className="px-6 py-4"><Badge status={t.type} /></td>
                  <td className="px-6 py-4 text-white text-sm">{t.customer}</td>
                  <td className="px-6 py-4 text-green-400 text-sm font-medium">LKR {Number(t.amount).toLocaleString()}</td>
                  <td className="px-6 py-4"><Badge status={t.status} /></td>
                  <td className="px-6 py-4 text-navy-400 text-sm">{t.date}</td>
                </tr>
              ))}
              {(!data?.recent_transactions?.length) && (
                <tr><td colSpan={6} className="text-center text-navy-400 py-8">No transactions yet</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}