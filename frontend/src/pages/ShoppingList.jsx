import { useEffect, useState } from 'react'
import api from '../api/axios'
import Layout from '../components/Layout'
import '../styles/shoppinglist.css'

export default function ShoppingList() {

  const [items, setItems] = useState([])
  const [newItem, setNewItem] = useState('')
  const [loading, setLoading] = useState(true)

  const fetchItems = () =>
    api.get('/shopping/')
      .then((res) => setItems(res.data))

  useEffect(() => {
    fetchItems()
      .finally(() => setLoading(false))
  }, [])

  const handleAdd = async (e) => {

    e.preventDefault()

    if (!newItem.trim()) return

    await api.post('/shopping/', {
      item_name: newItem.trim()
    })

    setNewItem('')
    fetchItems()
  }

  const togglePurchased = async (item) => {

    await api.patch(
      `/shopping/${item.id}/`,
      {
        is_purchased:
          !item.is_purchased
      }
    )

    fetchItems()
  }

  const handleDelete = async (id) => {

    await api.delete(
      `/shopping/${id}/`
    )

    fetchItems()
  }

  const active =
    items.filter(
      (i) => !i.is_purchased
    )

  const purchased =
    items.filter(
      (i) => i.is_purchased
    )

  return (

    <Layout>

      <div className="shopping-container">

        {/* Title */}
        <h2 className="shopping-title">
          Shopping List 🛒
        </h2>

        {/* Add Form */}
        <form
          onSubmit={handleAdd}
          className="shopping-form"
        >

          <input
            value={newItem}

            onChange={(e) =>
              setNewItem(e.target.value)
            }

            placeholder="Add item manually..."

            className="shopping-input"
          />

          <button
            type="submit"
            className="shopping-btn"
          >
            Add
          </button>

        </form>

        {/* Loading */}
        {loading ? (

          <p className="loading-text">
            Loading shopping list...
          </p>

        ) : (

          <>
            {/* Active Items */}
            <section className="shopping-section">

              <h3 className="section-title">
                To Buy ({active.length})
              </h3>

              {active.length === 0 ? (

                <p className="empty-text">
                  All done! Add items from recipes or manually.
                </p>

              ) : (

                <div>

                  {active.map((item) => (

                    <div
                      key={item.id}
                      className="shopping-card"
                    >

                      <input
                        type="checkbox"
                        className="shopping-checkbox"
                        onChange={() =>
                          togglePurchased(item)
                        }
                      />

                      <span className="shopping-item-name">
                        {item.item_name}
                      </span>

                      <button
                        onClick={() =>
                          handleDelete(item.id)
                        }

                        className="delete-btn"
                      >
                        Delete
                      </button>

                    </div>
                  ))}

                </div>
              )}
            </section>

            {/* Purchased */}
            {purchased.length > 0 && (

              <section className="shopping-section">

                <h3 className="section-title">
                  Purchased
                </h3>

                <div>

                  {purchased.map((item) => (

                    <div
                      key={item.id}
                      className="shopping-card purchased"
                    >

                      <input
                        type="checkbox"
                        checked
                        className="shopping-checkbox"

                        onChange={() =>
                          togglePurchased(item)
                        }
                      />

                      <span className="shopping-item-name">
                        {item.item_name}
                      </span>

                      <button
                        onClick={() =>
                          handleDelete(item.id)
                        }

                        className="delete-btn"
                      >
                        Delete
                      </button>

                    </div>
                  ))}

                </div>
              </section>
            )}
          </>
        )}

      </div>

    </Layout>
  )
}
