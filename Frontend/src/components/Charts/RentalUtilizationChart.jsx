import { Doughnut } from 'react-chartjs-2'
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js'

ChartJS.register(ArcElement, Tooltip, Legend)

export default function RentalUtilizationChart({ data = [] }) {
  const chartData = {
    labels: data.map(d => d.label),
    datasets: [{
      data: data.map(d => d.count),
      backgroundColor: ['rgba(34, 197, 94, 0.8)', 'rgba(59, 130, 246, 0.8)', 'rgba(239, 68, 68, 0.8)'],
      borderColor: ['#22c55e', '#3b82f6', '#ef4444'],
      borderWidth: 2,
    }]
  }

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '70%',
    plugins: {
      legend: { position: 'bottom', labels: { color: '#94a3b8', padding: 16, usePointStyle: true } },
      tooltip: { backgroundColor: '#0f1f35', borderColor: '#1e3a5f', borderWidth: 1, titleColor: '#fff', bodyColor: '#94a3b8' }
    }
  }

  return <div className="h-64"><Doughnut data={chartData} options={options} /></div>
}