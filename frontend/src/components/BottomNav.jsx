import { NavLink } from 'react-router-dom'
import { Home, LayoutDashboard, LogIn, ShoppingBag, ShoppingCart, Sprout } from 'lucide-react'
import { dashboardPath, useAuth } from '../context/AuthContext.jsx'
import { useCart } from '../context/CartContext.jsx'

/** App-style tab bar shown on phones and in the installed app. */
export default function BottomNav() {
  const { user } = useAuth()
  const { cart } = useCart()

  const tabs = [
    { to: '/', icon: Home, label: 'Home', end: true },
    { to: '/shop', icon: ShoppingBag, label: 'Shop' },
  ]
  if (user?.role === 'customer') tabs.push({ to: '/cart', icon: ShoppingCart, label: 'Cart', count: cart.count })
  if (!user) tabs.push({ to: '/register?role=farmer', icon: Sprout, label: 'Sell' })
  tabs.push(
    user
      ? { to: dashboardPath(user.role), icon: LayoutDashboard, label: 'Account' }
      : { to: '/login', icon: LogIn, label: 'Login' },
  )

  return (
    <nav className="bottom-nav" style={{ '--cols': tabs.length }} aria-label="App navigation">
      {tabs.map(({ to, icon: Icon, label, end, count }) => (
        <NavLink key={label} to={to} end={end}>
          <span className="ic"><Icon size={20} /></span>
          {label}
          {count > 0 && <span className="count">{count}</span>}
        </NavLink>
      ))}
    </nav>
  )
}
