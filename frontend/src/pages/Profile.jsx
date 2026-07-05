import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import Layout from '../components/Layout'
import '../styles/profile.css'

const DIETARY = [
  { value: 'none', label: 'No Preference' },
  { value: 'vegetarian', label: 'Vegetarian' },
  { value: 'vegan', label: 'Vegan' },
  { value: 'gluten_free', label: 'Gluten Free' },
  { value: 'keto', label: 'Keto' },
  { value: 'halal', label: 'Halal' },
]

export default function Profile() {
  const { user, updateProfile } = useAuth()

  const [form, setForm] = useState({
    full_name: user?.full_name || '',
    email: user?.email || '',
    dietary_preference:
      user?.dietary_preference || 'none',
  })

  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()

    setLoading(true)
    setMessage('')

    try {
      await updateProfile(form)

      setMessage(
        'Profile updated successfully!'
      )
    } catch {
      setMessage(
        'Failed to update profile.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <Layout>
      <div className="profile-container">

        <div className="profile-card">

          <h2 className="profile-title">
            My Profile 🍲
          </h2>

          <p className="profile-username">
            Username:
            <strong>
              {' '}
              {user?.username}
            </strong>
          </p>

          {message && (
            <div
              className={
                message.includes('success')
                  ? 'success-message'
                  : 'error-message'
              }
            >
              {message}
            </div>
          )}

          <form onSubmit={handleSubmit}>

            {/* Full Name */}
            <div className="profile-form-group">
              <label>
                Full Name
              </label>

              <input
                type="text"
                value={form.full_name}
                onChange={(e) =>
                  setForm({
                    ...form,
                    full_name:
                      e.target.value,
                  })
                }
                placeholder="Enter your full name"
              />
            </div>

            {/* Email */}
            <div className="profile-form-group">
              <label>Email</label>

              <input
                type="email"
                value={form.email}
                onChange={(e) =>
                  setForm({
                    ...form,
                    email:
                      e.target.value,
                  })
                }
                placeholder="Enter your email"
              />
            </div>

            {/* Dietary Preference */}
            <div className="profile-form-group">
              <label>
                Dietary Preference
              </label>

              <select
                value={
                  form.dietary_preference
                }
                onChange={(e) =>
                  setForm({
                    ...form,
                    dietary_preference:
                      e.target.value,
                  })
                }
              >
                {DIETARY.map((d) => (
                  <option
                    key={d.value}
                    value={d.value}
                  >
                    {d.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Button */}
            <button
              type="submit"
              disabled={loading}
              className="profile-btn"
            >
              {loading
                ? 'Saving...'
                : 'Save Profile'}
            </button>

          </form>
        </div>
      </div>
    </Layout>
  )
}
