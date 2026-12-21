import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, BadgeCheck, CalendarDays, MapPin, Package, ShieldCheck, ShoppingCart, Truck } from 'lucide-react'
import { api, formatDate, imageUrl, inr } from '../api/client.js'
import { useCart } from '../context/CartContext.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import ProductCard from '../components/ProductCard.jsx'
import Loader from '../components/Loader.jsx'
import { EmptyState, QuantityStepper } from '../components/Common.jsx'

export default function ProductDetail() {
  const { id } = useParams()
  const { user } = useAuth()
  const { addToCart } = useCart()
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [qty, setQty] = useState(1)

  useEffect(() => {
    setData(null)
    setQty(1)
    api(`/products/${id}`).then(setData).catch((e) => setError(e.message))
  }, [id])

  if (error) return <div className="container py-5"><EmptyState emoji="🥀" title="Product not found" text={error}><Link to="/shop" className="btn btn-kc">Back to shop</Link></EmptyState></div>
  if (!data) return <Loader />

  const p = data.product
  const outOfStock = p.quantity <= 0
  const canBuy = !user || user.role === 'customer'

  return (
    <div className="container py-4">
      <Link to="/shop" className="btn btn-light-kc btn-sm mb-4"><ArrowLeft size={16} /> Back to shop</Link>
      <div className="row g-5">
        <div className="col-lg-6">
          <div className="kc-card overflow-hidden">
            <img src={imageUrl(p.image)} alt={p.name} className="w-100" style={{ aspectRatio: '4/3', objectFit: 'cover' }} />
          </div>
        </div>
        <div className="col-lg-6">
          <div className="d-flex gap-2 mb-2">
            <Link to={`/shop?category=${p.category_slug}`} className="badge rounded-pill bg-kc-light text-kc px-3 py-2">{p.category_name}</Link>
            {p.is_organic ? <span className="badge rounded-pill badge-organic px-3 py-2">🌿 Organic</span> : null}
          </div>
          <h1 className="h2 mb-2">{p.name}</h1>
          <div className="mb-3">
            <span className="display-6 fw-bold text-kc">{inr(p.price)}</span>
            <span className="text-muted-kc"> / {p.unit}</span>
          </div>
          <p className="text-muted-kc">{p.description}</p>

          <div className="d-flex flex-wrap gap-4 my-4 small">
            <div className="d-flex align-items-center gap-2"><Package size={18} className="text-kc" />
              {outOfStock ? <span className="text-danger fw-600">Out of stock</span> : <span><strong>{p.quantity}</strong> {p.unit} available</span>}
            </div>
            {p.harvest_date && <div className="d-flex align-items-center gap-2"><CalendarDays size={18} className="text-kc" /> Harvested {formatDate(p.harvest_date)}</div>}
          </div>

          {canBuy && (
            <div className="d-flex align-items-center gap-3 mb-4">
              <QuantityStepper value={qty} max={Math.max(1, p.quantity)} onChange={setQty} disabled={outOfStock} />
              <button className="btn btn-kc btn-lg px-4" disabled={outOfStock} onClick={() => addToCart(p, qty)}>
                <ShoppingCart size={18} className="me-2" />Add to Cart · {inr(p.price * qty)}
              </button>
            </div>
          )}

          <div className="kc-card p-3 mb-3">
            <div className="small text-muted-kc mb-1">Sold by</div>
            <div className="d-flex align-items-center gap-3">
              <div className="dash-avatar" style={{ width: 48, height: 48, fontSize: '1rem' }}>{p.farmer_name.split(' ').map((x) => x[0]).join('')}</div>
              <div>
                <div className="fw-600 d-flex align-items-center gap-1">{p.farm_name} {p.is_verified ? <BadgeCheck size={16} className="text-kc" title="Verified farmer" /> : null}</div>
                <small className="text-muted-kc">{p.farmer_name} · <MapPin size={12} /> {p.village}, {p.district}</small>
              </div>
            </div>
          </div>
          <div className="row g-2 small text-muted-kc">
            <div className="col-6"><Truck size={16} className="text-kc me-1" /> Free delivery above ₹500</div>
            <div className="col-6"><ShieldCheck size={16} className="text-kc me-1" /> Direct from the farm</div>
          </div>
        </div>
      </div>

      {data.related.length > 0 && (
        <section className="mt-5 pt-3">
          <h4 className="mb-4">You may also like</h4>
          <div className="row g-4">
            {data.related.map((r) => <div className="col-6 col-lg-3" key={r.id}><ProductCard product={r} /></div>)}
          </div>
        </section>
      )}
    </div>
  )
}
