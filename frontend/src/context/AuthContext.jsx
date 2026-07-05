import { createContext, useContext, useState, useEffect } from 'react'
import api from '../api/axios'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {

  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  // =========================
  // CHECK LOGIN ON REFRESH
  // =========================
  useEffect(() => {

    const token = localStorage.getItem('access_token')

    if (token) {

      // Set token in axios headers
      api.defaults.headers.common[
        'Authorization'
      ] = `Bearer ${token}`

      api.get('/profile/')
        .then((res) => {
          setUser(res.data)
        })
        .catch(() => {

          localStorage.removeItem('access_token')
          localStorage.removeItem('refresh_token')

          delete api.defaults.headers.common[
            'Authorization'
          ]
        })
        .finally(() => {
          setLoading(false)
        })

    } else {
      setLoading(false)
    }

  }, [])

  // =========================
  // LOGIN
  // =========================
  const login = async (username, password) => {

    const { data } = await api.post(
      '/login/',
      {
        username,
        password
      }
    )

    // Save tokens
    localStorage.setItem(
      'access_token',
      data.access
    )

    localStorage.setItem(
      'refresh_token',
      data.refresh
    )

    // Set token immediately
    api.defaults.headers.common[
      'Authorization'
    ] = `Bearer ${data.access}`

    // Fetch profile
    const profile = await api.get('/profile/')

    setUser(profile.data)

    return profile.data
  }

  // =========================
  // REGISTER
  // =========================
  const register = async (formData) => {

    // Register user
    await api.post('/register/', formData)

    // Auto login after register
    return await login(
      formData.username,
      formData.password
    )
  }

  // =========================
  // LOGOUT
  // =========================
  const logout = async () => {

    const refresh =
      localStorage.getItem('refresh_token')

    try {

      await api.post('/logout/', {
        refresh
      })

    } catch (err) {
      console.log(err)
    }

    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')

    delete api.defaults.headers.common[
      'Authorization'
    ]

    setUser(null)
  }

  // =========================
  // UPDATE PROFILE
  // =========================
  const updateProfile = async (data) => {

    const res = await api.patch(
      '/profile/',
      data
    )

    setUser(res.data)

    return res.data
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        updateProfile,
        setUser
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
