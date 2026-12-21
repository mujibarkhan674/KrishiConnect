import { CalendarDays, CreditCard, MapPin, User } from 'lucide-react'
import { formatDate, imageUrl, inr } from '../api/client.js'
import { StatusBadge } from './Common.jsx'

// Displays one order with its items. `actions` renders buttons (cancel, update status...).
export default function OrderCard({ order, showCustomer, totalLabel = 'Order total', total, actions }) {
  return (
    <div className="kc-card order-card">
      <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-3">
        <div>
          <div className="fw-bold">#{order.order_code}</div>
          <div className="small text-muted-kc d-flex flex-wrap gap-3">
            <span><CalendarDays size={13} className="me-1" />{formatDate(order.created_at, true)}</span>
            <span><CreditCard size={13} className="me-1" />{order.payment_method} · {order.payment_status}</span>
          </div>
        </div>
        <StatusBadge status={order.status} />
      </div>
      {showCustomer && (
        <div className="small bg-kc-soft rounded-3 p-2 px-3 mb-3">
          <div><User size={13} className="me-1 text-kc" /><strong>{order.shipping_name}</strong> · {order.shipping_phone}</div>
          <div className="text-muted-kc"><MapPin size={13} className="me-1 text-kc" />{order.shipping_address}</div>
        </div>
      )}
      {order.items.map((i) => (
        <div key={i.id} className="d-flex align-items-center gap-3 mb-2">
          <img src={imageUrl(i.image)} alt="" className="thumb" />
          <div className="flex-grow-1 small">
            <div className="fw-600">{i.product_name}</div>
            <div className="text-muted-kc">{i.quantity} {i.unit} × {inr(i.price)}{i.farm_name && !showCustomer ? ` · ${i.farm_name}` : ''}</div>
          </div>
          <div className="small fw-600">{inr(i.subtotal)}</div>
        </div>
      ))}
      <div className="d-flex flex-wrap justify-content-between align-items-center border-top pt-3 mt-2 gap-2">
        <div>{totalLabel}: <strong className="text-kc">{inr(total ?? order.total_amount)}</strong></div>
        <div className="d-flex gap-2 flex-wrap">{actions}</div>
      </div>
    </div>
  )
}
