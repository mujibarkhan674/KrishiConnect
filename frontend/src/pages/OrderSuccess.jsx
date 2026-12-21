import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Check } from 'lucide-react'
import { api, formatDate, inr } from '../api/client.js'
import Loader from '../components/Loader.jsx'
import { StatusBadge } from '../components/Common.jsx'

export default function OrderSuccess() {
  const { code } = useParams()
  const [order, setOrder] = useState(null)

  useEffect(() => {
    api(`/orders/${code}`).then((d) => setOrder(d.order)).catch(() => setOrder(false))
  }, [code])

  if (order === null) return <Loader />

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-lg-7">
          <div className="kc-card p-4 p-md-5 text-center">
            <div className="success-check mb-3"><Check size={52} strokeWidth={3} /></div>
            <h2>Order placed successfully!</h2>
            <p className="text-muted-kc">Thank you for supporting local farmers. The farmer will confirm your order shortly.</p>
            {order && (
              <div className="text-start bg-kc-soft rounded-4 p-4 my-4">
                <div className="d-flex justify-content-between mb-2"><span className="text-muted-kc">Order ID</span><strong>{order.order_code}</strong></div>
                <div className="d-flex justify-content-between mb-2"><span className="text-muted-kc">Date</span><span>{formatDate(order.created_at, true)}</span></div>
                <div className="d-flex justify-content-between mb-2"><span className="text-muted-kc">Payment</span><span>{order.payment_method} · <StatusBadge status={order.payment_status} /></span></div>
                <div className="d-flex justify-content-between mb-2"><span className="text-muted-kc">Status</span><StatusBadge status={order.status} /></div>
                <hr />
                {order.items.map((i) => (
                  <div key={i.id} className="d-flex justify-content-between small mb-1"><span>{i.product_name} × {i.quantity}</span><span>{inr(i.subtotal)}</span></div>
                ))}
                <div className="d-flex justify-content-between fw-bold mt-2"><span>Total paid</span><span className="text-kc">{inr(order.total_amount)}</span></div>
              </div>
            )}
            <div className="d-flex gap-2 justify-content-center flex-wrap">
              <Link to="/customer" className="btn btn-kc">View my orders</Link>
              <Link to="/shop" className="btn btn-kc-outline">Continue shopping</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
