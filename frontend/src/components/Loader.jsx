export default function Loader({ text = 'Loading...' }) {
  return (
    <div className="d-flex flex-column align-items-center justify-content-center py-5 text-muted-kc">
      <div className="spinner-border spinner-kc mb-2" role="status" />
      <small>{text}</small>
    </div>
  )
}
