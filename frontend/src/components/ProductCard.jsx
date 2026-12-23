import { useState } from 'react'
import { Link } from 'react-router-dom'
import { BadgeCheck, MapPin, ShoppingCart } from 'lucide-react'
import { imageUrl, inr } from '../api/client.js'
import { useCart } from '../context/CartContext.jsx'

export default function ProductCard({ product }) {
  const { addToCart } = useCart()
  const outOfStock = product.quantity <= 0
  const [added, setAdded] = useState(false)

  const onAdd = () => {
    addToCart(product, 1)
    setAdded(true)
    setTimeout(() => setAdded(false), 500)
  }

  return (
    <div className="kc-card product-card hover-lift">
      <Link to={`/product/${product.id}`} className="img-wrap d-block">
        <img src={imageUrl(product.image)} alt={product.name} loading="lazy" />
        <div className="badges">
          {product.is_organic ? <span className="badge badge-organic rounded-pill">🌿 Organic</span> : null}
          <span className="badge badge-soft rounded-pill">{product.category_name}</span>
        </div>
        {outOfStock && (
          <span className="position-absolute bottom-0 start-0 m-2 badge bg-danger rounded-pill">Out of stock</span>
        )}
      </Link>
      <div className="p-3 d-flex flex-column flex-grow-1">
        <Link to={`/product/${product.id}`} className="title mb-1">{product.name}</Link>
        <div className="small text-muted-kc mb-2 d-flex align-items-center gap-1">
          {product.is_verified ? <BadgeCheck size={14} className="text-kc" /> : null}
          {product.farm_name}
        </div>
        <div className="small-xs text-muted-kc mb-3">
          <MapPin size={12} className="me-1" />{product.district}, West Bengal
        </div>
        <div className="mt-auto d-flex align-items-center justify-content-between">
          <div>
            <span className="price">{inr(product.price)}</span>
            <span className="small text-muted-kc"> / {product.unit}</span>
          </div>
          <button
            className={`btn btn-kc btn-icon add-btn ${added ? 'added' : ''}`}
            disabled={outOfStock}
            title="Add to cart"
            onClick={onAdd}
          >
            <ShoppingCart size={16} />
          </button>
        </div>
      </div>
    </div>
  )
}
