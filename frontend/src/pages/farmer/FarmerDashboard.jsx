import { useCallback, useEffect, useState } from 'react'
import {
  AlertTriangle, Boxes, ClipboardList, IndianRupee, LayoutDashboard, Pencil, Plus, Search, ShoppingBag, Sprout, Trash2, User,
} from 'lucide-react'
import toast from 'react-hot-toast'
import { api, imageUrl, inr, ORDER_STATUSES } from '../../api/client.js'
import { useAuth } from '../../context/AuthContext.jsx'
import DashboardLayout from '../../components/DashboardLayout.jsx'
import Loader from '../../components/Loader.jsx'
import OrderCard from '../../components/OrderCard.jsx'
import ProfileForm from '../../components/ProfileForm.jsx'
import { EmptyState, Modal, StatCard } from '../../components/Common.jsx'
import { OrdersBarChart, RevenueChart, StatusDoughnut } from '../../components/Charts.jsx'
import ProductFormModal from './ProductFormModal.jsx'

const TABS = [
  { key: 'overview', label: 'Overview', icon: LayoutDashboard },
  { key: 'products', label: 'My Products', icon: Boxes },
  { key: 'orders', label: 'Orders', icon: ClipboardList },
  { key: 'profile', label: 'Farm Profile', icon: User },
]

const STATUS_BTN = { Confirmed: 'btn-kc', Shipped: 'btn-kc', Delivered: 'btn-kc', Cancelled: 'btn-outline-danger' }

