import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight, BadgeIndianRupee, BarChart3, Handshake, Leaf, PackageCheck, Search, ShieldCheck,
  ShoppingBasket, Smartphone, Truck, UserPlus,
} from 'lucide-react'
import { api } from '../api/client.js'
import ProductCard from '../components/ProductCard.jsx'
import Loader from '../components/Loader.jsx'
import CountUp from '../components/CountUp.jsx'

const MARQUEE = [
  '🥬 Farm-fresh vegetables', '🍎 Seasonal fruits', '🌾 Bengal rice', '🫘 Pulses & dals',
  '🌿 Certified organic', '🥛 Pure dairy', '🚚 Free delivery above ₹500', '🤝 Zero middlemen',
]

const STEPS = [
  { icon: UserPlus, title: 'Register', text: 'Farmers and customers create a free account in under a minute.' },
  { icon: Leaf, title: 'List Produce', text: 'Farmers upload photos, set their own price and available stock.' },
  { icon: ShoppingBasket, title: 'Shop & Order', text: 'Customers search, add to cart and place orders securely.' },
  { icon: Truck, title: 'Farm to Home', text: 'Farmers confirm, ship and deliver fresh produce directly.' },
]

const BENEFITS = [
  { icon: BadgeIndianRupee, title: 'Fair & Better Prices', text: 'Sell directly to buyers and keep the margin that usually goes to middlemen.' },
  { icon: Smartphone, title: 'Simple Digital Store', text: 'Manage products, prices and stock from any phone or computer.' },
  { icon: BarChart3, title: 'Sales Insights', text: 'Track orders, revenue and best-selling products with clear charts.' },
  { icon: Handshake, title: 'Wider Market Reach', text: 'Reach households in Kolkata, Howrah, Durgapur and beyond.' },
]

const TESTIMONIALS = [
  { name: 'Ramesh Mondal', role: 'Vegetable farmer, Nadia', text: 'Earlier I sold tomatoes to the aratdar at whatever price he decided. Now I set my own price and get orders directly from Kolkata families.' },
  { name: 'Priya Sharma', role: 'Customer, Kolkata', text: 'The Gobindobhog rice and Himsagar mangoes are fresher than anything in the market. I love knowing exactly which farm my food comes from.' },
  { name: 'Anjali Das', role: 'Rice grower, Purba Bardhaman', text: 'The dashboard shows me which month I sell the most. It has helped my family plan our harvest and storage much better.' },
]

