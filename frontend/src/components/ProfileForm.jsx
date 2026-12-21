import { useState } from 'react'
import { KeyRound, Save } from 'lucide-react'
import toast from 'react-hot-toast'
import { api, formatDate } from '../api/client.js'
import { useAuth } from '../context/AuthContext.jsx'

// Profile editor used by all three dashboards. Farmers also edit their farm details.
export default function ProfileForm() {
  const { user, setUser } = useAuth()
  const [form, setForm] = useState({
    name: user.name || '', phone: user.phone || '', address: user.address || '', city: user.city || '', pincode: user.pincode || '',
    farmer: user.farmer ? { ...user.farmer } : null,
  })
  const [pw, setPw] = useState({ current_password: '', new_password: '' })
  const [busy, setBusy] = useState(false)

  const save = async (e) => {
    e.preventDefault()
    setBusy(true)
    try {
      const d = await api('/auth/profile', { method: 'PUT', body: form })
      setUser(d.user)
      toast.success(d.message)
    } catch (err) {
      toast.error(err.message)
    } finally {
      setBusy(false)
    }
  }

  const changePassword = async (e) => {
    e.preventDefault()
    try {
      const d = await api('/auth/change-password', { method: 'PUT', body: pw })
      toast.success(d.message)
      setPw({ current_password: '', new_password: '' })
    } catch (err) {
      toast.error(err.message)
    }
  }

  const f = (key, label, col = 'col-md-6') => (
    <div className={col}>
      <label className="form-label">{label}</label>
      <input className="form-control" value={form[key] ?? ''} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
    </div>
  )
  const ff = (key, label, col = 'col-md-6', type = 'text') => (
    <div className={col}>
      <label className="form-label">{label}</label>
      <input type={type} className="form-control" value={form.farmer[key] ?? ''} onChange={(e) => setForm({ ...form, farmer: { ...form.farmer, [key]: e.target.value } })} />
    </div>
  )

  return (
    <div className="row g-4">
      <div className="col-xl-8">
        <form className="kc-card p-4" onSubmit={save}>
          <h5 className="mb-1">My Profile</h5>
          <p className="small text-muted-kc mb-4">{user.email} · Member since {formatDate(user.created_at)}</p>
          <div className="row g-3">
            {f('name', 'Full name')}
            {f('phone', 'Mobile number')}
            {f('address', 'Address', 'col-12')}
            {f('city', 'City')}
            {f('pincode', 'PIN code')}
          </div>
          {form.farmer && (
            <>
              <h6 className="text-kc mt-4 mb-3">Farm details {user.farmer.is_verified ? <span className="badge bg-kc-light text-kc ms-2">✔ Verified</span> : <span className="badge bg-warning-subtle text-warning-emphasis ms-2">Verification pending</span>}</h6>
              <div className="row g-3">
                {ff('farm_name', 'Farm name')}
                {ff('village', 'Village')}
                {ff('district', 'District')}
                {ff('farm_size_acres', 'Farm size (acres)', 'col-md-3', 'number')}
                {ff('farming_type', 'Farming type', 'col-md-3')}
                <div className="col-12">
                  <label className="form-label">About the farm</label>
                  <textarea rows="3" className="form-control" value={form.farmer.bio ?? ''} onChange={(e) => setForm({ ...form, farmer: { ...form.farmer, bio: e.target.value } })} />
                </div>
              </div>
            </>
          )}
          <button className="btn btn-kc mt-4" disabled={busy}><Save size={16} className="me-2" />Save changes</button>
        </form>
      </div>
      <div className="col-xl-4">
        <form className="kc-card p-4" onSubmit={changePassword}>
          <h5 className="mb-3"><KeyRound size={18} className="me-2 text-kc" />Change password</h5>
          <div className="mb-3">
            <label className="form-label">Current password</label>
            <input type="password" className="form-control" value={pw.current_password} onChange={(e) => setPw({ ...pw, current_password: e.target.value })} />
          </div>
          <div className="mb-3">
            <label className="form-label">New password</label>
            <input type="password" className="form-control" value={pw.new_password} onChange={(e) => setPw({ ...pw, new_password: e.target.value })} />
          </div>
          <button className="btn btn-kc-outline w-100">Update password</button>
        </form>
      </div>
    </div>
  )
}
