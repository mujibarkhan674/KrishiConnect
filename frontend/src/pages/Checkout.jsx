import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { Banknote, CreditCard, Lock, Smartphone } from 'lucide-react'
import toast from 'react-hot-toast'
import { api, imageUrl, inr } from '../api/client.js'
import { useAuth } from '../context/AuthContext.jsx'
import { useCart } from '../context/CartContext.jsx'
import { PageHeader } from '../components/Common.jsx'
import Loader from '../components/Loader.jsx'

const METHODS = [
  { key: 'COD', icon: Banknote, title: 'Cash on Delivery', text: 'Pay when your order arrives' },
  { key: 'UPI', icon: Smartphone, title: 'UPI (Simulated)', text: 'Demo payment - no money is charged' },
  { key: 'Card', icon: CreditCard, title: 'Debit / Credit Card (Simulated)', text: 'Demo payment - no money is charged' },
]

export default function Checkout() {
  const { user } = useAuth()
  const { cart, loaded, refresh } = useCart()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    shipping_name: user.name,
    shipping_phone: user.phone || '',
    shipping_address: [user.address, user.city, user.pincode].filter(Boolean).join(', '),
    notes: '',
  })
  const [method, setMethod] = useState('COD')
  const [upi, setUpi] = useState('')
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)

  if (!loaded) return <Loader />
  if (cart.items.length === 0 && !busy) return <Navigate to="/cart" replace />

  const validate = () => {
    const e = {}
    if (form.shipping_name.trim().length < 3) e.shipping_name = "Enter the receiver's full name."
    if (!/^[6-9]\d{9}$/.test(form.shipping_phone)) e.shipping_phone = 'Enter a valid 10-digit mobile number.'
    if (form.shipping_address.trim().length < 10) e.shipping_address = 'Enter a complete address with PIN code.'
    if (method === 'UPI' && !/^[\w.-]+@[\w]+$/.test(upi)) e.upi = 'Enter a UPI ID like name@okaxis (demo).'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const placeOrder = async (e) => {
    e.preventDefault()
    if (!validate()) return
    setBusy(true)
    try {
      if (method !== 'COD') await new Promise((r) => setTimeout(r, 1200)) // simulate payment gateway
      const d = await api('/orders', { method: 'POST', body: { ...form, payment_method: method } })
      toast.success(d.message)
      await refresh()
      navigate(`/order-success/${d.order.order_code}`, { replace: true })
    } catch (err) {
      toast.error(err.message)
      setBusy(false)
    }
  }

  const input = (key, label, props = {}) => (
    <div className="mb-3">
      <label className="form-label">{label}</label>
      <input className={`form-control ${errors[key] ? 'is-invalid' : ''}`} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} {...props} />
      <div className="invalid-feedback">{errors[key]}</div>
    </div>
  )

  return (
    <>
      <PageHeader title="Checkout" subtitle="Confirm your delivery details and payment method" />
      <form className="container py-4" onSubmit={placeOrder} noValidate>
        <div className="row g-4">
          <div className="col-lg-7">
            <div className="kc-card p-4 mb-4">
              <h5 className="mb-3">1. Delivery Address</h5>
              <div className="row">
                <div className="col-md-6">{input('shipping_name', 'Receiver name')}</div>
                <div className="col-md-6">{input('shipping_phone', 'Mobile number', { maxLength: 10 })}</div>
              </div>
              <div className="mb-3">
                <label className="form-label">Full address</label>
                <textarea rows="3" className={`form-control ${errors.shipping_address ? 'is-invalid' : ''}`} value={form.shipping_address}
                  onChange={(e) => setForm({ ...form, shipping_address: e.target.value })} placeholder="House no, street, area, city, PIN code" />
                <div className="invalid-feedback">{errors.shipping_address}</div>
              </div>
              {input('notes', 'Delivery note (optional)', { placeholder: 'e.g. Call before delivery' })}
            </div>
            <div className="kc-card p-4">
              <h5 className="mb-1">2. Payment Method</h5>
              <p className="small text-muted-kc mb-3">This is an academic demo — online payments are simulated and no real money is charged.</p>
              <div className="d-grid gap-2">
                {METHODS.map((m) => (
                  <label key={m.key} className={`payment-option ${method === m.key ? 'active' : ''}`}>
                    <input type="radio" className="form-check-input m-0" checked={method === m.key} onChange={() => setMethod(m.key)} />
                    <m.icon className="text-kc" />
                    <div><div className="fw-600">{m.title}</div><small className="text-muted-kc">{m.text}</small></div>
                  </label>
                ))}
              </div>
              {method === 'UPI' && (
                <div className="mt-3">
                  <label className="form-label">UPI ID</label>
                  <input className={`form-control ${errors.upi ? 'is-invalid' : ''}`} value={upi} onChange={(e) => setUpi(e.target.value)} placeholder="yourname@okaxis" />
                  <div className="invalid-feedback">{errors.upi}</div>
                </div>
              )}
              {method === 'Card' && (
                <div className="row g-2 mt-2">
                  <div className="col-12"><input className="form-control" placeholder="4111 1111 1111 1111 (demo card)" defaultValue="4111 1111 1111 1111" /></div>
                  <div className="col-6"><input className="form-control" placeholder="MM/YY" defaultValue="12/29" /></div>
                  <div className="col-6"><input className="form-control" placeholder="CVV" defaultValue="123" /></div>
                </div>
              )}
            </div>
          </div>
          <div className="col-lg-5">
            <div className="kc-card p-4 position-sticky" style={{ top: 100 }}>
              <h5 className="mb-3">Order Summary</h5>
              {cart.items.map((i) => (
                <div key={i.product_id} className="d-flex align-items-center gap-3 mb-3">
                  <img src={imageUrl(i.image)} alt="" className="thumb" />
                  <div className="flex-grow-1 small">
                    <div className="fw-600">{i.name}</div>
                    <div className="text-muted-kc">{i.quantity} × {inr(i.price)} / {i.unit}</div>
                  </div>
                  <div className="fw-600">{inr(i.subtotal)}</div>
                </div>
              ))}
              <hr />
              <div className="d-flex justify-content-between small mb-1"><span>Subtotal</span><span>{inr(cart.subtotal)}</span></div>
              <div className="d-flex justify-content-between small mb-2"><span>Delivery</span><span>{cart.delivery_fee ? inr(cart.delivery_fee) : 'FREE'}</span></div>
              <div className="d-flex justify-content-between fs-5 fw-bold mb-4"><span>Total</span><span className="text-kc">{inr(cart.total)}</span></div>
              <button className="btn btn-kc w-100 py-2" disabled={busy}>
                {busy ? <><span className="spinner-border spinner-border-sm me-2" />{method === 'COD' ? 'Placing order...' : 'Processing payment...'}</> : <><Lock size={16} className="me-2" />Place Order · {inr(cart.total)}</>}
              </button>
              <Link to="/cart" className="btn btn-link w-100 mt-2 small">Back to cart</Link>
            </div>
          </div>
        </div>
      </form>
    </>
  )
}
