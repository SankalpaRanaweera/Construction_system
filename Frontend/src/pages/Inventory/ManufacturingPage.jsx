import { useState, useEffect, useCallback } from 'react'
import api from '../../services/api'
import toast from 'react-hot-toast'
import Modal from '../../components/UI/Modal'
import LoadingSpinner from '../../components/UI/LoadingSpinner'
import { PlusIcon, PencilIcon, TrashIcon, MagnifyingGlassIcon, WrenchScrewdriverIcon } from '@heroicons/react/24/outline'

const emptyForm = { name: '', code: '', description: '', hourly_rent_rate: '', max_lifetime_hours: '', current_used_hours: '0', image: null }

function LifeBar({ percent, status }) {
  const colors = { good: 'bg-green-500', warning: 'bg-yellow-500', critical: 'bg-red-500' }
  const textColors = { good: 'text-green-400', warning: 'text-yellow-400', critical: 'text-red-400' }
  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-1">
        <span className={`text-xs font-medium ${textColors[status]}`}>{percent}%</span>
      </div>
      <div className="h-2 bg-navy-900 rounded-full overflow-hidden">
        <div className={`h-full ${colors[status]} rounded-full transition-all duration-500`} style={{ width: `${percent}%` }}></div>
      </div>
    </div>
  )
}