export default function Home() {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [categories, setCategories] = useState([])
  const [featured, setFeatured] = useState(null)
  const [latest, setLatest] = useState(null)

  useEffect(() => {
    api('/categories').then((d) => setCategories(d.categories)).catch(() => {})
    api('/products?sort=popular&limit=8').then((d) => setFeatured(d.products)).catch(() => setFeatured([]))
    api('/products?sort=newest&limit=4').then((d) => setLatest(d.products)).catch(() => setLatest([]))
  }, [])

  const onSearch = (e) => {
    e.preventDefault()
    navigate(`/shop?search=${encodeURIComponent(search)}`)
  }

  return (
    <>
      {/* HERO */}
      <section className="hero-x">
        <span className="blob b1" aria-hidden />
        <span className="blob b2" aria-hidden />
        <span className="blob b3" aria-hidden />
        <div className="container py-5">
          <div className="row align-items-center g-4">
            <div className="col-lg-7 stagger">
              <span className="hero-pill mb-4"><span className="dot" /> Live from 6+ farms in West Bengal</span>
              <h1 className="mb-3">
                Fresh from the farm,<br />
                <span className="text-gradient">straight to your home.</span>
              </h1>
              <p className="lead-text fs-6 mb-4">
                Buy vegetables, fruits, rice, pulses, organic and dairy products directly from verified farmers —
                fair prices for farmers, fresher food for you. <em>"Connecting Farmers, Empowering Rural India."</em>
              </p>
              <form className="hero-search mb-4" onSubmit={onSearch}>
                <Search size={20} className="ms-3 align-self-center text-muted" />
                <input placeholder="Search tomatoes, Gobindobhog rice, honey..." value={search} onChange={(e) => setSearch(e.target.value)} />
                <button className="btn btn-kc">Search</button>
              </form>
              <div className="d-flex flex-wrap gap-3 mb-4">
                <Link to="/shop" className="btn btn-accent btn-lg px-4">Shop Now <ArrowRight size={18} className="ms-1" /></Link>
                <Link to="/register?role=farmer" className="btn btn-outline-light btn-lg px-4">Become a Seller</Link>
              </div>
              <div className="hero-stats">
                <div className="hero-stat-x"><h3><CountUp to={6} suffix="+" /></h3><p>Partner farms</p></div>
                <div className="hero-stat-x"><h3><CountUp to={30} suffix="+" /></h3><p>Fresh products</p></div>
                <div className="hero-stat-x"><h3><CountUp to={0} suffix="%" /></h3><p>Middlemen</p></div>
              </div>
            </div>
            <div className="col-lg-5">
              <div className="orbit" aria-hidden>
                <div className="ring" />
                <div className="core">🧺</div>
                <div className="chip c1"><span className="e">🍅</span>Fresh Tomatoes</div>
                <div className="chip c2"><span className="e">🥭</span>Himsagar Mango</div>
                <div className="chip c3"><span className="e">🌾</span>Gobindobhog Rice</div>
                <div className="chip c4"><span className="e">🍯</span>Sundarbans Honey</div>
              </div>
            </div>
          </div>
        </div>
        <span className="scroll-cue" aria-hidden />
      </section>

      {/* MARQUEE */}
      <div className="marquee" aria-hidden>
        <div className="track">
          {[0, 1].map((k) => (
            <div className="d-flex gap-5" key={k}>
              {MARQUEE.map((m) => (
                <span className="item" key={m}>{m} <span className="sep">✦</span></span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* CATEGORIES */}
      <section className="section-sm bg-kc-soft">
        <div className="container">
          <div className="section-title mb-4">
            <span className="eyebrow">Categories</span>
            <h2>Shop by Category</h2>
          </div>
          <div className="row g-3">
            {categories.map((c) => (
              <div className="col-6 col-md-4 col-lg-2" key={c.id}>
                <Link to={`/shop?category=${c.slug}`} className="kc-card category-card hover-lift">
                  <div className="icon">{c.icon}</div>
                  <h6>{c.name}</h6>
                  <small className="text-muted-kc">{c.product_count} products</small>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED */}
      <section className="section">
        <div className="container">
          <div className="d-flex justify-content-between align-items-end mb-4 flex-wrap gap-2">
            <div>
              <span className="eyebrow-x mb-2">🔥 Best sellers</span>
              <h2 className="mb-0">Featured <span className="text-gradient-dark">Products</span></h2>
            </div>
            <Link to="/shop" className="btn btn-kc-outline">View all products <ArrowRight size={16} /></Link>
          </div>
          {featured === null ? <Loader /> : (
            <div className="row g-4">
              {featured.map((p) => (
                <div className="col-6 col-md-4 col-lg-3" key={p.id}><ProductCard product={p} /></div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="section bg-kc-soft">
        <div className="container">
          <div className="section-title">
            <span className="eyebrow">Simple process</span>
            <h2>How <span className="text-gradient-dark">KrishiConnect</span> Works</h2>
            <p>A transparent, four-step journey from the farmer's field to the customer's kitchen.</p>
          </div>
          <div className="row g-4">
            {STEPS.map((s, i) => (
              <div className="col-sm-6 col-lg-3" key={s.title}>
                <div className="kc-card step-card hover-lift">
                  <span className="step-num">0{i + 1}</span>
                  <div className="icon-circle mb-3"><s.icon size={28} /></div>
                  <h5>{s.title}</h5>
                  <p className="text-muted-kc small mb-0">{s.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* BENEFITS */}
      <section className="section benefits">
        <div className="container">
          <div className="row align-items-center g-5">
            <div className="col-lg-5">
              <span className="text-uppercase small fw-600" style={{ color: '#c5e1a5', letterSpacing: '.12em' }}>Why farmers choose us</span>
              <h2 className="text-white mt-2 mb-3">Benefits for Farmers</h2>
              <p style={{ color: '#cfe3d3' }}>
                Small and marginal farmers often lose up to 40% of the final price to middlemen. KrishiConnect gives
                them a digital shop of their own — free, simple and in their control.
              </p>
              <Link to="/register?role=farmer" className="btn btn-accent mt-2">Register as Farmer</Link>
            </div>
            <div className="col-lg-7">
              <div className="row">
                {BENEFITS.map((b) => (
                  <div className="col-md-6" key={b.title}>
                    <div className="benefit-item">
                      <div className="icon-circle"><b.icon size={26} /></div>
                      <div><h6 className="text-white mb-1">{b.title}</h6><p>{b.text}</p></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* LATEST */}
      <section className="section">
        <div className="container">
          <div className="section-title">
            <span className="eyebrow">Just harvested</span>
            <h2>Latest Products</h2>
            <p>Newly listed produce from our partner farms across West Bengal.</p>
          </div>
          {latest === null ? <Loader /> : (
            <div className="row g-4">
              {latest.map((p) => (
                <div className="col-6 col-lg-3" key={p.id}><ProductCard product={p} /></div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* TRUST STRIP */}
      <section className="section-sm bg-kc-soft">
        <div className="container">
          <div className="row g-4 text-center">
            {[
              [ShieldCheck, 'Verified Farmers', 'Every farm profile is reviewed by our admin team'],
              [PackageCheck, 'Quality Assured', 'Fresh harvest with clear origin details'],
              [Truck, 'Doorstep Delivery', 'Free delivery on orders above ₹500'],
              [BadgeIndianRupee, 'Secure Checkout', 'Cash on delivery, UPI and card (demo)'],
            ].map(([Icon, t, d]) => (
              <div className="col-6 col-lg-3" key={t}>
                <div className="icon-circle mb-2"><Icon size={26} /></div>
                <h6 className="mb-1">{t}</h6>
                <small className="text-muted-kc">{d}</small>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="section">
        <div className="container">
          <div className="section-title">
            <span className="eyebrow">Testimonials</span>
            <h2>What Our Community Says</h2>
          </div>
          <div className="row g-4">
            {TESTIMONIALS.map((t) => (
              <div className="col-md-4" key={t.name}>
                <div className="kc-card testimonial hover-lift">
                  <div className="stars mb-2">★★★★★</div>
                  <p className="text-muted-kc">"{t.text}"</p>
                  <div className="d-flex align-items-center gap-3 mt-3">
                    <div className="avatar">{t.name.split(' ').map((p) => p[0]).join('')}</div>
                    <div><h6 className="mb-0">{t.name}</h6><small className="text-muted-kc">{t.role}</small></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="cta-band mt-5 d-flex flex-column flex-md-row align-items-center justify-content-between gap-3">
            <div>
              <h3 className="mb-1">Are you a farmer?</h3>
              <p className="mb-0 text-muted-kc">Open your free online shop today and start selling directly to customers.</p>
            </div>
            <Link to="/register?role=farmer" className="btn btn-kc btn-lg px-4">Start Selling <ArrowRight size={18} /></Link>
          </div>
        </div>
      </section>
    </>
  )
}
