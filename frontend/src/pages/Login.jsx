import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, LogIn } from 'lucide-react'
import toast from 'react-hot-toast'
import { dashboardPath, useAuth } from '../context/AuthContext.jsx'

const DEMO = [
  { role: 'Admin', email: 'admin@krishiconnect.in', password: 'admin123' },
  { role: 'Farmer', email: 'farmer@krishiconnect.in', password: 'farmer123' },
  { role: 'Customer', email: 'customer@krishiconnect.in', password: 'customer123' },
]

export default function Login() {
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [show, setShow] = useState(false)
  const [busy, setBusy] = useState(false)

  if (user) return <Navigate to={dashboardPath(user.role)} replace />

  const validate = () => {
    const e = {}
    if (!/^[^@\s]+@[^@\s]+\.[a-zA-Z]{2,}$/.test(form.email)) e.email = 'Enter a valid email address.'
    if (!form.password) e.password = 'Password is required.'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const submit = async (e) => {
    e.preventDefault()
    if (!validate()) return
    setBusy(true)
    try {
      const d = await login(form.email, form.password)
      toast.success(d.message)
      const from = location.state?.from
      navigate(from && d.user.role === 'customer' ? from : dashboardPath(d.user.role), { replace: true })
    } catch (err) {
      toast.error(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="auth-wrap">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-xl-10">
            <div className="kc-card overflow-hidden">
              <div className="row g-0">
                <div className="col-lg-5 auth-side d-flex flex-column justify-content-center">
                  <img src="/logo.svg" alt="" width="56" className="mb-3" />
                  <h2 className="text-white">Welcome back!</h2>
                  <p style={{ color: '#cfe3d3' }}>
                    Log in to manage your farm store, track orders or shop fresh produce directly from the farmers of Bengal.
                  </p>
                  <p className="fst-italic mt-3" style={{ color: '#c5e1a5' }}>"Connecting Farmers, Empowering Rural India."</p>
                </div>
                <div className="col-lg-7 p-4 p-md-5">
                  <h3 className="mb-1">Login</h3>
                  <p className="text-muted-kc mb-4">Farmers, customers and admin use the same login.</p>
                  <form onSubmit={submit} noValidate>
                    <div className="mb-3">
                      <label className="form-label">Email address</label>
                      <input
                        type="email"
                        className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        placeholder="you@example.com"
                      />
                      <div className="invalid-feedback">{errors.email}</div>
                    </div>
                    <div className="mb-4">
                      <label className="form-label">Password</label>
                      <div className="input-group">
                        <input
                          type={show ? 'text' : 'password'}
                          className={`form-control ${errors.password ? 'is-invalid' : ''}`}
                          style={{ borderRadius: '12px 0 0 12px' }}
                          value={form.password}
                          onChange={(e) => setForm({ ...form, password: e.target.value })}
                          placeholder="••••••••"
                        />
                        <button type="button" className="btn btn-light-kc" style={{ borderRadius: '0 12px 12px 0' }} onClick={() => setShow(!show)}>
                          {show ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                        <div className="invalid-feedback">{errors.password}</div>
                      </div>
                    </div>
                    <button className="btn btn-kc w-100 py-2" disabled={busy}>
                      {busy ? <span className="spinner-border spinner-border-sm" /> : <><LogIn size={18} className="me-2" />Login</>}
                    </button>
                  </form>
                  <p className="text-center mt-3 mb-4 small">
                    New to KrishiConnect? <Link to="/register" className="fw-600">Create an account</Link>
                  </p>
                  <div className="demo-box p-3">
                    <div className="small fw-600 mb-2">Demo accounts (click to fill)</div>
                    <div className="d-flex flex-wrap gap-2">
                      {DEMO.map((d) => (
                        <button key={d.role} type="button" className="btn btn-sm btn-kc-outline" onClick={() => setForm({ email: d.email, password: d.password })}>
                          {d.role}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
