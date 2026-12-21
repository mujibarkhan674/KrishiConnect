import { useState } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { ShoppingBag, Sprout, UserPlus } from 'lucide-react'
import toast from 'react-hot-toast'
import { dashboardPath, useAuth } from '../context/AuthContext.jsx'

const DISTRICTS = [
  'Alipurduar', 'Bankura', 'Birbhum', 'Cooch Behar', 'Dakshin Dinajpur', 'Darjeeling', 'Hooghly', 'Howrah',
  'Jalpaiguri', 'Jhargram', 'Kalimpong', 'Kolkata', 'Malda', 'Murshidabad', 'Nadia', 'North 24 Parganas',
  'Paschim Bardhaman', 'Paschim Medinipur', 'Purba Bardhaman', 'Purba Medinipur', 'Purulia', 'South 24 Parganas',
  'Uttar Dinajpur',
]

const empty = {
  name: '', email: '', phone: '', password: '', confirm: '', address: '', city: '', pincode: '',
  farm_name: '', village: '', district: '', farm_size_acres: '', farming_type: '',
}

export default function Register() {
  const { user, register } = useAuth()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [role, setRole] = useState(params.get('role') === 'farmer' ? 'farmer' : 'customer')
  const [form, setForm] = useState(empty)
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)

  if (user) return <Navigate to={dashboardPath(user.role)} replace />

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  const validate = () => {
    const e = {}
    if (form.name.trim().length < 3) e.name = 'Enter your full name (min 3 characters).'
    if (!/^[^@\s]+@[^@\s]+\.[a-zA-Z]{2,}$/.test(form.email)) e.email = 'Enter a valid email address.'
    if (!/^[6-9]\d{9}$/.test(form.phone)) e.phone = 'Enter a valid 10-digit mobile number.'
    if (form.password.length < 6) e.password = 'Password must be at least 6 characters.'
    if (form.password !== form.confirm) e.confirm = 'Passwords do not match.'
    if (form.pincode && !/^\d{6}$/.test(form.pincode)) e.pincode = 'PIN code must be 6 digits.'
    if (role === 'farmer') {
      if (form.farm_name.trim().length < 3) e.farm_name = 'Farm name is required.'
      if (!form.district) e.district = 'Select your district.'
    }
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const submit = async (e) => {
    e.preventDefault()
    if (!validate()) return
    setBusy(true)
    try {
      const { confirm: _confirm, ...payload } = form
      const d = await register({ ...payload, role })
      toast.success(d.message)
      navigate(dashboardPath(d.user.role))
    } catch (err) {
      if (err.fields) setErrors(err.fields)
      toast.error(err.message)
    } finally {
      setBusy(false)
    }
  }

  const field = (key, label, props = {}, col = 'col-md-6') => (
    <div className={col}>
      <label className="form-label">{label}</label>
      <input className={`form-control ${errors[key] ? 'is-invalid' : ''}`} value={form[key]} onChange={set(key)} {...props} />
      <div className="invalid-feedback">{errors[key]}</div>
    </div>
  )

  return (
    <div className="auth-wrap">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-xl-9">
            <div className="kc-card p-4 p-md-5">
              <div className="text-center mb-4">
                <img src="/logo.svg" alt="" width="52" className="mb-2" />
                <h3 className="mb-1">Create your KrishiConnect account</h3>
                <p className="text-muted-kc">Join as a farmer to sell, or as a customer to buy fresh produce.</p>
              </div>

              <div className="role-toggle mb-4">
                <div className={`role-option ${role === 'customer' ? 'active' : ''}`} onClick={() => setRole('customer')}>
                  <ShoppingBag className="text-kc mb-1" />
                  <div className="fw-600">I am a Customer</div>
                  <small className="text-muted-kc">Buy directly from farmers</small>
                </div>
                <div className={`role-option ${role === 'farmer' ? 'active' : ''}`} onClick={() => setRole('farmer')}>
                  <Sprout className="text-kc mb-1" />
                  <div className="fw-600">I am a Farmer</div>
                  <small className="text-muted-kc">Sell my produce online</small>
                </div>
              </div>

              <form onSubmit={submit} noValidate>
                <h6 className="text-kc mb-3">Personal details</h6>
                <div className="row g-3 mb-4">
                  {field('name', 'Full name', { placeholder: 'e.g. Ramesh Mondal' })}
                  {field('email', 'Email address', { type: 'email', placeholder: 'you@example.com' })}
                  {field('phone', 'Mobile number', { placeholder: '10-digit mobile', maxLength: 10 })}
                  {field('city', 'City / Town', { placeholder: 'e.g. Kolkata' })}
                  {field('address', 'Address', { placeholder: 'House, street, locality' }, 'col-md-8')}
                  {field('pincode', 'PIN code', { placeholder: '700001', maxLength: 6 }, 'col-md-4')}
                  {field('password', 'Password', { type: 'password', placeholder: 'Min 6 characters' })}
                  {field('confirm', 'Confirm password', { type: 'password' })}
                </div>

                {role === 'farmer' && (
                  <>
                    <h6 className="text-kc mb-3">Farm details</h6>
                    <div className="row g-3 mb-4">
                      {field('farm_name', 'Farm name', { placeholder: 'e.g. Mondal Krishi Farm' })}
                      {field('village', 'Village', { placeholder: 'e.g. Haringhata' })}
                      <div className="col-md-6">
                        <label className="form-label">District</label>
                        <select className={`form-select ${errors.district ? 'is-invalid' : ''}`} value={form.district} onChange={set('district')}>
                          <option value="">Select district</option>
                          {DISTRICTS.map((d) => <option key={d}>{d}</option>)}
                        </select>
                        <div className="invalid-feedback">{errors.district}</div>
                      </div>
                      {field('farm_size_acres', 'Farm size (acres)', { type: 'number', min: 0, step: 0.1 }, 'col-md-3')}
                      <div className="col-md-3">
                        <label className="form-label">Farming type</label>
                        <select className="form-select" value={form.farming_type} onChange={set('farming_type')}>
                          <option value="">Select</option>
                          {['Vegetable farming', 'Paddy cultivation', 'Horticulture', 'Organic farming', 'Dairy and mixed farming', 'Pulses and oilseeds'].map((t) => <option key={t}>{t}</option>)}
                        </select>
                      </div>
                    </div>
                  </>
                )}

                <button className="btn btn-kc w-100 py-2" disabled={busy}>
                  {busy ? <span className="spinner-border spinner-border-sm" /> : <><UserPlus size={18} className="me-2" />Register as {role === 'farmer' ? 'Farmer' : 'Customer'}</>}
                </button>
                <p className="text-center mt-3 small mb-0">
                  Already have an account? <Link to="/login" className="fw-600">Login</Link>
                </p>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
