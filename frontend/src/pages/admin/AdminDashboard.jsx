import { useCallback, useEffect, useState } from 'react'
import {
  BadgeCheck, Ban, Boxes, ClipboardList, Eye, EyeOff, IndianRupee, LayoutDashboard, Search, ShoppingBag, Sprout, Trash2, Users,
} from 'lucide-react'
import toast from 'react-hot-toast'
import { api, formatDate, imageUrl, inr, ORDER_STATUSES } from '../../api/client.js'
import DashboardLayout from '../../components/DashboardLayout.jsx'
import Loader from '../../components/Loader.jsx'
import { EmptyState, Modal, StatCard, StatusBadge } from '../../components/Common.jsx'
import { CategoryBarChart, OrdersBarChart, RevenueChart, StatusDoughnut } from '../../components/Charts.jsx'

const TABS = [
  { key: 'overview', label: 'Analytics', icon: LayoutDashboard },
  { key: 'users', label: 'Manage Users', icon: Users },
  { key: 'products', label: 'Manage Products', icon: Boxes },
  { key: 'orders', label: 'Manage Orders', icon: ClipboardList },
]

export default function AdminDashboard() {
  const [tab, setTab] = useState('overview')
  const [stats, setStats] = useState(null)
  const [users, setUsers] = useState(null)
  const [products, setProducts] = useState(null)
  const [orders, setOrders] = useState(null)
  const [roleFilter, setRoleFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [search, setSearch] = useState('')
  const [confirm, setConfirm] = useState(null) // { title, text, action }
  const [viewOrder, setViewOrder] = useState(null)

  const load = useCallback(() => {
    api('/admin/stats').then(setStats).catch((e) => toast.error(e.message))
    api('/admin/users').then((d) => setUsers(d.users)).catch(() => setUsers([]))
    api('/admin/products').then((d) => setProducts(d.products)).catch(() => setProducts([]))
    api('/admin/orders').then((d) => setOrders(d.orders)).catch(() => setOrders([]))
  }, [])
  useEffect(() => {
    load()
  }, [load])
  useEffect(() => {
    setSearch('')
  }, [tab])

  const run = async (path, method = 'PUT', body) => {
    try {
      const d = await api(path, { method, body })
      toast.success(d.message)
      setConfirm(null)
      load()
    } catch (e) {
      toast.error(e.message)
    }
  }

  if (!stats || !users || !products || !orders) {
    return <DashboardLayout tabs={TABS} active={tab} onChange={setTab} subtitle="Administrator"><Loader /></DashboardLayout>
  }

  const q = search.toLowerCase()
  const shownUsers = users.filter((u) => (!roleFilter || u.role === roleFilter) && (u.name + u.email + (u.farm_name || '')).toLowerCase().includes(q))
  const shownProducts = products.filter((p) => (p.name + p.farm_name + p.category_name).toLowerCase().includes(q))
  const shownOrders = orders.filter((o) => (!statusFilter || o.status === statusFilter) && (o.order_code + o.customer_name).toLowerCase().includes(q))

  const searchBox = (
    <div className="position-relative">
      <Search size={16} className="position-absolute text-muted" style={{ left: 12, top: 12 }} />
      <input className="form-control ps-5" placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)} />
    </div>
  )

  return (
    <DashboardLayout tabs={TABS} active={tab} onChange={setTab} subtitle="Administrator">
      {tab === 'overview' && (
        <>
          <h3 className="mb-1">Admin Dashboard</h3>
          <p className="text-muted-kc mb-4">Platform overview and sales analytics for KrishiConnect.</p>
          <div className="row g-3 mb-4">
            <div className="col-sm-6 col-xl"><StatCard icon={Sprout} label="Registered farmers" value={stats.farmers} /></div>
            <div className="col-sm-6 col-xl"><StatCard icon={Users} label="Customers" value={stats.customers} color="#1a5fb4" bg="#e3f0ff" /></div>
            <div className="col-sm-6 col-xl"><StatCard icon={Boxes} label="Products" value={stats.products} color="#6b3fb4" bg="#efe6ff" /></div>
            <div className="col-sm-6 col-xl"><StatCard icon={ShoppingBag} label="Total orders" value={stats.orders} color="#9a6b00" bg="#fff4d6" /></div>
            <div className="col-sm-12 col-xl"><StatCard icon={IndianRupee} label="Total sales" value={inr(stats.revenue)} color="#b42318" bg="#fde8e8" /></div>
          </div>
          <div className="row g-4">
            <div className="col-xl-8"><div className="kc-card p-4 h-100"><h6 className="mb-3">Monthly revenue</h6><RevenueChart data={stats.monthly} /></div></div>
            <div className="col-xl-4"><div className="kc-card p-4 h-100"><h6 className="mb-3">Orders by status</h6><StatusDoughnut breakdown={stats.status_breakdown} /></div></div>
            <div className="col-xl-6"><div className="kc-card p-4 h-100"><h6 className="mb-3">Sales by category</h6><CategoryBarChart data={stats.category_sales} /></div></div>
            <div className="col-xl-6"><div className="kc-card p-4 h-100"><h6 className="mb-3">Orders per month</h6><OrdersBarChart data={stats.monthly} /></div></div>
            <div className="col-xl-5">
              <div className="kc-card p-4 h-100">
                <h6 className="mb-3">Top farmers by sales</h6>
                {stats.top_farmers.map((f, i) => (
                  <div key={f.farm_name} className="d-flex justify-content-between align-items-center py-2 border-bottom">
                    <div><span className="badge bg-kc-light text-kc me-2">{i + 1}</span><span className="fw-600">{f.farm_name}</span><div className="small text-muted-kc ms-4">{f.name} · {f.district}</div></div>
                    <strong>{inr(f.revenue)}</strong>
                  </div>
                ))}
              </div>
            </div>
            <div className="col-xl-7">
              <div className="kc-card h-100">
                <h6 className="p-4 pb-2 m-0">Recent orders</h6>
                <div className="table-responsive">
                  <table className="table kc-table">
                    <thead><tr><th>Order</th><th>Customer</th><th>Date</th><th>Total</th><th>Status</th></tr></thead>
                    <tbody>
                      {stats.recent_orders.map((o) => (
                        <tr key={o.id}><td className="fw-600">{o.order_code}</td><td>{o.customer_name}</td><td>{formatDate(o.created_at)}</td><td>{inr(o.total_amount)}</td><td><StatusBadge status={o.status} /></td></tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {tab === 'users' && (
        <>
          <div className="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
            <h4 className="m-0">Manage Users ({shownUsers.length})</h4>
            <div className="d-flex gap-2">
              {searchBox}
              <select className="form-select" value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
                <option value="">All roles</option><option value="farmer">Farmers</option><option value="customer">Customers</option><option value="admin">Admins</option>
              </select>
            </div>
          </div>
          <div className="kc-card">
            <div className="table-responsive">
              <table className="table kc-table">
                <thead><tr><th>Name</th><th>Role</th><th>Contact</th><th>Details</th><th>Joined</th><th>Status</th><th className="text-end">Actions</th></tr></thead>
                <tbody>
                  {shownUsers.map((u) => (
                    <tr key={u.id}>
                      <td><div className="fw-600">{u.name}</div><small className="text-muted-kc">{u.email}</small></td>
                      <td><span className={`badge rounded-pill text-capitalize ${u.role === 'farmer' ? 'bg-kc-light text-kc' : u.role === 'admin' ? 'bg-dark' : 'bg-primary-subtle text-primary-emphasis'}`}>{u.role}</span></td>
                      <td className="small">{u.phone}<div className="text-muted-kc">{u.city}</div></td>
                      <td className="small">
                        {u.role === 'farmer' ? <>{u.farm_name} {u.is_verified ? <BadgeCheck size={14} className="text-kc" /> : null}<div className="text-muted-kc">{u.district} · {u.product_count} products</div></> : u.role === 'customer' ? `${u.order_count} orders` : '—'}
                      </td>
                      <td className="small">{formatDate(u.created_at)}</td>
                      <td>{u.is_active ? <span className="status status-Delivered">Active</span> : <span className="status status-Cancelled">Inactive</span>}</td>
                      <td className="text-end text-nowrap">
                        {u.role === 'farmer' && (
                          <button className="btn btn-sm btn-light-kc me-1" onClick={() => run(`/admin/farmers/${u.farmer_id}/verify`)}>{u.is_verified ? 'Unverify' : 'Verify'}</button>
                        )}
                        {u.role !== 'admin' && (
                          <>
                            <button className="btn btn-icon btn-light-kc me-1" title={u.is_active ? 'Deactivate' : 'Activate'} onClick={() => run(`/admin/users/${u.id}/toggle`)}>
                              {u.is_active ? <Ban size={15} /> : <BadgeCheck size={15} />}
                            </button>
                            <button className="btn btn-icon btn-outline-danger border-0" title="Delete" onClick={() => setConfirm({
                              title: 'Delete user?', text: `Delete ${u.name}? All their ${u.role === 'farmer' ? 'products' : 'orders and cart'} will be removed permanently.`,
                              action: () => run(`/admin/users/${u.id}`, 'DELETE'),
                            })}><Trash2 size={15} /></button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {tab === 'products' && (
        <>
          <div className="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
            <h4 className="m-0">Manage Products ({shownProducts.length})</h4>
            {searchBox}
          </div>
          <div className="kc-card">
            <div className="table-responsive">
              <table className="table kc-table">
                <thead><tr><th>Product</th><th>Farmer</th><th>Category</th><th>Price</th><th>Stock</th><th>Visibility</th><th className="text-end">Actions</th></tr></thead>
                <tbody>
                  {shownProducts.map((p) => (
                    <tr key={p.id}>
                      <td><div className="d-flex align-items-center gap-3"><img src={imageUrl(p.image)} alt="" className="thumb" /><span className="fw-600">{p.name}</span></div></td>
                      <td className="small">{p.farm_name}<div className="text-muted-kc">{p.district}</div></td>
                      <td>{p.category_name}</td>
                      <td className="text-nowrap">{inr(p.price)} / {p.unit}</td>
                      <td>{p.quantity}</td>
                      <td>{p.is_active ? <span className="status status-Delivered">Visible</span> : <span className="status status-Refunded">Hidden</span>}</td>
                      <td className="text-end text-nowrap">
                        <button className="btn btn-icon btn-light-kc me-1" title={p.is_active ? 'Hide' : 'Show'} onClick={() => run(`/admin/products/${p.id}/toggle`)}>
                          {p.is_active ? <EyeOff size={15} /> : <Eye size={15} />}
                        </button>
                        <button className="btn btn-icon btn-outline-danger border-0" title="Delete" onClick={() => setConfirm({
                          title: 'Delete product?', text: `Delete ${p.name} by ${p.farm_name}?`, action: () => run(`/products/${p.id}`, 'DELETE'),
                        })}><Trash2 size={15} /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {tab === 'orders' && (
        <>
          <div className="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
            <h4 className="m-0">Manage Orders ({shownOrders.length})</h4>
            <div className="d-flex gap-2">
              {searchBox}
              <select className="form-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                <option value="">All statuses</option>
                {ORDER_STATUSES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <div className="kc-card">
            {shownOrders.length === 0 ? <EmptyState emoji="📦" title="No orders found" /> : (
              <div className="table-responsive">
                <table className="table kc-table">
                  <thead><tr><th>Order ID</th><th>Customer</th><th>Date</th><th>Items</th><th>Total</th><th>Payment</th><th>Status</th><th></th></tr></thead>
                  <tbody>
                    {shownOrders.map((o) => (
                      <tr key={o.id}>
                        <td className="fw-600">{o.order_code}</td>
                        <td className="small">{o.customer_name}<div className="text-muted-kc">{o.shipping_phone}</div></td>
                        <td className="small">{formatDate(o.created_at)}</td>
                        <td>{o.items.length}</td>
                        <td className="fw-600">{inr(o.total_amount)}</td>
                        <td className="small">{o.payment_method}<div><StatusBadge status={o.payment_status} /></div></td>
                        <td>
                          <select className="form-select form-select-sm" style={{ minWidth: 130 }} value={o.status}
                            disabled={['Delivered', 'Cancelled'].includes(o.status)}
                            onChange={(e) => run(`/admin/orders/${o.id}/status`, 'PUT', { status: e.target.value })}>
                            {ORDER_STATUSES.map((s) => <option key={s}>{s}</option>)}
                          </select>
                        </td>
                        <td><button className="btn btn-sm btn-light-kc" onClick={() => setViewOrder(o)}>View</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}

      {confirm && (
        <Modal title={confirm.title} onClose={() => setConfirm(null)} size={440}
          footer={<><button className="btn btn-light-kc" onClick={() => setConfirm(null)}>Cancel</button><button className="btn btn-danger" onClick={confirm.action}>Delete</button></>}>
          <p className="mb-0">{confirm.text}</p>
        </Modal>
      )}
      {viewOrder && (
        <Modal title={`Order #${viewOrder.order_code}`} onClose={() => setViewOrder(null)}>
          <div className="row small mb-3">
            <div className="col-md-6 mb-2"><div className="text-muted-kc">Customer</div><strong>{viewOrder.shipping_name}</strong><div>{viewOrder.shipping_phone} · {viewOrder.customer_email}</div></div>
            <div className="col-md-6 mb-2"><div className="text-muted-kc">Delivery address</div>{viewOrder.shipping_address}</div>
            <div className="col-md-6"><div className="text-muted-kc">Placed on</div>{formatDate(viewOrder.created_at, true)}</div>
            <div className="col-md-6"><div className="text-muted-kc">Status</div><StatusBadge status={viewOrder.status} /> <StatusBadge status={viewOrder.payment_status} /></div>
          </div>
          <table className="table kc-table">
            <thead><tr><th>Product</th><th>Farm</th><th>Qty</th><th>Price</th><th>Subtotal</th></tr></thead>
            <tbody>
              {viewOrder.items.map((i) => <tr key={i.id}><td>{i.product_name}</td><td className="small">{i.farm_name}</td><td>{i.quantity} {i.unit}</td><td>{inr(i.price)}</td><td>{inr(i.subtotal)}</td></tr>)}
            </tbody>
          </table>
          <div className="text-end fw-bold">Total: <span className="text-kc">{inr(viewOrder.total_amount)}</span></div>
        </Modal>
      )}
    </DashboardLayout>
  )
}