export default function ManufacturingPage() {
  const [items, setItems] = useState([])
  const [meta, setMeta] = useState({})
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [modal, setModal] = useState({ open: false, editing: null })
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)

  const fetchItems = useCallback(async () => {
    setLoading(true)
    try {
      const res = await api.get('/manufacturing-items', { params: { search, page } })
      setItems(res.data.data)
      setMeta(res.data.meta)
    } catch { toast.error('Failed to load items') }
    finally { setLoading(false) }
  }, [search, page])

  useEffect(() => { fetchItems() }, [fetchItems])

  const openCreate = () => { setForm(emptyForm); setModal({ open: true, editing: null }) }
  const openEdit = (item) => { setForm({ ...item, image: null }); setModal({ open: true, editing: item }) }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const fd = new FormData()
      Object.entries(form).forEach(([k, v]) => { if (v !== null && v !== undefined) fd.append(k, v) })
      if (modal.editing) {
        fd.append('_method', 'PUT')
        await api.post(`/manufacturing-items/${modal.editing.id}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } })
        toast.success('Item updated!')
      } else {
        await api.post('/manufacturing-items', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
        toast.success('Item created!')
      }
      setModal({ open: false, editing: null })
      fetchItems()
    } catch (err) { toast.error(err.response?.data?.message || 'Error') }
    finally { setSaving(false) }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this item?')) return
    try { await api.delete(`/manufacturing-items/${id}`); toast.success('Deleted'); fetchItems() }
    catch { toast.error('Failed') }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-purple-500/10 rounded-xl"><WrenchScrewdriverIcon className="w-6 h-6 text-purple-400" /></div>
          <div>
            <h1 className="text-2xl font-bold text-white">Tools & Equipment</h1>
            <p className="text-navy-400 text-sm">Rental tools with lifetime tracking</p>
          </div>
        </div>
        <button onClick={openCreate} className="flex items-center gap-2 px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-xl font-medium transition-colors shadow-lg shadow-orange-500/20">
          <PlusIcon className="w-5 h-5" /> Add Tool
        </button>
      </div>

      <div className="bg-navy-800 border border-navy-700 rounded-xl p-4">
        <div className="relative max-w-sm">
          <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-navy-400" />
          <input value={search} onChange={e => { setSearch(e.target.value); setPage(1) }} placeholder="Search tools..." className="w-full pl-10 pr-4 py-2 bg-navy-900 border border-navy-700 rounded-lg text-white placeholder-navy-400 focus:outline-none focus:border-orange-500 text-sm" />
        </div>
      </div>

      <div className="bg-navy-800 border border-navy-700 rounded-xl overflow-hidden">
        {loading ? <LoadingSpinner /> : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-navy-700 bg-navy-900/50">
                    {['Tool', 'Code', 'Rate/Hr', 'Max Hours', 'Used Hours', 'Remaining Life', 'Actions'].map(h => (
                      <th key={h} className="text-left text-navy-400 text-xs font-medium uppercase px-6 py-3">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {items.map(item => (
                    <tr key={item.id} className="border-b border-navy-700/50 hover:bg-navy-700/30 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          {item.image ? (
                            <img src={item.image} alt={item.name} className="w-10 h-10 rounded-lg object-cover" />
                          ) : (
                            <div className="w-10 h-10 bg-purple-500/10 rounded-lg flex items-center justify-center">
                              <WrenchScrewdriverIcon className="w-5 h-5 text-purple-400" />
                            </div>
                          )}
                          <div>
                            <p className="text-white text-sm font-medium">{item.name}</p>
                            <p className="text-navy-400 text-xs">{item.description?.slice(0, 35)}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-navy-300 text-sm font-mono">{item.code}</td>
                      <td className="px-6 py-4 text-green-400 text-sm">LKR {Number(item.hourly_rent_rate).toLocaleString()}</td>
                      <td className="px-6 py-4 text-white text-sm">{item.max_lifetime_hours}h</td>
                      <td className="px-6 py-4 text-white text-sm">{item.current_used_hours}h</td>
                      <td className="px-6 py-4 w-40">
                        <LifeBar percent={item.remaining_life_percent} status={item.life_status} />
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <button onClick={() => openEdit(item)} className="p-1.5 text-navy-400 hover:text-orange-400 hover:bg-orange-400/10 rounded-lg transition-colors"><PencilIcon className="w-4 h-4" /></button>
                          <button onClick={() => handleDelete(item.id)} className="p-1.5 text-navy-400 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors"><TrashIcon className="w-4 h-4" /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {!items.length && <tr><td colSpan={7} className="text-center text-navy-400 py-12">No tools found</td></tr>}
                </tbody>
              </table>
            </div>
            {meta.last_page > 1 && (
              <div className="flex items-center justify-between px-6 py-4 border-t border-navy-700">
                <p className="text-navy-400 text-sm">Page {meta.current_page} of {meta.last_page}</p>
                <div className="flex gap-2">
                  <button disabled={page === 1} onClick={() => setPage(p => p-1)} className="px-3 py-1 bg-navy-700 text-navy-300 rounded-lg text-sm disabled:opacity-40">Prev</button>
                  <button disabled={page === meta.last_page} onClick={() => setPage(p => p+1)} className="px-3 py-1 bg-navy-700 text-navy-300 rounded-lg text-sm disabled:opacity-40">Next</button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      <Modal open={modal.open} onClose={() => setModal({ open: false, editing: null })} title={modal.editing ? 'Edit Tool' : 'Add Tool/Equipment'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-navy-300 text-sm block mb-1">Name *</label>
              <input value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="w-full px-3 py-2 bg-navy-900 border border-navy-700 rounded-lg text-white text-sm focus:outline-none focus:border-orange-500" required />
            </div>
            <div>
              <label className="text-navy-300 text-sm block mb-1">Code *</label>
              <input value={form.code} onChange={e => setForm({...form, code: e.target.value})} className="w-full px-3 py-2 bg-navy-900 border border-navy-700 rounded-lg text-white text-sm focus:outline-none focus:border-orange-500" required />
            </div>
            <div>
              <label className="text-navy-300 text-sm block mb-1">Hourly Rent Rate (LKR) *</label>
              <input type="number" min="0" step="0.01" value={form.hourly_rent_rate} onChange={e => setForm({...form, hourly_rent_rate: e.target.value})} className="w-full px-3 py-2 bg-navy-900 border border-navy-700 rounded-lg text-white text-sm focus:outline-none focus:border-orange-500" required />
            </div>
            <div>
              <label className="text-navy-300 text-sm block mb-1">Max Lifetime Hours *</label>
              <input type="number" min="1" value={form.max_lifetime_hours} onChange={e => setForm({...form, max_lifetime_hours: e.target.value})} className="w-full px-3 py-2 bg-navy-900 border border-navy-700 rounded-lg text-white text-sm focus:outline-none focus:border-orange-500" required />
            </div>
            <div>
              <label className="text-navy-300 text-sm block mb-1">Current Used Hours *</label>
              <input type="number" min="0" value={form.current_used_hours} onChange={e => setForm({...form, current_used_hours: e.target.value})} className="w-full px-3 py-2 bg-navy-900 border border-navy-700 rounded-lg text-white text-sm focus:outline-none focus:border-orange-500" required />
            </div>
            <div>
              <label className="text-navy-300 text-sm block mb-1">Image</label>
              <input type="file" accept="image/*" onChange={e => setForm({...form, image: e.target.files[0]})} className="w-full px-3 py-2 bg-navy-900 border border-navy-700 rounded-lg text-navy-300 text-sm" />
            </div>
          </div>
          <div>
            <label className="text-navy-300 text-sm block mb-1">Description</label>
            <textarea value={form.description || ''} onChange={e => setForm({...form, description: e.target.value})} rows={2} className="w-full px-3 py-2 bg-navy-900 border border-navy-700 rounded-lg text-white text-sm focus:outline-none focus:border-orange-500 resize-none" />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModal({ open: false, editing: null })} className="px-4 py-2 bg-navy-700 text-navy-300 rounded-lg hover:bg-navy-600">Cancel</button>
            <button type="submit" disabled={saving} className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 disabled:opacity-60 flex items-center gap-2">
              {saving && <div className="w-4 h-4 animate-spin rounded-full border-b-2 border-white"></div>}
              {modal.editing ? 'Update' : 'Create'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}