import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { useNavigate } from 'react-router-dom'
import { api } from '../api/client.js'
import { useAuth } from './AuthContext.jsx'

const CartContext = createContext(null)
const EMPTY = { items: [], count: 0, subtotal: 0, delivery_fee: 0, total: 0 }

export function CartProvider({ children }) {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [cart, setCart] = useState(EMPTY)
  const [loading, setLoading] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const isCustomer = user?.role === 'customer'

  const refresh = useCallback(async () => {
    if (!isCustomer) {
      setCart(EMPTY)
      setLoaded(false)
      return
    }
    setLoading(true)
    try {
      setCart(await api('/cart'))
    } catch (e) {
      toast.error(e.message)
    } finally {
      setLoading(false)
      setLoaded(true)
    }
  }, [isCustomer])

  useEffect(() => {
    refresh()
  }, [refresh])

  const addToCart = async (product, quantity = 1) => {
    if (!user) {
      toast('Please log in as a customer to shop.', { icon: '🔒' })
      navigate('/login', { state: { from: `/product/${product.id}` } })
      return
    }
    if (!isCustomer) {
      toast.error('Only customer accounts can buy products.')
      return
    }
    try {
      const d = await api('/cart', { method: 'POST', body: { product_id: product.id, quantity } })
      setCart(d.cart)
      toast.success(d.message)
    } catch (e) {
      toast.error(e.message)
    }
  }

  const updateQuantity = async (productId, quantity) => {
    try {
      const d = await api(`/cart/${productId}`, { method: 'PUT', body: { quantity } })
      setCart(d.cart)
    } catch (e) {
      toast.error(e.message)
    }
  }

  const removeItem = async (productId) => {
    try {
      const d = await api(`/cart/${productId}`, { method: 'DELETE' })
      setCart(d.cart)
      toast.success(d.message)
    } catch (e) {
      toast.error(e.message)
    }
  }

  return (
    <CartContext.Provider value={{ cart, loading, loaded, refresh, addToCart, updateQuantity, removeItem, setCart }}>
      {children}
    </CartContext.Provider>
  )
}

export const useCart = () => useContext(CartContext)
