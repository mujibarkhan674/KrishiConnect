import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Clock, IndianRupee, LayoutDashboard, Package, ShoppingBag, ShoppingCart, User, XCircle } from 'lucide-react'
import toast from 'react-hot-toast'
import { api, formatDate, inr, ORDER_STATUSES } from '../../api/client.js'
import { useAuth } from '../../context/AuthContext.jsx'
import { useCart } from '../../context/CartContext.jsx'
import DashboardLayout from '../../components/DashboardLayout.jsx'
import Loader from '../../components/Loader.jsx'
import OrderCard from '../../components/OrderCard.jsx'
import ProfileForm from '../../components/ProfileForm.jsx'
import { EmptyState, StatCard, StatusBadge } from '../../components/Common.jsx'

const TABS = [
  { key: 'overview', label: 'Overview', icon: LayoutDashboard },
  { key: 'orders', label: 'My Orders', icon: Package },
  { key: 'profile', label: 'Profile', icon: User },
]

export default function CustomerDashboard() {
  const { user } = useAuth()
  const { cart } = useCart()
  const [tab, setTab] = useState('overview')
  const [orders, setOrders] = useState(null)
  const [filter, setFilter] = useState('')

  const load = useCallback(() => {
    api('/orders').then((d) => setOrders(d.orders)).catch((e) => { toast.error(e.message); setOrders([]) })
  }, [])
  useEffect(() => {
    load()
  }, [load])

  const cancel = async (order) => {
    if (!window.confirm(`Cancel order ${order.order_code}?`)) return
    try {
      const d = await api(`/orders/${order.id}/cancel`, { method: 'PUT' })
      toast.success(d.message)
      load()
    } catch (e) {
      toast.error(e.message)
    }
  }

  const spent = orders?.filter((o) => o.status !== 'Cancelled').reduce((s, o) => s + o.total_amount, 0) || 0
  const active = orders?.filter((o) => ['Pending', 'Confirmed', 'Shipped'].includes(o.status)).length || 0
  const shown = (orders || []).filter((o) => !filter || o.status === filter)

  return (
    <DashboardLayout tabs={TABS} active={tab} onChange={setTab} subtitle="Customer">
      {orders === null ? <Loader /> : tab === 'overview' ? (
        <>
          <h3 className="mb-1">Namaskar, {user.name.split(' ')[0]}! 👋</h3>
          <p className="text-muted-kc mb-4">Here is a summary of your shopping on KrishiConnect.</p>
          <div className="row g-3 mb-4">
            <div className="col-sm-6 col-xl-3"><StatCard icon={ShoppingBag} label="Total orders" value={orders.length} /></div>
            <div className="col-sm-6 col-xl-3"><StatCard icon={Clock} label="Active orders" value={active} color="#9a6b00" bg="#fff4d6" /></div>
            <div className="col-sm-6 col-xl-3"><StatCard icon={IndianRupee} label="Total spent" value={inr(spent)} color="#1a5fb4" bg="#e3f0ff" /></div>
            <div className="col-sm-6 col-xl-3"><StatCard icon={ShoppingCart} label="Items in cart" value={cart.count} color="#6b3fb4" bg="#efe6ff" /></div>
          </div>
          <div className="kc-card">
            <div className="d-flex justify-content-between align-items-center p-3 border-bottom">
              <h6 className="m-0">Recent orders</h6>
              <button className="btn btn-sm btn-light-kc" onClick={() => setTab('orders')}>View all</button>
            </div>
            {orders.length === 0 ? (
              <EmptyState emoji="🛍️" title="No orders yet" text="Your orders will appear here."><Link to="/shop" className="btn btn-kc">Shop now</Link></EmptyState>
            ) : (
              <div className="table-responsive">
                <table className="table kc-table">
                  <thead><tr><th>Order ID</th><th>Date</th><th>Items</th><th>Total</th><th>Status</th></tr></thead>
                  <tbody>
                    {orders.slice(0, 5).map((o) => (
                      <tr key={o.id}>
                        <td className="fw-600">{o.order_code}</td>
                        <td>{formatDate(o.created_at)}</td>
                        <td>{o.items.length}</td>
                        <td>{inr(o.total_amount)}</td>
                        <td><StatusBadge status={o.status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
          <div className="cta-band mt-4 d-flex flex-column flex-md-row justify-content-between align-items-center gap-3 p-4">
            <div><h5 className="mb-1">Fresh harvest just arrived 🌾</h5><p className="mb-0 small text-muted-kc">Browse new vegetables, fruits and organic products.</p></div>
            <Link to="/shop" className="btn btn-kc">Browse products</Link>
          </div>
        </>
      ) : tab === 'orders' ? (
        <>
          <div className="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
            <h4 className="m-0">Order History</h4>
            <select className="form-select" style={{ maxWidth: 200 }} value={filter} onChange={(e) => setFilter(e.target.value)}>
              <option value="">All statuses</option>
              {ORDER_STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
          {shown.length === 0 ? <div className="kc-card"><EmptyState emoji="📦" title="No orders found" /></div> : shown.map((o) => (
            <OrderCard key={o.id} order={o} actions={o.status === 'Pending' && (
              <button className="btn btn-sm btn-outline-danger" onClick={() => cancel(o)}><XCircle size={14} className="me-1" />Cancel order</button>
            )} />
          ))}
        </>
      ) : (
        <ProfileForm />
      )}
    </DashboardLayout>
  )
}
