import { Link } from 'react-router-dom'
import { EmptyState } from '../components/Common.jsx'

export default function NotFound() {
  return (
    <div className="container py-5">
      <EmptyState emoji="🌾" title="Page not found" text="The page you are looking for does not exist.">
        <Link to="/" className="btn btn-kc">Go home</Link>
      </EmptyState>
    </div>
  )
}
