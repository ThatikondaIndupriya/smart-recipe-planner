import { useEffect, useState } from 'react'
import api from '../api/axios'
import Layout from '../components/Layout'
import RecipeCard from '../components/RecipeCard'
import '../styles/recipes.css'

export default function Recipes() {

  const [recipes, setRecipes] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [foodType, setFoodType] = useState('')

  // =========================
  // LOAD RECIPES
  // =========================
  const load = async () => {
    setLoading(true)

    try {
      const params = {}

      if (search.trim()) {
        params.search = search.trim()
      }

      // FIX: normalize food type before sending
      if (foodType) {
        params.food_type = foodType.toLowerCase()
      }

      console.log("Sending Params:", params)

      const res = await api.get('/recipes/', { params })

      console.log("Recipes API Response:", res.data)

      setRecipes(Array.isArray(res.data) ? res.data : [])

    } catch (err) {
      console.log("Recipe Load Error:", err)
      setRecipes([])
    } finally {
      setLoading(false)
    }
  }

  // =========================
  // AUTO RELOAD ON CHANGE
  // =========================
  useEffect(() => {

    const timer = setTimeout(() => {
      load()
    }, 300)

    return () => clearTimeout(timer)

  }, [search, foodType])

  return (

    <Layout>

      <div className="recipes-container">

        <h2 className="recipes-title">
          Smart Recipes 🍲
        </h2>

        {/* Search + Filter */}
        <div className="flex flex-wrap gap-3 mb-6">

          {/* SEARCH */}
          <input
            type="search"
            placeholder="🔍 Search recipes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="recipe-search"
          />

          {/* FILTER FIXED */}
          <select
            value={foodType}
            onChange={(e) => setFoodType(e.target.value)}
            className="border p-2 rounded-lg dark:bg-gray-800"
          >
            <option value="">All</option>
            <option value="veg">Veg</option>
            <option value="non-veg">Non-Veg</option>
          </select>

        </div>

        {/* LOADING */}
        {loading ? (

          <div className="flex justify-center py-12">
            <div className="loading-spinner" />
          </div>

        ) : (

          <div className="recipe-grid">

            {recipes.length > 0 ? (

              recipes.map((recipe) => (
                <div key={recipe.id} className="recipe-card">
                  <RecipeCard recipe={recipe} />
                </div>
              ))

            ) : (

              <p className="empty-message">
                No recipes found.
              </p>

            )}

          </div>

        )}

      </div>

    </Layout>
  )
}