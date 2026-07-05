import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import '../styles/register.css'

export default function Register() {

  const [form, setForm] = useState({
    username: '',
    email: '',
    password: '',
    full_name: '',
  })

  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const { register } = useAuth()
  const navigate = useNavigate()
const handleSubmit = async (e) => {
  e.preventDefault()
  setError('')
  setLoading(true)

  try {
    await register({
      username: form.username,
      email: form.email,
      password: form.password,
      full_name: form.full_name
    })

    navigate('/login')
  } catch (err) {
    console.log(err.response?.data)
    setError(
      JSON.stringify(err.response?.data) ||
      'Registration failed'
    )
  } finally {
    setLoading(false)
  }
}


  return (

    <div className="register-page">

      <div className="register-card">

        {/* Title */}
        <h1 className="register-title">
          Create Account
        </h1>

        <p className="register-subtitle">
          Join Smart Recipe Planner 🍲
        </p>

        {/* Error */}
        {error && (
          <div className="register-error">
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit}>

          {[
            'username',
            'email',
            'password',
            'full_name',
          ].map((field) => (

            <input
              key={field}

              type={
                field === 'password'
                  ? 'password'
                  : field === 'email'
                  ? 'email'
                  : 'text'
              }

              placeholder={
                field
                  .replace('_', ' ')
                  .replace(
                    /\b\w/g,
                    (c) => c.toUpperCase()
                  )
              }

              value={form[field]}

              onChange={(e) =>
                setForm({
                  ...form,
                  [field]: e.target.value,
                })
              }

              className="register-input"

              required={field !== 'full_name'}
            />
          ))}


          {/* Button */}
          <button
            type="submit"
            disabled={loading}
            className="register-btn"
          >
            {loading
              ? 'Creating...'
              : 'Register'}
          </button>

        </form>

        {/* Footer */}
        <p className="register-footer">

          Have an account?{' '}

          <Link to="/login">
            Sign in
          </Link>

        </p>

      </div>
    </div>
  )
}
