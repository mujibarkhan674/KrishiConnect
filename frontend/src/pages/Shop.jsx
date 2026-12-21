import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, SlidersHorizontal, X } from 'lucide-react'
import { api } from '../api/client.js'
import ProductCard from '../components/ProductCard.jsx'
import Loader from '../components/Loader.jsx'
import { EmptyState, PageHeader } from '../components/Common.jsx'

export default function Shop() {
  const [params, setParams] = useSearchParams()
  const [categories, setCategories] = useState([])
  const [products, setProducts] = useState(null)
  const [error, setError] = useState('')
  const [searchInput, setSearchInput] = useState(params.get('search') || '')

  const category = params.get('category') || ''
  const search = params.get('search') || ''
  const sort = params.get('sort') || 'newest'
  const organic = params.get('organic') === '1'
  const inStock = params.get('in_stock') === '1'
  const maxPrice = params.get('max_price') || ''

  useEffect(() => {
    api('/categories').then((d) => setCategories(d.categories)).catch(() => {})
  }, [])

  useEffect(() => {
    setSearchInput(search)
  }, [search])

  useEffect(() => {
    setProducts(null)
    setError('')
    const q = new URLSearchParams()
    if (category) q.set('category', category)
    if (search) q.set('search', search)
    if (organic) q.set('organic', '1')
    if (inStock) q.set('in_stock', '1')
    if (maxPrice) q.set('max_price', maxPrice)
    q.set('sort', sort)
    api(`/products?${q}`)
      .then((d) => setProducts(d.products))
      .catch((e) => {
        setError(e.message)
        setProducts([])
      })
  }, [category, search, sort, organic, inStock, maxPrice])

  const update = (key, value) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next)
  }

  const activeCat = categories.find((c) => c.slug === category)

  return (
    <>
      <PageHeader
        title={activeCat ? `${activeCat.icon} ${activeCat.name}` : 'Fresh Produce Marketplace'}
        subtitle={activeCat ? activeCat.description : 'Browse fresh products directly from farmers across West Bengal.'}
      />
      <div className="container py-4">
        <div className="row g-4">
          {/* Filters */}
          <aside className="col-lg-3">
            <div className="kc-card p-3 filter-card">
              <h6 className="d-flex align-items-center gap-2 mb-3"><SlidersHorizontal size={16} /> Filters</h6>
              <div className="small fw-600 text-muted-kc mb-2">CATEGORY</div>
              <div className={`filter-link ${!category ? 'active' : ''}`} onClick={() => update('category', '')}>
                🧺 All products
              </div>
              {categories.map((c) => (
                <div key={c.id} className={`filter-link ${category === c.slug ? 'active' : ''}`} onClick={() => update('category', c.slug)}>
                  <span>{c.icon} {c.name}</span>
                  <span className="badge rounded-pill bg-light text-muted">{c.product_count}</span>
                </div>
              ))}
              <hr />
              <div className="small fw-600 text-muted-kc mb-2">MAX PRICE {maxPrice && `· ₹${maxPrice}`}</div>
              <input type="range" className="form-range" min="20" max="700" step="10" value={maxPrice || 700}
                onChange={(e) => update('max_price', e.target.value === '700' ? '' : e.target.value)} />
              <div className="form-check form-switch mt-2">
                <input className="form-check-input" type="checkbox" id="org" checked={organic} onChange={(e) => update('organic', e.target.checked ? '1' : '')} />
                <label className="form-check-label small" htmlFor="org">Organic only</label>
              </div>
              <div className="form-check form-switch">
                <input className="form-check-input" type="checkbox" id="stk" checked={inStock} onChange={(e) => update('in_stock', e.target.checked ? '1' : '')} />
                <label className="form-check-label small" htmlFor="stk">In stock only</label>
              </div>
              {(category || search || organic || inStock || maxPrice) && (
                <button className="btn btn-light-kc btn-sm w-100 mt-3" onClick={() => setParams({})}>
                  <X size={14} /> Clear all filters
                </button>
              )}
            </div>
          </aside>

          {/* Products */}
          <div className="col-lg-9">
            <div className="d-flex flex-column flex-md-row gap-2 mb-4">
              <form className="flex-grow-1 position-relative" onSubmit={(e) => { e.preventDefault(); update('search', searchInput.trim()) }}>
                <Search size={18} className="position-absolute text-muted" style={{ left: 14, top: 12 }} />
                <input className="form-control ps-5" placeholder="Search products, farms or districts..." value={searchInput} onChange={(e) => setSearchInput(e.target.value)} />
              </form>
              <select className="form-select" style={{ maxWidth: 220 }} value={sort} onChange={(e) => update('sort', e.target.value)}>
                <option value="newest">Newest first</option>
                <option value="popular">Most popular</option>
                <option value="price_asc">Price: low to high</option>
                <option value="price_desc">Price: high to low</option>
                <option value="name">Name A–Z</option>
              </select>
            </div>
            {search && (
              <p className="text-muted-kc small">
                Results for "<strong>{search}</strong>"{' '}
                <button className="btn btn-link btn-sm p-0" onClick={() => update('search', '')}>clear</button>
              </p>
            )}
            {products === null ? <Loader text="Loading fresh produce..." /> : error ? (
              <div className="alert alert-danger rounded-4">{error}</div>
            ) : products.length === 0 ? (
              <EmptyState emoji="🔍" title="No products found" text="Try a different search term or remove some filters." />
            ) : (
              <>
                <p className="small text-muted-kc">{products.length} products found</p>
                <div className="row g-4">
                  {products.map((p) => (
                    <div className="col-6 col-md-4" key={p.id}><ProductCard product={p} /></div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </>
  )
}
