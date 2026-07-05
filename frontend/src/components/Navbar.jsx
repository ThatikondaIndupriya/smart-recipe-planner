import { useContext, useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { AuthContext } from '../context/AuthContext'

import '../styles/navbar.css'

const links = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/ingredients', label: 'Ingredients' },
  { to: '/recipes', label: 'Recipes' },
  { to: '/shopping-list', label: 'Shopping List' },
  { to: '/profile', label: 'Profile' },
  { to: '/favorites', label: 'Favorites' },
]

function Navbar() {
  const { user, logoutUser } = useContext(AuthContext)
  const location = useLocation()

  return (
    <nav className="navbar navbar-light bg-white shadow-sm">
      <div className="container d-flex flex-wrap align-items-center justify-content-between py-3">
        <Link className="navbar-brand fw-bold mb-2 mb-md-0" to={user ? '/dashboard' : '/'}>
          Smart Recipe Planner
        </Link>

        {user && (
          <div className="d-flex flex-wrap align-items-center gap-2 mb-2 mb-md-0">
            {links.map((link) => (
              <Link key={link.to} className={`nav-link px-2 ${location.pathname === link.to ? 'active fw-semibold' : 'text-secondary'}`} to={link.to}>
                {link.label}
              </Link>
            ))}
          </div>
        )}

        <div className="d-flex align-items-center gap-2">
          {user ? (
            <button className="btn btn-primary btn-sm" onClick={logoutUser}>Logout</button>
          ) : (
            <>
              <Link className="btn btn-outline-primary btn-sm" to="/login">Login</Link>
              <Link className="btn btn-primary btn-sm" to="/register">Register</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}

export default Navbar
