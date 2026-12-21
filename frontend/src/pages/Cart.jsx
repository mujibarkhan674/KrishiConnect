import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Trash2, Truck } from 'lucide-react'
import { imageUrl, inr } from '../api/client.js'
import { useCart } from '../context/CartContext.jsx'
import Loader from '../components/Loader.jsx'
import { EmptyState, PageHeader, QuantityStepper } from '../components/Common.jsx'

export default function Cart() {
  const { cart, loaded, updateQuantity, removeItem } = useCart()
  const navigate = useNavigate()

  return (
    <>
      <PageHeader title="Your Shopping Cart" subtitle={`${cart.count} item(s) from local farms`} />
      <div className="container py-4">
        {!loaded ? <Loader /> : cart.items.length === 0 ? (
          <div className="kc-card">
            <EmptyState emoji="🛒" title="Your cart is empty" text="Fresh vegetables, fruits and more are waiting for you.">
              <Link to="/shop" className="btn btn-kc">Start shopping</Link>
            </EmptyState>
          </div>
        ) : (
          <div className="row g-4">
            <div className="col-lg-8">
              <div className="kc-card">
                {cart.items.map((item, i) => (
                  <div key={item.product_id} className={`d-flex gap-3 p-3 align-items-center flex-wrap ${i ? 'border-top' : ''}`}>
                    <img src={imageUrl(item.image)} alt={item.name} className="rounded-3" style={{ width: 92, height: 72, objectFit: 'cover' }} />
                    <div className="flex-grow-1" style={{ minWidth: 160 }}>
                      <Link to={`/product/${item.product_id}`} className="fw-600 text-dark">{item.name}</Link>
                      <div className="small text-muted-kc">{item.farm_name} · {item.district}</div>
                      <div className="small text-kc fw-600">{inr(item.price)} / {item.unit}</div>
                      {item.quantity > item.stock && <div className="small text-danger">Only {item.stock} left in stock</div>}
                    </div>
                    <QuantityStepper value={item.quantity} max={item.stock} onChange={(q) => updateQuantity(item.product_id, q)} />
                    <div className="fw-bold text-end" style={{ minWidth: 90 }}>{inr(item.subtotal)}</div>
                    <button className="btn btn-icon btn-outline-danger border-0" onClick={() => removeItem(item.product_id)} title="Remove">
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
              <Link to="/shop" className="btn btn-light-kc mt-3">← Continue shopping</Link>
            </div>
            <div className="col-lg-4">
              <div className="kc-card p-4 position-sticky" style={{ top: 100 }}>
                <h5 className="mb-3">Order Summary</h5>
                <div className="d-flex justify-content-between mb-2"><span className="text-muted-kc">Subtotal</span><span>{inr(cart.subtotal)}</span></div>
                <div className="d-flex justify-content-between mb-2">
                  <span className="text-muted-kc">Delivery</span>
                  <span>{cart.delivery_fee ? inr(cart.delivery_fee) : <span className="text-kc fw-600">FREE</span>}</span>
                </div>
                {cart.delivery_fee > 0 && (
                  <div className="small bg-kc-soft rounded-3 p-2 mb-2"><Truck size={14} className="text-kc me-1" />Add {inr(500 - cart.subtotal)} more for free delivery</div>
                )}
                <hr />
                <div className="d-flex justify-content-between fs-5 fw-bold mb-4"><span>Total</span><span className="text-kc">{inr(cart.total)}</span></div>
                <button className="btn btn-kc w-100 py-2" onClick={() => navigate('/checkout')}>
                  Proceed to Checkout <ArrowRight size={18} />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  )
}
