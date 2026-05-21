import { useState, useEffect, useCallback } from 'react'
import api from '../../services/api'
import toast from 'react-hot-toast'
import Modal from '../../components/UI/Modal'
import Badge from '../../components/UI/Badge'
import LoadingSpinner from '../../components/UI/LoadingSpinner'
import { useAuth } from '../../context/AuthContext'
import { PlusIcon, TrashIcon, MagnifyingGlassIcon, ClipboardDocumentListIcon, XMarkIcon } from '@heroicons/react/24/outline'

export default function JobCardsPage() {
  const { isAdmin } = useAuth()
  const [jobCards, setJobCards] = useState([])
  const [customers, setCustomers] = useState([])
  const [consumables, setConsumables] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [modal, setModal] = useState({ open: false })
  const [viewModal, setViewModal] = useState({ open: false, card: null })
  const [form, setForm] = useState({ customer_id: '', notes: '', items: [{ consumable_item_id: '', quantity: 1 }] })
  const [saving, setSaving] = useState(false)

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const [jcRes, custRes, consRes] = await Promise.all([
        api.get('/job-cards', { params: { search, status: statusFilter } }),
        api.get('/customers', { params: { per_page: 100 } }),
        api.get('/consumable-items', { params: { per_page: 100 } }),
      ])
      setJobCards(jcRes.data.data)
      setCustomers(custRes.data.data)
      setConsumables(consRes.data.data)
    } catch { toast.error('Failed to load') }
    finally { setLoading(false) }
  }, [search, statusFilter])

  useEffect(() => { fetchData() }, [fetchData])

  const addItem = () => setForm(f => ({ ...f, items: [...f.items, { consumable_item_id: '', quantity: 1 }] }))
  const removeItem = (i) => setForm(f => ({ ...f, items: f.items.filter((_, idx) => idx !== i) }))
  const updateItem = (i, field, val) => setForm(f => ({ ...f, items: f.items.map((item, idx) => idx === i ? { ...item, [field]: val } : item) }))

  const calcTotal = () => form.items.reduce((sum, item) => {
    const c = consumables.find(c => c.id == item.consumable_item_id)
    return sum + (c ? c.unit_price * item.quantity : 0)
  }, 0)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      await api.post('/job-cards', form)
      toast.success('Job card created!')
      setModal({ open: false })
      setForm({ customer_id: '', notes: '', items: [{ consumable_item_id: '', quantity: 1 }] })
      fetchData()
    } catch (err) { toast.error(err.response?.data?.message || 'Error') }
    finally { setSaving(false) }
  }

  const updateStatus = async (id, status) => {
    try {
      await api.patch(`/job-cards/${id}/status`, { status })
      toast.success(`Status updated to ${status}`)
      fetchData()
    } catch { toast.error('Failed to update') }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this job card?')) return
    try { await api.delete(`/job-cards/${id}`); toast.success('Deleted'); fetchData() }
    catch { toast.error('Failed') }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-orange-500/10 rounded-xl"><ClipboardDocumentListIcon className="w-6 h-6 text-orange-400" /></div>
          <div>
            <h1 className="text-2xl font-bold text-white">Job Cards</h1>
            <p className="text-navy-400 text-sm">Sales of consumable items to customers</p>
          </div>
        </div>
        {isAdmin && (
          <button onClick={() => setModal({ open: true })} className="flex items-center gap-2 px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-xl font-medium transition-colors">
            <PlusIcon className="w-5 h-5" /> New Job Card
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="bg-navy-800 border border-navy-700 rounded-xl p-4 flex flex-wrap gap-4">
        <div className="relative flex-1 min-w-48">
          <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-navy-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search job cards..." className="w-full pl-10 pr-4 py-2 bg-navy-900 border border-navy-700 rounded-lg text-white placeholder-navy-400 focus:outline-none focus:border-orange-500 text-sm" />
        </div>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="px-3 py-2 bg-navy-900 border border-navy-700 rounded-lg text-white text-sm focus:outline-none focus:border-orange-500">
          <option value="">All Status</option>
          <option>Pending</option>
          <option>Delivered</option>
          <option>Received</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-navy-800 border border-navy-700 rounded-xl overflow-hidden">
        {loading ? <LoadingSpinner /> : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-navy-700 bg-navy-900/50">
                  {['Card #', 'Customer', 'Items', 'Total', 'Status', 'Date', 'Actions'].map(h => (
                    <th key={h} className="text-left text-navy-400 text-xs font-medium uppercase px-6 py-3">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {jobCards.map(jc => (
                  <tr key={jc.id} className="border-b border-navy-700/50 hover:bg-navy-700/30 transition-colors">
                    <td className="px-6 py-4 text-orange-400 text-sm font-mono cursor-pointer hover:underline" onClick={() => setViewModal({ open: true, card: jc })}>{jc.card_number}</td>
                    <td className="px-6 py-4 text-white text-sm">{jc.customer?.name}</td>
                    <td className="px-6 py-4 text-navy-300 text-sm">{jc.items?.length || 0} items</td>
                    <td className="px-6 py-4 text-green-400 text-sm font-medium">LKR {Number(jc.total_cost).toLocaleString()}</td>
                    <td className="px-6 py-4"><Badge status={jc.status} /></td>
                    <td className="px-6 py-4 text-navy-400 text-sm">{jc.created_at}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        {/* Site agents can mark Received */}
                        {jc.status !== 'Received' && (
                          <button onClick={() => updateStatus(jc.id, 'Received')} className="px-2 py-1 bg-green-500/20 text-green-400 text-xs rounded-lg hover:bg-green-500/30 transition-colors">
                            Mark Received
                          </button>
                        )}
                        {isAdmin && jc.status === 'Pending' && (
                          <button onClick={() => updateStatus(jc.id, 'Delivered')} className="px-2 py-1 bg-blue-500/20 text-blue-400 text-xs rounded-lg hover:bg-blue-500/30 transition-colors">
                            Deliver
                          </button>
                        )}
                        {isAdmin && (
                          <button onClick={() => handleDelete(jc.id)} className="p-1.5 text-navy-400 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors"><TrashIcon className="w-4 h-4" /></button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {!jobCards.length && <tr><td colSpan={7} className="text-center text-navy-400 py-12">No job cards found</td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create Modal */}
      <Modal open={modal.open} onClose={() => setModal({ open: false })} title="Create Job Card" size="lg">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-navy-300 text-sm block mb-1">Customer *</label>
              <select value={form.customer_id} onChange={e => setForm({...form, customer_id: e.target.value})} className="w-full px-3 py-2 bg-navy-900 border border-navy-700 rounded-lg text-white text-sm focus:outline-none focus:border-orange-500" required>
                <option value="">Select Customer</option>
                {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="text-navy-300 text-sm block mb-1">Notes</label>
              <input value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} className="w-full px-3 py-2 bg-navy-900 border border-navy-700 rounded-lg text-white text-sm focus:outline-none focus:border-orange-500" />
            </div>
          </div>

          {/* Items */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="text-navy-300 text-sm font-medium">Items *</label>
              <button type="button" onClick={addItem} className="text-orange-400 text-sm hover:text-orange-300 flex items-center gap-1">
                <PlusIcon className="w-4 h-4" /> Add Item
              </button>
            </div>
            <div className="space-y-2">
              {form.items.map((item, i) => {
                const selected = consumables.find(c => c.id == item.consumable_item_id)
                return (
                  <div key={i} className="flex gap-2 items-center p-3 bg-navy-900 border border-navy-700 rounded-lg">
                    <select value={item.consumable_item_id} onChange={e => updateItem(i, 'consumable_item_id', e.target.value)} className="flex-1 px-3 py-1.5 bg-navy-800 border border-navy-600 rounded-lg text-white text-sm focus:outline-none focus:border-orange-500" required>
                      <option value="">Select Item</option>
                      {consumables.map(c => <option key={c.id} value={c.id}>{c.name} (Stock: {c.current_stock})</option>)}
                    </select>
                    <input type="number" min="1" value={item.quantity} onChange={e => updateItem(i, 'quantity', parseInt(e.target.value))} className="w-20 px-2 py-1.5 bg-navy-800 border border-navy-600 rounded-lg text-white text-sm focus:outline-none focus:border-orange-500" required />
                    {selected && <span className="text-green-400 text-sm whitespace-nowrap">LKR {(selected.unit_price * item.quantity).toLocaleString()}</span>}
                    {form.items.length > 1 && (
                      <button type="button" onClick={() => removeItem(i)} className="text-red-400 hover:text-red-300"><XMarkIcon className="w-4 h-4" /></button>
                    )}
                  </div>
                )
              })}
            </div>
            <div className="mt-3 text-right">
              <span className="text-navy-400 text-sm">Total: </span>
              <span className="text-green-400 font-bold">LKR {calcTotal().toLocaleString()}</span>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModal({ open: false })} className="px-4 py-2 bg-navy-700 text-navy-300 rounded-lg hover:bg-navy-600">Cancel</button>
            <button type="submit" disabled={saving} className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 disabled:opacity-60 flex items-center gap-2">
              {saving && <div className="w-4 h-4 animate-spin rounded-full border-b-2 border-white"></div>}
              Create Job Card
            </button>
          </div>
        </form>
      </Modal>

      {/* View Modal */}
      <Modal open={viewModal.open} onClose={() => setViewModal({ open: false, card: null })} title={`Job Card: ${viewModal.card?.card_number}`} size="lg">
        {viewModal.card && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="p-3 bg-navy-900 rounded-lg">
                <p className="text-navy-400 text-xs">Customer</p>
                <p className="text-white font-medium">{viewModal.card.customer?.name}</p>
              </div>
              <div className="p-3 bg-navy-900 rounded-lg">
                <p className="text-navy-400 text-xs">Status</p>
                <Badge status={viewModal.card.status} />
              </div>
            </div>
            <div>
              <p className="text-navy-400 text-sm mb-2">Items</p>
              <div className="space-y-2">
                {viewModal.card.items?.map((item, i) => (
                  <div key={i} className="flex items-center justify-between p-3 bg-navy-900 rounded-lg">
                    <span className="text-white text-sm">{item.item_name}</span>
                    <span className="text-navy-300 text-sm">× {item.quantity}</span>
                    <span className="text-green-400 text-sm">LKR {Number(item.subtotal).toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex justify-between items-center p-3 bg-orange-500/10 border border-orange-500/20 rounded-lg">
              <span className="text-orange-400 font-semibold">Total Cost</span>
              <span className="text-white font-bold text-lg">LKR {Number(viewModal.card.total_cost).toLocaleString()}</span>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}