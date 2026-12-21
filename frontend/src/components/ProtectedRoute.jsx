import { Navigate, useLocation } from 'react-router-dom'
import { dashboardPath, useAuth } from '../context/AuthContext.jsx'
import Loader from './Loader.jsx'

// Only lets users with one of the given roles see the page.
export default function ProtectedRoute({ roles, children }) {
  const { user, loading } = useAuth()
  const location = useLocation()
  if (loading) return <Loader />
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  if (roles && !roles.includes(user.role)) return <Navigate to={dashboardPath(user.role)} replace />
  return children
}
