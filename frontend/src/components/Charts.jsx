import {
  ArcElement, BarElement, CategoryScale, Chart as ChartJS, Filler, Legend, LinearScale, LineElement, PointElement, Tooltip,
} from 'chart.js'
import { Bar, Doughnut, Line } from 'react-chartjs-2'

ChartJS.register(ArcElement, BarElement, CategoryScale, Filler, Legend, LinearScale, LineElement, PointElement, Tooltip)
ChartJS.defaults.font.family = 'Poppins, system-ui, sans-serif'
ChartJS.defaults.color = '#66756b'

const GREEN = '#1f6b3a'
export const PALETTE = ['#1f6b3a', '#8bc34a', '#f2b544', '#4f9d69', '#c5e1a5', '#2e86ab']
const STATUS_COLORS = { Pending: '#f2b544', Confirmed: '#4a90d9', Shipped: '#8e6bd1', Delivered: '#1f6b3a', Cancelled: '#e05252' }
const rupee = (v) => '₹' + Number(v).toLocaleString('en-IN')

export function RevenueChart({ data, height = 280 }) {
  return (
    <div style={{ height }}>
      <Line
        data={{
          labels: data.map((d) => d.month),
          datasets: [{
            label: 'Revenue', data: data.map((d) => d.revenue), borderColor: GREEN, backgroundColor: 'rgba(139,195,74,0.18)',
            fill: true, tension: 0.4, pointBackgroundColor: GREEN, pointRadius: 4,
          }],
        }}
        options={{
          maintainAspectRatio: false,
          plugins: { legend: { display: false }, tooltip: { callbacks: { label: (c) => rupee(c.parsed.y) } } },
          scales: { y: { beginAtZero: true, ticks: { callback: rupee }, grid: { color: '#eef3ee' } }, x: { grid: { display: false } } },
        }}
      />
    </div>
  )
}

export function OrdersBarChart({ data, height = 280 }) {
  return (
    <div style={{ height }}>
      <Bar
        data={{ labels: data.map((d) => d.month), datasets: [{ label: 'Orders', data: data.map((d) => d.orders), backgroundColor: '#8bc34a', borderRadius: 8 }] }}
        options={{ maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, ticks: { precision: 0 }, grid: { color: '#eef3ee' } }, x: { grid: { display: false } } } }}
      />
    </div>
  )
}

export function StatusDoughnut({ breakdown, height = 260 }) {
  const labels = Object.keys(STATUS_COLORS).filter((k) => breakdown[k])
  return (
    <div style={{ height }}>
      <Doughnut
        data={{ labels, datasets: [{ data: labels.map((l) => breakdown[l]), backgroundColor: labels.map((l) => STATUS_COLORS[l]), borderWidth: 2 }] }}
        options={{ maintainAspectRatio: false, cutout: '65%', plugins: { legend: { position: 'bottom', labels: { boxWidth: 12, usePointStyle: true } } } }}
      />
    </div>
  )
}

export function CategoryBarChart({ data, height = 280 }) {
  return (
    <div style={{ height }}>
      <Bar
        data={{ labels: data.map((d) => d.name), datasets: [{ label: 'Revenue', data: data.map((d) => d.revenue), backgroundColor: PALETTE, borderRadius: 8 }] }}
        options={{
          indexAxis: 'y', maintainAspectRatio: false,
          plugins: { legend: { display: false }, tooltip: { callbacks: { label: (c) => rupee(c.parsed.x) } } },
          scales: { x: { beginAtZero: true, ticks: { callback: rupee }, grid: { color: '#eef3ee' } }, y: { grid: { display: false } } },
        }}
      />
    </div>
  )
}
