import { Link } from 'react-router-dom'
import '../styles/notfound.css'

function NotFound() {
  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-8 col-lg-6">
          <div className="card shadow-sm text-center">
            <div className="card-body">
              <h1 className="display-1 fw-bold">404</h1>
              <p className="lead text-muted">Page not found. Return to the dashboard to continue planning meals.</p>
              <Link to="/dashboard" className="btn btn-primary mt-3">Go back home</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default NotFound
