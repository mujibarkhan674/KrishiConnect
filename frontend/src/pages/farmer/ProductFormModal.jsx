import { useEffect, useState } from 'react'
import { ImagePlus } from 'lucide-react'
import toast from 'react-hot-toast'
import { api, imageUrl, UNITS } from '../../api/client.js'
import { Modal } from '../../components/Common.jsx'

const EMPTY = { name: '', category_id: '', description: '', price: '', quantity: '', unit: 'kg', is_organic: false, harvest_date: '' }

// Add / edit product form with image upload. `product` = null means "add new".
export default function ProductFormModal({ product, onClose, onSaved }) {
  const [categories, setCategories] = useState([])
  const [form, setForm] = useState(
    product
      ? { ...EMPTY, ...product, is_organic: !!product.is_organic, harvest_date: product.harvest_date || '' }
      : EMPTY,
  )
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(product?.image || '')
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    api('/categories').then((d) => setCategories(d.categories))
  }, [])

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })

  const pickFile = (e) => {
    const f = e.target.files[0]
    if (!f) return
    if (!f.type.startsWith('image/')) return toast.error('Please choose an image file.')
    if (f.size > 5 * 1024 * 1024) return toast.error('Image must be smaller than 5 MB.')
    setFile(f)
    setPreview(URL.createObjectURL(f))
  }

  const validate = () => {
    const e = {}
    if (form.name.trim().length < 2) e.name = 'Enter the product name.'
    if (!form.category_id) e.category_id = 'Choose a category.'
    if (!(Number(form.price) > 0)) e.price = 'Price must be greater than 0.'
    if (form.quantity === '' || Number(form.quantity) < 0 || !Number.isInteger(Number(form.quantity))) e.quantity = 'Enter a whole number (0 or more).'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const submit = async (e) => {
    e.preventDefault()
    if (!validate()) return
    setBusy(true)
    const fd = new FormData()
    ;['name', 'category_id', 'description', 'price', 'quantity', 'unit', 'harvest_date'].forEach((k) => fd.append(k, form[k] ?? ''))
    fd.append('is_organic', form.is_organic ? '1' : '0')
    if (file) fd.append('image', file)
    try {
      const d = await api(product ? `/products/${product.id}` : '/products', { method: product ? 'PUT' : 'POST', form: fd })
      toast.success(d.message)
      onSaved()
    } catch (err) {
      toast.error(err.message)
      setBusy(false)
    }
  }

  const err = (k) => errors[k] && <div className="invalid-feedback d-block">{errors[k]}</div>

  return (
    <Modal
      title={product ? 'Edit Product' : 'Add New Product'}
      onClose={onClose}
      footer={<>
        <button className="btn btn-light-kc" onClick={onClose}>Cancel</button>
        <button className="btn btn-kc" onClick={submit} disabled={busy}>{busy ? 'Saving...' : product ? 'Save changes' : 'Add product'}</button>
      </>}
    >
      <form onSubmit={submit} className="row g-3" noValidate>
        <div className="col-md-5">
          <label className="form-label">Product image</label>
          <label className="d-block position-relative" style={{ cursor: 'pointer' }}>
            {preview ? <img src={imageUrl(preview)} alt="" className="img-preview" /> : (
              <div className="img-preview d-flex flex-column align-items-center justify-content-center text-muted-kc">
                <ImagePlus size={36} /><small className="mt-2">Click to upload</small>
              </div>
            )}
            <input type="file" accept="image/*" hidden onChange={pickFile} />
          </label>
          <small className="text-muted-kc">JPG, PNG or WEBP · max 5 MB</small>
        </div>
        <div className="col-md-7">
          <div className="mb-3">
            <label className="form-label">Product name *</label>
            <input className={`form-control ${errors.name ? 'is-invalid' : ''}`} value={form.name} onChange={set('name')} placeholder="e.g. Fresh Red Tomatoes" />
            {err('name')}
          </div>
          <div className="mb-3">
            <label className="form-label">Category *</label>
            <select className={`form-select ${errors.category_id ? 'is-invalid' : ''}`} value={form.category_id} onChange={set('category_id')}>
              <option value="">Select category</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}
            </select>
            {err('category_id')}
          </div>
          <div className="row g-2">
            <div className="col-6">
              <label className="form-label">Price (₹) *</label>
              <input type="number" min="1" step="0.5" className={`form-control ${errors.price ? 'is-invalid' : ''}`} value={form.price} onChange={set('price')} />
              {err('price')}
            </div>
            <div className="col-6">
              <label className="form-label">Unit</label>
              <select className="form-select" value={form.unit} onChange={set('unit')}>
                {[...new Set([form.unit, ...UNITS])].map((u) => <option key={u}>{u}</option>)}
              </select>
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <label className="form-label">Available quantity *</label>
          <input type="number" min="0" className={`form-control ${errors.quantity ? 'is-invalid' : ''}`} value={form.quantity} onChange={set('quantity')} />
          {err('quantity')}
        </div>
        <div className="col-md-4">
          <label className="form-label">Harvest date</label>
          <input type="date" className="form-control" value={form.harvest_date} onChange={set('harvest_date')} />
        </div>
        <div className="col-md-4 d-flex align-items-end">
          <div className="form-check form-switch mb-2">
            <input className="form-check-input" type="checkbox" id="organic" checked={form.is_organic} onChange={set('is_organic')} />
            <label className="form-check-label" htmlFor="organic">Organic product</label>
          </div>
        </div>
        <div className="col-12">
          <label className="form-label">Description</label>
          <textarea rows="3" className="form-control" value={form.description} onChange={set('description')} placeholder="Variety, freshness, how it was grown..." />
        </div>
      </form>
    </Modal>
  )
}
