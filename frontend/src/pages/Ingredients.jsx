import { useEffect, useState, useRef } from 'react'
import { useSearchParams } from 'react-router-dom'
import api from '../api/axios'
import Layout from '../components/Layout'
import ExpiryBadge from '../components/ExpiryBadge'

const UNITS = ['kg', 'grams', 'liters', 'pieces']

const emptyForm = { name: '', quantity: '', unit: 'pieces', expiry_date: '' }

export default function Ingredients() {
  const [items, setItems] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [filterExpiring, setFilterExpiring] = useState(false)
  const [loading, setLoading] = useState(true)
  const [searchParams] = useSearchParams()
  const voiceRef = useRef(null)

  const fetchItems = () => {
    const params = filterExpiring ? { expiring_soon: 'true' } : {}
    return api.get('/ingredients/', { params }).then((res) => setItems(res.data))
  }

  useEffect(() => {
    if (searchParams.get('filter') === 'expiring') setFilterExpiring(true)
  }, [searchParams])

  useEffect(() => {
    setLoading(true)
    fetchItems().finally(() => setLoading(false))
  }, [filterExpiring])

  const handleSubmit = async (e) => {
    e.preventDefault()
    const payload = { ...form, quantity: parseFloat(form.quantity) }
    if (editingId) {
      await api.put(`/ingredients/${editingId}/`, payload)
    } else {
      await api.post('/ingredients/', payload)
    }
    setForm(emptyForm)
    setEditingId(null)
    fetchItems()
  }

  const handleEdit = (item) => {
    setEditingId(item.id)
    setForm({
      name: item.name,
      quantity: item.quantity,
      unit: item.unit,
      expiry_date: item.expiry_date,
    })
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this ingredient?')) return
    await api.delete(`/ingredients/${id}/`)
    fetchItems()
  }

  const startVoiceInput = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognition) {
      alert('Voice input is not supported in this browser. Try Chrome.')
      return
    }
    const recognition = new SpeechRecognition()
    recognition.lang = 'en-US'
    recognition.onresult = (event) => {
      const text = event.results[0][0].transcript
      setForm((f) => ({ ...f, name: text }))
    }
    recognition.start()
    voiceRef.current = recognition
  }

  const rowClass = (status) => {
    if (status === 'critical') return 'border-l-4 border-red-500 bg-red-50/50 dark:bg-red-900/10'
    if (status === 'warning') return 'border-l-4 border-yellow-500 bg-yellow-50/50 dark:bg-yellow-900/10'
    return ''
  }

  return (
    <Layout>
      <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
        <h2 className="text-2xl font-bold">Ingredient Inventory</h2>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={filterExpiring}
            onChange={(e) => setFilterExpiring(e.target.checked)}
            className="rounded"
          />
          Show expiring soon (7 days)
        </label>
      </div>

      <form onSubmit={handleSubmit} className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow mb-6 grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="flex gap-2 sm:col-span-2">
          <input
            placeholder="Ingredient name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="flex-1 px-3 py-2 rounded-lg border dark:border-gray-600 bg-gray-50 dark:bg-gray-700"
            required
          />
          <button type="button" onClick={startVoiceInput} title="Voice input" className="px-3 py-2 bg-gray-200 dark:bg-gray-600 rounded-lg">
            🎤
          </button>
        </div>
        <input
          type="number"
          step="0.01"
          placeholder="Quantity"
          value={form.quantity}
          onChange={(e) => setForm({ ...form, quantity: e.target.value })}
          className="px-3 py-2 rounded-lg border dark:border-gray-600 bg-gray-50 dark:bg-gray-700"
          required
        />
        <select
          value={form.unit}
          onChange={(e) => setForm({ ...form, unit: e.target.value })}
          className="px-3 py-2 rounded-lg border dark:border-gray-600 bg-gray-50 dark:bg-gray-700"
        >
          {UNITS.map((u) => <option key={u} value={u}>{u}</option>)}
        </select>
        <input
          type="date"
          value={form.expiry_date}
          onChange={(e) => setForm({ ...form, expiry_date: e.target.value })}
          className="px-3 py-2 rounded-lg border dark:border-gray-600 bg-gray-50 dark:bg-gray-700"
          required
        />
        <div className="flex gap-2 sm:col-span-2 lg:col-span-5">
          <button type="submit" className="px-4 py-2 bg-brand-500 text-white rounded-lg hover:bg-brand-600">
            {editingId ? 'Update' : 'Add'} Ingredient
          </button>
          {editingId && (
            <button type="button" onClick={() => { setEditingId(null); setForm(emptyForm) }} className="px-4 py-2 bg-gray-200 dark:bg-gray-600 rounded-lg">
              Cancel
            </button>
          )}
        </div>
      </form>

      {loading ? (
        <p>Loading...</p>
      ) : items.length === 0 ? (
        <p className="text-gray-500">No ingredients yet. Add some above!</p>
      ) : (
        <div className="space-y-2">
          {items.map((item) => (
            <div key={item.id} className={`flex flex-wrap justify-between items-center gap-2 bg-white dark:bg-gray-800 rounded-lg p-4 shadow ${rowClass(item.expiry_status)}`}>
              <div>
                <span className="font-medium">{item.name}</span>
                <span className="text-gray-500 ml-2">{item.quantity} {item.unit}</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm">{item.expiry_date}</span>
                <ExpiryBadge status={item.expiry_status} />
                <button onClick={() => handleEdit(item)} className="text-sm text-brand-600">Edit</button>
                <button onClick={() => handleDelete(item.id)} className="text-sm text-red-600">Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </Layout>
  )
}
