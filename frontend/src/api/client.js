// Small fetch wrapper used by every page to talk to the Flask API.
const TOKEN_KEY = 'kc_token'

export const getToken = () => localStorage.getItem(TOKEN_KEY)
export const setToken = (token) =>
  token ? localStorage.setItem(TOKEN_KEY, token) : localStorage.removeItem(TOKEN_KEY)

export async function api(path, { method = 'GET', body, form } = {}) {
  const headers = {}
  const token = getToken()
  if (token) headers.Authorization = `Bearer ${token}`
  let payload
  if (form) {
    payload = form // FormData - browser sets the multipart header
  } else if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
    payload = JSON.stringify(body)
  }

  let res
  try {
    res = await fetch(`/api${path}`, { method, headers, body: payload })
  } catch {
    throw new Error('Cannot reach the server. Is the backend running on port 5001?')
  }
  let data = {}
  try {
    data = await res.json()
  } catch {
    /* empty response */
  }
  if (!res.ok) {
    const err = new Error(data.error || `Request failed (${res.status})`)
    err.status = res.status
    err.fields = data.fields
    throw err
  }
  return data
}

export const imageUrl = (path) => path || '/placeholder.svg'

export const inr = (n) =>
  '₹' + Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })

export const formatDate = (value, withTime = false) => {
  if (!value) return '-'
  const d = new Date(value.replace(' ', 'T'))
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    ...(withTime ? { hour: '2-digit', minute: '2-digit' } : {}),
  })
}

export const ORDER_STATUSES = ['Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled']
export const UNITS = ['kg', 'gram', 'litre', 'dozen', 'piece', 'bunch', 'quintal', 'pack (250 g)', 'jar (500 g)', 'pot (500 g)']
