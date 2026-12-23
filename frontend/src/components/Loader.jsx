export default function Loader({ text = 'Loading...' }) {
  return (
    <div className="kc-loader d-flex flex-column align-items-center justify-content-center py-5 text-muted-kc" role="status">
      <span className="leaf mb-2" aria-hidden>🌿</span>
      <small>{text}</small>
    </div>
  )
}
