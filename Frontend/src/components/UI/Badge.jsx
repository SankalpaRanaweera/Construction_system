export default function Badge({ status, type = 'status' }) {
  const statusColors = {
    Pending: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
    Delivered: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    Received: 'bg-green-500/20 text-green-400 border-green-500/30',
    Active: 'bg-green-500/20 text-green-400 border-green-500/30',
    Completed: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    Overdue: 'bg-red-500/20 text-red-400 border-red-500/30',
    Sale: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
    Rental: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
    good: 'bg-green-500/20 text-green-400 border-green-500/30',
    warning: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
    critical: 'bg-red-500/20 text-red-400 border-red-500/30',
  }

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${statusColors[status] || 'bg-gray-500/20 text-gray-400 border-gray-500/30'}`}>
      {status}
    </span>
  )
}