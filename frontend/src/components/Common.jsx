// Small shared UI pieces used across pages and dashboards.
import { Minus, Plus } from 'lucide-react'

export function StatusBadge({ status }) {
  return <span className={`status status-${status}`}>{status}</span>
}

export function StatCard({ icon: Icon, label, value, color = '#1f6b3a', bg = '#e8f5e9' }) {
  return (
    <div className="kc-card stat-card">
      <div className="stat-icon" style={{ background: bg, color }}>
        <Icon size={24} />
      </div>
      <div>
        <h3>{value}</h3>
        <p>{label}</p>
      </div>
    </div>
  )
}

export function EmptyState({ emoji = '🧺', title, text, children }) {
  return (
    <div className="empty-state">
      <div className="emoji mb-2">{emoji}</div>
      <h5 className="text-dark">{title}</h5>
      {text && <p className="mb-3">{text}</p>}
      {children}
    </div>
  )
}

export function QuantityStepper({ value, min = 1, max = 999, onChange, disabled }) {
  return (
    <div className="qty">
      <button type="button" disabled={disabled || value <= min} onClick={() => onChange(value - 1)} aria-label="Decrease">
        <Minus size={14} />
      </button>
      <span>{value}</span>
      <button type="button" disabled={disabled || value >= max} onClick={() => onChange(value + 1)} aria-label="Increase">
        <Plus size={14} />
      </button>
    </div>
  )
}

export function Modal({ title, onClose, children, footer, size }) {
  return (
    <div className="kc-modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="kc-modal" style={size ? { maxWidth: size } : undefined}>
        <div className="d-flex justify-content-between align-items-center px-4 pt-4 pb-2">
          <h5 className="m-0">{title}</h5>
          <button className="btn-close" onClick={onClose} aria-label="Close" />
        </div>
        <div className="px-4 py-3">{children}</div>
        {footer && <div className="px-4 pb-4 d-flex justify-content-end gap-2">{footer}</div>}
      </div>
    </div>
  )
}

export function PageHeader({ title, subtitle }) {
  return (
    <section className="page-header">
      <div className="container">
        <h1 className="h2 mb-1">{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
    </section>
  )
}
