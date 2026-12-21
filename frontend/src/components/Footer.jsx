import { Link } from 'react-router-dom'
import { Facebook, Instagram, Mail, MapPin, Phone, Twitter, Youtube } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="kc-footer pt-5 pb-3 mt-auto">
      <div className="container">
        <div className="row g-4">
          <div className="col-lg-4">
            <h5 className="d-flex align-items-center gap-2">
              <img src="/logo.svg" alt="" width="34" height="34" /> KRISHICONNECT
            </h5>
            <p className="small mt-3">
              Connecting Farmers, Empowering Rural India. A direct farm-to-home marketplace that helps farmers of
              West Bengal sell fresh produce online and earn a fair price.
            </p>
            <div className="social mt-3">
              <a href="#" aria-label="Facebook"><Facebook size={16} /></a>
              <a href="#" aria-label="Instagram"><Instagram size={16} /></a>
              <a href="#" aria-label="Twitter"><Twitter size={16} /></a>
              <a href="#" aria-label="YouTube"><Youtube size={16} /></a>
            </div>
          </div>
          <div className="col-6 col-lg-2">
            <h6>Marketplace</h6>
            <ul className="list-unstyled small d-grid gap-2 mt-3">
              <li><Link to="/shop">All Products</Link></li>
              <li><Link to="/shop?category=vegetables">Vegetables</Link></li>
              <li><Link to="/shop?category=fruits">Fruits</Link></li>
              <li><Link to="/shop?category=organic">Organic</Link></li>
            </ul>
          </div>
          <div className="col-6 col-lg-2">
            <h6>For Farmers</h6>
            <ul className="list-unstyled small d-grid gap-2 mt-3">
              <li><Link to="/register?role=farmer">Start Selling</Link></li>
              <li><Link to="/login">Farmer Login</Link></li>
              <li><Link to="/farmer">Dashboard</Link></li>
            </ul>
          </div>
          <div className="col-lg-4">
            <h6>Contact Us</h6>
            <ul className="list-unstyled small d-grid gap-2 mt-3">
              <li><MapPin size={15} className="me-2" />Sector V, Salt Lake, Kolkata, West Bengal 700091</li>
              <li><Phone size={15} className="me-2" />+91 98300 12345</li>
              <li><Mail size={15} className="me-2" />support@krishiconnect.in</li>
            </ul>
          </div>
        </div>
        <hr className="border-secondary mt-4" />
        <div className="d-flex flex-column flex-md-row justify-content-between small">
          <span>© {new Date().getFullYear()} KrishiConnect · BCA Final Year Project</span>
          <span>Made with 💚 for the farmers of Bengal</span>
        </div>
      </div>
    </footer>
  )
}
