import { Line } from 'react-chartjs-2'
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler } from 'chart.js'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler)

export default function SalesTrendChart({ data = [] }) {
  const chartData = {
    labels: data.map(d => d.label),
    datasets: [{
      label: 'Sales (LKR)',
      data: data.map(d => d.total),
      borderColor: '#f97316',
      backgroundColor: 'rgba(249, 115, 22, 0.1)',
      borderWidth: 2,
      pointBackgroundColor: '#f97316',
      pointRadius: 4,
      fill: true,
      tension: 0.4,
    }]
  }

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#0f1f35',
        borderColor: '#1e3a5f',
        borderWidth: 1,
        titleColor: '#fff',
        bodyColor: '#94a3b8',
        callbacks: { label: ctx => `LKR ${ctx.raw?.toLocaleString()}` }
      }
    },
    scales: {
      x: { grid: { color: '#1e3a5f' }, ticks: { color: '#64748b' } },
      y: { grid: { color: '#1e3a5f' }, ticks: { color: '#64748b', callback: v => `LKR ${v.toLocaleString()}` } }
    }
  }

  return <div className="h-64"><Line data={chartData} options={options} /></div>
}