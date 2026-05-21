export default function StatCard({ title, value, icon: Icon, color, subtitle, trend }) {
  const colorMap = {
    orange: { bg: 'bg-orange-500/10', icon: 'text-orange-400', border: 'border-orange-500/20', glow: 'shadow-orange-500/10' },
    blue: { bg: 'bg-blue-500/10', icon: 'text-blue-400', border: 'border-blue-500/20', glow: 'shadow-blue-500/10' },
    green: { bg: 'bg-green-500/10', icon: 'text-green-400', border: 'border-green-500/20', glow: 'shadow-green-500/10' },
    red: { bg: 'bg-red-500/10', icon: 'text-red-400', border: 'border-red-500/20', glow: 'shadow-red-500/10' },
    purple: { bg: 'bg-purple-500/10', icon: 'text-purple-400', border: 'border-purple-500/20', glow: 'shadow-purple-500/10' },
    yellow: { bg: 'bg-yellow-500/10', icon: 'text-yellow-400', border: 'border-yellow-500/20', glow: 'shadow-yellow-500/10' },
  }
  const c = colorMap[color] || colorMap.orange

  return (
    <div className={`bg-navy-800 border ${c.border} rounded-xl p-5 shadow-lg ${c.glow} card-hover transition-all duration-300 cursor-pointer`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-navy-400 text-xs font-medium uppercase tracking-wide">{title}</p>
          <p className="text-white text-2xl font-bold mt-1">{value}</p>
          {subtitle && <p className="text-navy-400 text-xs mt-1">{subtitle}</p>}
        </div>
        <div className={`${c.bg} p-3 rounded-xl`}>
          <Icon className={`w-6 h-6 ${c.icon}`} />
        </div>
      </div>
      {trend && (
        <div className="mt-3 flex items-center gap-1">
          <span className="text-green-400 text-xs">↑ {trend}</span>
          <span className="text-navy-400 text-xs">vs last month</span>
        </div>
      )}
    </div>
  )
}