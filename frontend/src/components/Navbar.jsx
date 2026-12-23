import { useEffect, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { LayoutDashboard, LogOut, Phone, ShoppingCart, Sprout, Truck, User } from 'lucide-react'
import toast from 'react-hot-toast'
import { dashboardPath, useAuth } from '../context/AuthContext.jsx'
import { useCart } from '../context/CartContext.jsx'

export default function Navbar() {
  const { user, logout } = useAuth()
  const { cart } = useCart()
  const navigate = useNavigate()
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const handleLogout = () => {
    logout()
    toast.success('Logged out successfully.')
    navigate('/')
  }

  const closeMenu = () => document.getElementById('kcNav')?.classList.remove('show')

  return (
    <header className="sticky-top">
      <div className="top-strip py-1 d-none d-md-block">
        <div className="container d-flex justify-content-between">
          <span><Truck size={14} className="me-1" /> Free delivery on orders above ₹500 across West Bengal</span>
          <span><Phone size={14} className="me-1" /> Farmer helpline: 1800-180-1551</span>
        </div>
      </div>
      <nav className={`navbar navbar-expand-lg kc-navbar py-2 ${scrolled ? 'scrolled' : ''}`}>
        <div className="container">
          <Link className="navbar-brand kc-brand d-flex align-items-center gap-2" to="/" onClick={closeMenu}>
            <img src="/logo.svg" alt="" width="36" height="36" />
            KRISHI<span>CONNECT</span>
          </Link>
          <button className="navbar-toggler border-0" type="button" data-bs-toggle="collapse" data-bs-target="#kcNav" aria-label="Toggle navigation">
            <span className="navbar-toggler-icon" />
          </button>
          <div className="collapse navbar-collapse" id="kcNav">
            <ul className="navbar-nav mx-auto gap-lg-1">
              <li className="nav-item"><NavLink end className="nav-link" to="/" onClick={closeMenu}>Home</NavLink></li>
              <li className="nav-item"><NavLink className="nav-link" to="/shop" onClick={closeMenu}>Shop</NavLink></li>
              <li className="nav-item"><Link className="nav-link" to="/shop?category=vegetables" onClick={closeMenu}>Vegetables</Link></li>
              <li className="nav-item"><Link className="nav-link" to="/shop?category=organic" onClick={closeMenu}>Organic</Link></li>
              {!user && (
                <li className="nav-item"><Link className="nav-link" to="/register?role=farmer" onClick={closeMenu}><Sprout size={16} className="me-1" />Sell as Farmer</Link></li>
              )}
            </ul>
            <div className="d-flex align-items-center gap-2 mt-3 mt-lg-0">
              {user?.role === 'customer' && (
                <Link to="/cart" className="btn btn-light-kc btn-icon position-relative me-1" title="Cart" onClick={closeMenu}>
                  <ShoppingCart size={18} />
                  {cart.count > 0 && <span className="badge rounded-pill cart-badge">{cart.count}</span>}
                </Link>
              )}
              {user ? (
                <div className="dropdown">
                  <button className="btn btn-light-kc dropdown-toggle d-flex align-items-center gap-2" data-bs-toggle="dropdown">
                    <User size={16} /> {user.name.split(' ')[0]}
                  </button>
                  <ul className="dropdown-menu dropdown-menu-end shadow border-0 rounded-4 p-2">
                    <li className="px-3 py-2 small text-muted-kc">
                      Signed in as <strong className="text-capitalize">{user.role}</strong>
                    </li>
                    <li>
                      <Link className="dropdown-item rounded-3" to={dashboardPath(user.role)} onClick={closeMenu}>
                        <LayoutDashboard size={16} className="me-2" />Dashboard
                      </Link>
                    </li>
                    <li><hr className="dropdown-divider" /></li>
                    <li>
                      <button className="dropdown-item rounded-3 text-danger" onClick={handleLogout}>
                        <LogOut size={16} className="me-2" />Logout
                      </button>
                    </li>
                  </ul>
                </div>
              ) : (
                <>
                  <Link to="/login" className="btn btn-kc-outline btn-sm" onClick={closeMenu}>Login</Link>
                  <Link to="/register" className="btn btn-kc btn-sm" onClick={closeMenu}>Register</Link>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>
    </header>
  )
}
