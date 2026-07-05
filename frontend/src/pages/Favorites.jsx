import { useEffect, useState } from 'react'
import api from '../api/axios'
import Layout from '../components/Layout'
import RecipeCard from '../components/RecipeCard'

export default function Favorites() {

  const [favorites, setFavorites] = useState([])

  const loadFavorites = async () => {

    try {

      const { data } = await api.get('/favorites/')

      setFavorites(data)

    } catch (err) {

      console.log(err)

    }
  }

  useEffect(() => {
    loadFavorites()
  }, [])

  return (
    <Layout>

      <h2 className="text-2xl font-bold mb-6">
        My Favorites ❤️
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

        {favorites.map((f) => (

          <RecipeCard
            key={f.id}
            recipe={f.recipe}
          />

        ))}

      </div>

    </Layout>
  )
}