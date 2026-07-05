import { useEffect, useState } from 'react'
import api from '../api/axios'
import Layout from '../components/Layout'
import ExpiryBadge from '../components/ExpiryBadge'
import { Link } from 'react-router-dom'
import RecipeCard from '../components/RecipeCard'

export default function Dashboard() {

  const [data, setData] = useState(null)
  const [aiSuggestions, setAiSuggestions] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {

    Promise.all([
      api.get('/dashboard/'),
      api.get('/ai-suggestions/')
    ])
      .then(([dash, ai]) => {

        setData(dash.data)
        setAiSuggestions(ai.data)

      })
      .catch((err) => {
        console.log(err)
      })
      .finally(() => {
        setLoading(false)
      })

  }, [])

  if (loading) {

    return (

      <Layout>

        <div className="flex justify-center py-20">

          <div className="animate-spin rounded-full h-12 w-12 border-4 border-orange-500 border-t-transparent" />

        </div>

      </Layout>
    )
  }

  return (

    <Layout>

      <h2 className="text-3xl font-bold mb-8">
        Smart Dashboard 🍳
      </h2>

      {/* STATS */}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">

        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow">

          <p className="text-gray-500 dark:text-gray-400 text-sm">
            Total Ingredients
          </p>

          <p className="text-3xl font-bold text-orange-600">
            {data?.total_ingredients ?? 0}
          </p>

        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow">

          <p className="text-gray-500 dark:text-gray-400 text-sm">
            Expiring Soon
          </p>

          <p className="text-3xl font-bold text-yellow-600">
            {data?.expiring_soon?.length ?? 0}
          </p>

        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow">

          <p className="text-gray-500 dark:text-gray-400 text-sm">
            Planned Meals
          </p>

          <p className="text-3xl font-bold text-purple-600">
            {data?.meal_plan_summary?.length ?? 0}
          </p>

        </div>

      </div>

      {/* AI SUGGESTIONS */}

      {aiSuggestions?.suggestions?.length > 0 && (

        <section className="mb-10">

          <h3 className="text-2xl font-semibold mb-5">
            ✨ AI Suggested Recipes
          </h3>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">

            {aiSuggestions.suggestions.map((recipe) => (

              <RecipeCard
                key={recipe.id}
                recipe={recipe}
                showMatch={true}
              />

            ))}

          </div>

        </section>

      )}

      {/* EXPIRING INGREDIENTS */}

      {data?.expiring_soon?.length > 0 && (

        <section className="mb-10">

          <div className="flex justify-between items-center mb-4">

            <h3 className="text-xl font-semibold">
              ⚠️ Expiring Ingredients
            </h3>

            <Link
              to="/ingredients"
              className="text-sm text-orange-600"
            >
              View Inventory
            </Link>

          </div>

          <div className="grid gap-3">

            {data.expiring_soon.map((ing) => (

              <div
                key={ing.id}
                className="flex justify-between items-center bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm"
              >

                <div>

                  <p className="font-medium">
                    {ing.name}
                  </p>

                  <p className="text-sm text-gray-500">
                    {ing.quantity} {ing.unit}
                  </p>

                </div>

                <div className="flex items-center gap-3">

                  <span className="text-sm text-gray-500">
                    {ing.expiry_date}
                  </span>

                  <ExpiryBadge
                    status={ing.expiry_status}
                  />

                </div>

              </div>

            ))}

          </div>

        </section>

      )}

      {/* RECOMMENDED RECIPES */}

      <section className="mb-10">

        <div className="flex justify-between items-center mb-4">

          <h3 className="text-xl font-semibold">
            🍳 Recommended Recipes
          </h3>

          <Link
            to="/recipes"
            className="text-sm text-orange-600"
          >
            Explore Recipes
          </Link>

        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">

          {data?.recommended_recipes?.map((recipe) => (

            <RecipeCard
              key={recipe.id}
              recipe={recipe}
              showMatch={true}
            />

          ))}

        </div>

      </section>

    </Layout>

  )
}