export default function FarmerDashboard() {
  const { user } = useAuth()
  const [tab, setTab] = useState('overview')
  const [stats, setStats] = useState(null)
  const [products, setProducts] = useState(null)
  const [orders, setOrders] = useState(null)
  const [editing, setEditing] = useState(undefined) // undefined = closed, null = new, object = edit
  const [deleting, setDeleting] = useState(null)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')

  const load = useCallback(() => {
    api('/farmer/stats').then(setStats).catch((e) => toast.error(e.message))
    api('/farmer/products').then((d) => setProducts(d.products)).catch(() => setProducts([]))
    api('/farmer/orders').then((d) => setOrders(d.orders)).catch(() => setOrders([]))
  }, [])
  useEffect(() => {
    load()
  }, [load])

  const updateStatus = async (order, status) => {
    try {
      const d = await api(`/farmer/orders/${order.id}/status`, { method: 'PUT', body: { status } })
      toast.success(d.message)
      load()
    } catch (e) {
      toast.error(e.message)
    }
  }

  const confirmDelete = async () => {
    try {
      const d = await api(`/products/${deleting.id}`, { method: 'DELETE' })
      toast.success(d.message)
      setDeleting(null)
      load()
    } catch (e) {
      toast.error(e.message)
    }
  }

  if (!stats || !products || !orders) {
    return <DashboardLayout tabs={TABS} active={tab} onChange={setTab} subtitle={user.farmer?.farm_name}><Loader /></DashboardLayout>
  }

  const filteredProducts = products.filter((p) => p.name.toLowerCase().includes(search.toLowerCase()))
  const filteredOrders = orders.filter((o) => !statusFilter || o.status === statusFilter)

  return (
    <DashboardLayout tabs={TABS} active={tab} onChange={setTab} subtitle={user.farmer?.farm_name}>
      {tab === 'overview' && (
        <>
          <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-2">
            <div>
              <h3 className="mb-1">Farmer Dashboard <Sprout className="text-kc" /></h3>
              <p className="text-muted-kc m-0">{user.farmer?.farm_name} · {user.farmer?.village}, {user.farmer?.district}</p>
            </div>
            <button className="btn btn-kc" onClick={() => setEditing(null)}><Plus size={18} className="me-1" />Add Product</button>
          </div>
          <div className="row g-3 mb-4">
            <div className="col-sm-6 col-xl-3"><StatCard icon={IndianRupee} label="Total sales" value={inr(stats.revenue)} /></div>
            <div className="col-sm-6 col-xl-3"><StatCard icon={ShoppingBag} label="Orders received" value={stats.orders} color="#1a5fb4" bg="#e3f0ff" /></div>
            <div className="col-sm-6 col-xl-3"><StatCard icon={ClipboardList} label="Pending orders" value={stats.pending_orders} color="#9a6b00" bg="#fff4d6" /></div>
            <div className="col-sm-6 col-xl-3"><StatCard icon={Boxes} label="Products listed" value={stats.products.total} color="#6b3fb4" bg="#efe6ff" /></div>
          </div>
          {(stats.products.out_of_stock > 0 || stats.products.low_stock > 0) && (
            <div className="alert alert-warning rounded-4 d-flex align-items-center gap-2">
              <AlertTriangle size={18} />
              {stats.products.out_of_stock} product(s) out of stock and {stats.products.low_stock} running low (10 or fewer units).
            </div>
          )}
          <div className="row g-4">
            <div className="col-xl-8">
              <div className="kc-card p-4 h-100">
                <h6 className="mb-3">Monthly sales revenue (last 6 months)</h6>
                <RevenueChart data={stats.monthly} />
              </div>
            </div>
            <div className="col-xl-4">
              <div className="kc-card p-4 h-100">
                <h6 className="mb-3">Order status</h6>
                {Object.keys(stats.status_breakdown).length ? <StatusDoughnut breakdown={stats.status_breakdown} /> : <EmptyState emoji="📊" title="No orders yet" />}
              </div>
            </div>
            <div className="col-xl-6">
              <div className="kc-card p-4 h-100">
                <h6 className="mb-3">Orders per month</h6>
                <OrdersBarChart data={stats.monthly} height={240} />
              </div>
            </div>
            <div className="col-xl-6">
              <div className="kc-card p-4 h-100">
                <h6 className="mb-3">Top selling products</h6>
                {stats.top_products.length === 0 ? <p className="text-muted-kc small">No sales yet.</p> : stats.top_products.map((p, i) => (
                  <div key={p.name} className="d-flex align-items-center justify-content-between py-2 border-bottom">
                    <div><span className="badge bg-kc-light text-kc me-2">{i + 1}</span>{p.name}</div>
                    <div className="small text-end"><strong>{inr(p.revenue)}</strong><div className="text-muted-kc">{p.units} units</div></div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}

      {tab === 'products' && (
        <>
          <div className="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
            <h4 className="m-0">My Products ({products.length})</h4>
            <div className="d-flex gap-2">
              <div className="position-relative">
                <Search size={16} className="position-absolute text-muted" style={{ left: 12, top: 12 }} />
                <input className="form-control ps-5" placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)} />
              </div>
              <button className="btn btn-kc text-nowrap" onClick={() => setEditing(null)}><Plus size={18} /> Add</button>
            </div>
          </div>
          <div className="kc-card">
            {filteredProducts.length === 0 ? (
              <EmptyState emoji="🌱" title="No products yet" text="Add your first product to start selling.">
                <button className="btn btn-kc" onClick={() => setEditing(null)}>Add product</button>
              </EmptyState>
            ) : (
              <div className="table-responsive">
                <table className="table kc-table">
                  <thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Sold</th><th className="text-end">Actions</th></tr></thead>
                  <tbody>
                    {filteredProducts.map((p) => (
                      <tr key={p.id}>
                        <td>
                          <div className="d-flex align-items-center gap-3">
                            <img src={imageUrl(p.image)} alt="" className="thumb" />
                            <div><div className="fw-600">{p.name}</div>{p.is_organic ? <small className="text-kc">🌿 Organic</small> : null}{!p.is_active && <small className="text-danger ms-1">Hidden by admin</small>}</div>
                          </div>
                        </td>
                        <td>{p.category_name}</td>
                        <td className="text-nowrap">{inr(p.price)} / {p.unit}</td>
                        <td>
                          <span className={`fw-600 ${p.quantity === 0 ? 'text-danger' : p.quantity <= 10 ? 'text-warning' : ''}`}>{p.quantity}</span>
                          {p.quantity === 0 && <div className="small-xs text-danger">Out of stock</div>}
                        </td>
                        <td>{p.units_sold}</td>
                        <td className="text-end text-nowrap">
                          <button className="btn btn-icon btn-light-kc me-1" title="Edit" onClick={() => setEditing(p)}><Pencil size={15} /></button>
                          <button className="btn btn-icon btn-outline-danger border-0" title="Delete" onClick={() => setDeleting(p)}><Trash2 size={15} /></button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}

      {tab === 'orders' && (
        <>
          <div className="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
            <h4 className="m-0">Incoming Orders</h4>
            <select className="form-select" style={{ maxWidth: 200 }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="">All statuses</option>
              {ORDER_STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
          {filteredOrders.length === 0 ? <div className="kc-card"><EmptyState emoji="📦" title="No orders found" /></div> : filteredOrders.map((o) => (
            <OrderCard key={o.id} order={o} showCustomer totalLabel="Your earnings" total={o.farmer_total}
              actions={o.next_statuses.map((s) => (
                <button key={s} className={`btn btn-sm ${STATUS_BTN[s]}`} onClick={() => updateStatus(o, s)}>
                  {s === 'Cancelled' ? 'Reject / Cancel' : `Mark ${s}`}
                </button>
              ))}
            />
          ))}
        </>
      )}

      {tab === 'profile' && <ProfileForm />}

      {editing !== undefined && (
        <ProductFormModal product={editing} onClose={() => setEditing(undefined)} onSaved={() => { setEditing(undefined); load() }} />
      )}
      {deleting && (
        <Modal title="Delete product?" onClose={() => setDeleting(null)} size={440}
          footer={<><button className="btn btn-light-kc" onClick={() => setDeleting(null)}>Cancel</button><button className="btn btn-danger" onClick={confirmDelete}>Delete</button></>}>
          <p className="mb-0">Are you sure you want to delete <strong>{deleting.name}</strong>? Past orders will keep their record, but customers will no longer see this product.</p>
        </Modal>
      )}
    </DashboardLayout>
  )
}
