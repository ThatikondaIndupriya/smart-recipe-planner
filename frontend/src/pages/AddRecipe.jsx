import { useState } from 'react'
import api from '../api/axios'
import Layout from '../components/Layout'

export default function AddRecipe() {
  const [form, setForm] = useState({
    title: '',
    ingredients: '',
    steps: '',
    image_url: '',
    meal_type: 'breakfast'
  })

  const handleSubmit = async (e) => {
    e.preventDefault()

    await api.post('/recipes/', {
      ...form,
      ingredients: form.ingredients.split(',').map(i => i.trim())
    })

    alert('Recipe Added!')
  }

  return (
    <Layout>
      <div className="recipe-form-container">
        <h2>Add Recipe</h2>

        <form onSubmit={handleSubmit}>
          <input
            placeholder="Recipe Title"
            value={form.title}
            onChange={(e) =>
              setForm({...form, title: e.target.value})
            }
          />

          <input
            placeholder="Ingredients (comma separated)"
            value={form.ingredients}
            onChange={(e) =>
              setForm({...form, ingredients: e.target.value})
            }
          />

          <textarea
            placeholder="Cooking Steps"
            value={form.steps}
            onChange={(e) =>
              setForm({...form, steps: e.target.value})
            }
          />

          <input
            placeholder="Image URL"
            value={form.image_url}
            onChange={(e) =>
              setForm({...form, image_url: e.target.value})
            }
          />

          <select
            value={form.meal_type}
            onChange={(e) =>
              setForm({...form, meal_type: e.target.value})
            }
          >
            <option value="breakfast">Breakfast</option>
            <option value="lunch">Lunch</option>
            <option value="dinner">Dinner</option>
          </select>

          <button type="submit">
            Add Recipe
          </button>
        </form>
      </div>
    </Layout>
  )
}