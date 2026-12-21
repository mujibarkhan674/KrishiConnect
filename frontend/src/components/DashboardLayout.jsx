import { useAuth } from '../context/AuthContext.jsx'

// Sidebar + content layout shared by the customer, farmer and admin dashboards.
export default function DashboardLayout({ tabs, active, onChange, subtitle, children }) {
  const { user } = useAuth()
  const initials = user?.name?.split(' ').map((p) => p[0]).slice(0, 2).join('')

  return (
    <div className="dash">
      <div className="container-fluid">
        <div className="row">
          <aside className="col-lg-3 col-xl-2 dash-sidebar d-none d-lg-block">
            <div className="profile">
              <div className="dash-avatar mb-2">{initials}</div>
              <h6 className="mb-0">{user?.name}</h6>
              <small className="text-muted-kc">{subtitle}</small>
            </div>
            {tabs.map((t) => (
              <button key={t.key} className={`dash-link ${active === t.key ? 'active' : ''}`} onClick={() => onChange(t.key)}>
                <t.icon size={18} /> {t.label}
              </button>
            ))}
          </aside>
          <div className="col-12 d-lg-none dash-tabs-mobile">
            {tabs.map((t) => (
              <button key={t.key} className={`dash-link ${active === t.key ? 'active' : ''}`} onClick={() => onChange(t.key)}>
                <t.icon size={16} /> {t.label}
              </button>
            ))}
          </div>
          <section className="col-lg-9 col-xl-10 dash-content">{children}</section>
        </div>
      </div>
    </div>
  )
}
