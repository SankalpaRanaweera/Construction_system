import { useState, useEffect, useCallback } from 'react'
import api from '../../services/api'
import toast from 'react-hot-toast'
import Modal from '../../components/UI/Modal'
import LoadingSpinner from '../../components/UI/LoadingSpinner'
import { PlusIcon, PencilIcon, TrashIcon, MagnifyingGlassIcon, BeakerIcon } from '@heroicons/react/24/outline'

const emptyForm = { name: '', code: '', description: '', rent_rate_per_day: '', rent_rate_per_week: '', image: null }

export default function RawMaterialsPage() {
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
      const res = await api.get('/raw-materials', { params: { search, page } })
      setItems(res.data.data)
      setMeta(res.data.meta)
    } catch { toast.error('Failed to load') }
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
        await api.post(`/raw-materials/${modal.editing.id}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } })
        toast.success('Updated!')
      } else {
        await api.post('/raw-materials', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
        toast.success('Created!')
      }
      setModal({ open: false, editing: null })
      fetchItems()
    } catch (err) { toast.error(err.response?.data?.message || 'Error') }
    finally { setSaving(false) }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete?')) return
    try { await api.delete(`/raw-materials/${id}`); toast.success('Deleted'); fetchItems() }
    catch { toast.error('Failed') }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-teal-500/10 rounded-xl"><BeakerIcon className="w-6 h-6 text-teal-400" /></div>
          <div>
            <h1 className="text-2xl font-bold text-white">Raw Materials</h1>
            <p className="text-navy-400 text-sm">Rental materials — sand, gravel, steel rods</p>
          </div>
        </div>
        <button onClick={openCreate} className="flex items-center gap-2 px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-xl font-medium transition-colors">
          <PlusIcon className="w-5 h-5" /> Add Material
        </button>
      </div>

      <div className="bg-navy-800 border border-navy-700 rounded-xl p-4">
        <div className="relative max-w-sm">
          <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-navy-400" />
          <input value={search} onChange={e => { setSearch(e.target.value); setPage(1) }} placeholder="Search materials..." className="w-full pl-10 pr-4 py-2 bg-navy-900 border border-navy-700 rounded-lg text-white placeholder-navy-400 focus:outline-none focus:border-orange-500 text-sm" />
        </div>
      </div>

      <div className="bg-navy-800 border border-navy-700 rounded-xl overflow-hidden">
        {loading ? <LoadingSpinner /> : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-navy-700 bg-navy-900/50">
                    {['Material', 'Code', 'Rate/Day', 'Rate/Week', 'Actions'].map(h => (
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
                            <div className="w-10 h-10 bg-teal-500/10 rounded-lg flex items-center justify-center">
                              <BeakerIcon className="w-5 h-5 text-teal-400" />
                            </div>
                          )}
                          <div>
                            <p className="text-white text-sm font-medium">{item.name}</p>
                            <p className="text-navy-400 text-xs">{item.description?.slice(0, 40)}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-navy-300 text-sm font-mono">{item.code}</td>
                      <td className="px-6 py-4 text-green-400 text-sm">LKR {Number(item.rent_rate_per_day).toLocaleString()}</td>
                      <td className="px-6 py-4 text-blue-400 text-sm">LKR {Number(item.rent_rate_per_week).toLocaleString()}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <button onClick={() => openEdit(item)} className="p-1.5 text-navy-400 hover:text-orange-400 hover:bg-orange-400/10 rounded-lg transition-colors"><PencilIcon className="w-4 h-4" /></button>
                          <button onClick={() => handleDelete(item.id)} className="p-1.5 text-navy-400 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors"><TrashIcon className="w-4 h-4" /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {!items.length && <tr><td colSpan={5} className="text-center text-navy-400 py-12">No materials found</td></tr>}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      <Modal open={modal.open} onClose={() => setModal({ open: false, editing: null })} title={modal.editing ? 'Edit Material' : 'Add Raw Material'}>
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
              <label className="text-navy-300 text-sm block mb-1">Rate Per Day (LKR) *</label>
              <input type="number" min="0" step="0.01" value={form.rent_rate_per_day} onChange={e => setForm({...form, rent_rate_per_day: e.target.value})} className="w-full px-3 py-2 bg-navy-900 border border-navy-700 rounded-lg text-white text-sm focus:outline-none focus:border-orange-500" required />
            </div>
            <div>
              <label className="text-navy-300 text-sm block mb-1">Rate Per Week (LKR) *</label>
              <input type="number" min="0" step="0.01" value={form.rent_rate_per_week} onChange={e => setForm({...form, rent_rate_per_week: e.target.value})} className="w-full px-3 py-2 bg-navy-900 border border-navy-700 rounded-lg text-white text-sm focus:outline-none focus:border-orange-500" required />
            </div>
            <div className="col-span-2">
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
            <button type="submit" disabled={saving} className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 disabled:opacity-60">
              {modal.editing ? 'Update' : 'Create'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}