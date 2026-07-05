import { useEffect, useState } from 'react'
import api from '../api/axios'

import { FaHeart, FaRegHeart, FaStar } from 'react-icons/fa'

import alooParathaImg from '../assets/recipes/Aloo Paratha.jpg'
import chickenBiryaniImg from '../assets/recipes/Chicken Biryani.jpg'
import chickenCurryImg from '../assets/recipes/Chicken Curry.jpg'
import curdRiceImg from '../assets/recipes/Curd Rice.jpg'
import dosaImg from '../assets/recipes/Dosa.jpg'
import fishFryImg from '../assets/recipes/fish_fry.jpg'
import friedRiceImg from '../assets/recipes/Fried Rice.jpg'
import fruitSaladImg from '../assets/recipes/Fruit Salad.jpg'
import idliImg from '../assets/recipes/Idli.jpg'
import omeletteImg from '../assets/recipes/Omlette.jpg'
import pancakesImg from '../assets/recipes/Pancakes.jpg'
import paneerCurryImg from '../assets/recipes/Paneer Curry.jpg'
import pohaImg from '../assets/recipes/Poha.jpg'
import rajmaRiceImg from '../assets/recipes/Rajma Rice.jpg'
import tomatoRiceImg from '../assets/recipes/Tomato Rice.jpg'
import upmaImg from '../assets/recipes/Upma.jpg'
import vegBiryaniImg from '../assets/recipes/Veg Biryani.jpg'
import vegNoodlesImg from '../assets/recipes/Veg Noodles.jpg'
import vegSandwichImg from '../assets/recipes/Veg Sandwich.jpg'
import cornflakesImg from '../assets/recipes/Cornflakes.jpg'
import dalRiceImg from '../assets/recipes/Dal Rice.jpg'
import sambarRiceImg from '../assets/recipes/Sambar Rice.jpg'
import chapatiCurryImg from '../assets/recipes/Chapati Curry.jpg'
import vegSoupImg from '../assets/recipes/Veg Soup.jpg'
import fishCurryImg from '../assets/recipes/Fish Curry.jpg'

const recipeImages = {
  'Aloo Paratha': alooParathaImg,
  'Chicken Biryani': chickenBiryaniImg,
  'Chicken Curry': chickenCurryImg,
  'Curd Rice': curdRiceImg,
  'Dosa': dosaImg,
  'fish_fry': fishFryImg,
  'Fried Rice': friedRiceImg,
  'Fruit Salad': fruitSaladImg,
  'Idli': idliImg,
  'Omelette': omeletteImg,
  'Pancakes': pancakesImg,
  'Paneer Curry': paneerCurryImg,
  'Poha': pohaImg,
  'Rajma Rice': rajmaRiceImg,
  'Tomato Rice': tomatoRiceImg,
  'Upma': upmaImg,
  'Veg Biryani': vegBiryaniImg,
  'Veg Noodles': vegNoodlesImg,
  'Veg Sandwich': vegSandwichImg,
  'Cornflakes': cornflakesImg,
  'Dal Rice': dalRiceImg,
  'Sambar Rice': sambarRiceImg,
  'Chapati Curry': chapatiCurryImg,
  'Veg Soup': vegSoupImg,
  'Fish Curry': fishCurryImg,
}

export default function RecipeCard({ recipe, showMatch = false, onAddShopping }) {

  const [favorite, setFavorite] = useState(false)
  const [rating, setRating] = useState(0)
  const [avgRating, setAvgRating] = useState(0)

  // ✅ FIX: load when recipe changes
  useEffect(() => {
    if (recipe?.id) {
      loadRating()
    }
  }, [recipe?.id])

  const loadRating = async () => {
    try {
      const { data } = await api.get(`/ratings/view/${recipe.id}/`)
      setAvgRating(data.average_rating || 0)
    } catch (err) {
      console.log(err)
    }
  }

  const handleRating = async (value) => {
    try {
      const { data } = await api.post(
        `/ratings/${recipe.id}/`,
        { rating: value }
      )

      setRating(value)
      setAvgRating(data.average_rating || value)

    } catch (err) {
      console.log(err)
    }
  }

  const handleFavorite = async () => {
    try {
      const { data } = await api.post(`/favorites/${recipe.id}/`)
      setFavorite(data.favorited)
    } catch (err) {
      console.log(err)
    }
  }

  const handleAddMissing = async () => {
    try {
      const { data } = await api.post(
        '/shopping/add-missing/',
        { recipe_id: recipe.id }
      )

      alert(data.detail)
      onAddShopping?.()

    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to add items')
    }
  }

  // safer image lookup
  const imageSrc =
    recipeImages[recipe.title?.trim()] ||
    recipe.image_url ||
    'https://via.placeholder.com/400x300'

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md overflow-hidden hover:shadow-lg transition">

      {/* IMAGE */}
      <img
        src={imageSrc}
        alt={recipe.title}
        className="w-full h-52 object-cover"
      />

      <div className="p-4">

        {/* TITLE */}
        <div className="flex justify-between items-start gap-2">
          <h3 className="font-semibold text-lg">
            {recipe.title}
          </h3>

          {showMatch && recipe.match_percentage != null && (
            <span className="px-2 py-1 bg-green-100 text-green-700 rounded-lg text-sm font-bold">
              {recipe.match_percentage}%
            </span>
          )}
        </div>

        {/* FAVORITE + AVG RATING */}
        <div className="flex items-center justify-between mt-2">

          <button
            onClick={handleFavorite}
            className="text-red-500 text-xl"
          >
            {favorite ? <FaHeart /> : <FaRegHeart />}
          </button>

          <div className="flex items-center gap-1 text-yellow-500">
            <FaStar />
            <span>{avgRating}</span>
          </div>

        </div>

        {/* STAR RATING */}
        <div className="flex gap-2 mt-3">
          {[1, 2, 3, 4, 5].map((star) => (
            <button key={star} onClick={() => handleRating(star)}>
              <FaStar
                className={
                  star <= rating
                    ? 'text-yellow-500'
                    : 'text-gray-300'
                }
              />
            </button>
          ))}
        </div>

        {/* FOOD TYPE */}
        <p className="text-sm mt-1 text-orange-500 font-medium">
          {recipe.food_type === 'veg' ? '🥦 Veg' : '🍗 Non-Veg'}
        </p>

        {/* TIME */}
        <p className="text-sm text-gray-500 mt-1">
          ⏱ {recipe.cooking_time} mins
        </p>

        {/* INGREDIENTS */}
        {recipe.missing_ingredients?.length > 0 && (
          <p className="text-sm text-red-500 mt-2">
            Missing: {recipe.missing_ingredients.join(', ')}
          </p>
        )}

        {recipe.matched_ingredients?.length > 0 && (
          <p className="text-sm text-green-600 mt-1">
            Have: {recipe.matched_ingredients.join(', ')}
          </p>
        )}

        {/* STEPS */}
        <details className="mt-3">
          <summary className="text-sm cursor-pointer text-blue-600">
            View Steps
          </summary>
          <pre className="mt-2 text-sm whitespace-pre-wrap text-gray-600 dark:text-gray-300">
            {recipe.steps}
          </pre>
        </details>

        {/* SHOPPING */}
        {recipe.missing_ingredients?.length > 0 && (
          <button
            onClick={handleAddMissing}
            className="mt-3 w-full py-2 text-sm bg-orange-500 hover:bg-orange-600 text-white rounded-lg"
          >
            Add Missing Ingredients
          </button>
        )}

      </div>
    </div>
  )
}