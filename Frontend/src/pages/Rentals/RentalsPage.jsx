import { useState, useEffect, useCallback } from 'react'
import api from '../../services/api'
import toast from 'react-hot-toast'
import Modal from '../../components/UI/Modal'
import Badge from '../../components/UI/Badge'
import LoadingSpinner from '../../components/UI/LoadingSpinner'
import { useAuth } from '../../context/AuthContext'
import { PlusIcon, TrashIcon, MagnifyingGlassIcon, TruckIcon, XMarkIcon } from '@heroicons/react/24/outline'

export default function RentalsPage() {
  const { isAdmin } = useAuth()
  const [rentals, setRentals] = useState([])
  const [customers, setCustomers] = useState([])
  const [mfgItems, setMfgItems] = useState([])
  const [rawItems, setRawItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [modal, setModal] = useState({ open: false })
  const [completeModal, setCompleteModal] = useState({ open: false, rental: null })
  const [actualHours, setActualHours] = useState({})
  const [saving, setSaving] = useState(false)

  const [form, setForm] = useState({
    customer_id: '', start_date: '', end_date: '', estimated_hours: '', notes: '',
    items: [{ item_type: 'manufacturing', item_id: '', quantity: 1 }]
  })

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const [rRes, custRes, mfgRes, rawRes] = await Promise.all([
        api.get('/rentals', { params: { search, status: statusFilter } }),
        api.get('/customers', { params: { per_page: 100 } }),
        api.get('/manufacturing-items', { params: { per_page: 100 } }),
        api.get('/raw-materials', { params: { per_page: 100 } }),
      ])
      setRentals(rRes.data.data)
      setCustomers(custRes.data.data)
      setMfgItems(mfgRes.data.data)
      setRawItems(rawRes.data.data)
    } catch { toast.error('Failed to load') }
    finally { setLoading(false) }
  }, [search, statusFilter])

  useEffect(() => { fetchData() }, [fetchData])

  const addItem = () => setForm(f => ({ ...f, items: [...f.items, { item_type: 'manufacturing', item_id: '', quantity: 1 }] }))
  const removeItem = (i) => setForm(f => ({ ...f, items: f.items.filter((_, idx) => idx !== i) }))
  const updateItem = (i, field, val) => setForm(f => ({ ...f, items: f.items.map((item, idx) => idx === i ? { ...item, [field]: val } : item) }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      await api.post('/rentals', form)
      toast.success('Rental created!')
      setModal({ open: false })
      setForm({ customer_id: '', start_date: '', end_date: '', estimated_hours: '', notes: '', items: [{ item_type: 'manufacturing', item_id: '', quantity: 1 }] })
      fetchData()
    } catch (err) { toast.error(err.response?.data?.message || 'Error') }
    finally { setSaving(false) }
  }

  const openComplete = (rental) => {
    const hours = {}
    rental.items?.filter(i => i.item_type === 'manufacturing').forEach(i => { hours[i.id] = '' })
    setActualHours(hours)
    setCompleteModal({ open: true, rental })
  }

  const handleComplete = async () => {
    try {
      await api.patch(`/rentals/${completeModal.rental.id}/status`, { status: 'Completed', actual_hours: actualHours })
      toast.success('Rental completed! Hours logged.')
      setCompleteModal({ open: false, rental: null })
      fetchData()
    } catch { toast.error('Failed') }
  }

  const updateStatus = async (id, status) => {
    try {
      await api.patch(`/rentals/${id}/status`, { status })
      toast.success(`Status updated`)
      fetchData()
    } catch { toast.error('Failed') }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete?')) return
    try { await api.delete(`/rentals/${id}`); toast.success('Deleted'); fetchData() }
    catch { toast.error('Failed') }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-500/10 rounded-xl"><TruckIcon className="w-6 h-6 text-blue-400" /></div>
          <div>
            <h1 className="text-2xl font-bold text-white">Rental Agreements</h1>
            <p className="text-navy-400 text-sm">Equipment & material rental tracking</p>
          </div>
        </div>
        {isAdmin && (
          <button onClick={() => setModal({ open: true })} className="flex items-center gap-2 px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-xl font-medium transition-colors">
            <PlusIcon className="w-5 h-5" /> New Rental
          </button>
        )}
      </div>

      <div className="bg-navy-800 border border-navy-700 rounded-xl p-4 flex flex-wrap gap-4">
        <div className="relative flex-1 min-w-48">
          <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-navy-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search rentals..." className="w-full pl-10 pr-4 py-2 bg-navy-900 border border-navy-700 rounded-lg text-white placeholder-navy-400 focus:outline-none focus:border-orange-500 text-sm" />
        </div>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="px-3 py-2 bg-navy-900 border border-navy-700 rounded-lg text-white text-sm focus:outline-none focus:border-orange-500">
          <option value="">All Status</option>
          <option>Active</option>
          <option>Completed</option>
          <option>Overdue</option>
        </select>
      </div>

      <div className="bg-navy-800 border border-navy-700 rounded-xl overflow-hidden">
        {loading ? <LoadingSpinner /> : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-navy-700 bg-navy-900/50">
                  {['Rental #', 'Customer', 'Period', 'Total', 'Status', 'Actions'].map(h => (
                    <th key={h} className="text-left text-navy-400 text-xs font-medium uppercase px-6 py-3">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rentals.map(r => (
                  <tr key={r.id} className="border-b border-navy-700/50 hover:bg-navy-700/30 transition-colors">
                    <td className="px-6 py-4 text-orange-400 text-sm font-mono">{r.rental_number}</td>
                    <td className="px-6 py-4 text-white text-sm">{r.customer?.name}</td>
                    <td className="px-6 py-4 text-navy-300 text-sm">{r.start_date} → {r.end_date}</td>
                    <td className="px-6 py-4 text-green-400 text-sm font-medium">LKR {Number(r.total_rent).toLocaleString()}</td>
                    <td className="px-6 py-4"><Badge status={r.status} /></td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        {r.status === 'Active' && (
                          <button onClick={() => openComplete(r)} className="px-2 py-1 bg-blue-500/20 text-blue-400 text-xs rounded-lg hover:bg-blue-500/30 transition-colors">
                            Complete
                          </button>
                        )}
                        {/* Site agents - mark as Received equivalent is Complete */}
                        {isAdmin && r.status !== 'Completed' && (
                          <button onClick={() => updateStatus(r.id, 'Completed')} className="px-2 py-1 bg-green-500/20 text-green-400 text-xs rounded-lg hover:bg-green-500/30">
                            Mark Done
                          </button>
                        )}
                        {isAdmin && (
                          <button onClick={() => handleDelete(r.id)} className="p-1.5 text-navy-400 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors"><TrashIcon className="w-4 h-4" /></button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {!rentals.length && <tr><td colSpan={6} className="text-center text-navy-400 py-12">No rentals found</td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create Rental Modal */}
      <Modal open={modal.open} onClose={() => setModal({ open: false })} title="Create Rental Agreement" size="xl">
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
              <label className="text-navy-300 text-sm block mb-1">Estimated Hours</label>
              <input type="number" min="1" value={form.estimated_hours} onChange={e => setForm({...form, estimated_hours: e.target.value})} className="w-full px-3 py-2 bg-navy-900 border border-navy-700 rounded-lg text-white text-sm focus:outline-none focus:border-orange-500" />
            </div>
            <div>
              <label className="text-navy-300 text-sm block mb-1">Start Date *</label>
              <input type="date" value={form.start_date} onChange={e => setForm({...form, start_date: e.target.value})} className="w-full px-3 py-2 bg-navy-900 border border-navy-700 rounded-lg text-white text-sm focus:outline-none focus:border-orange-500" required />
            </div>
            <div>
              <label className="text-navy-300 text-sm block mb-1">End Date *</label>
              <input type="date" value={form.end_date} onChange={e => setForm({...form, end_date: e.target.value})} className="w-full px-3 py-2 bg-navy-900 border border-navy-700 rounded-lg text-white text-sm focus:outline-none focus:border-orange-500" required />
            </div>
            <div className="col-span-2">
              <label className="text-navy-300 text-sm block mb-1">Notes</label>
              <input value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} className="w-full px-3 py-2 bg-navy-900 border border-navy-700 rounded-lg text-white text-sm focus:outline-none focus:border-orange-500" />
            </div>
          </div>

          {/* Items */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="text-navy-300 text-sm font-medium">Items *</label>
              <button type="button" onClick={addItem} className="text-orange-400 text-sm flex items-center gap-1">
                <PlusIcon className="w-4 h-4" /> Add Item
              </button>
            </div>
            <div className="space-y-2">
              {form.items.map((item, i) => {
                const itemList = item.item_type === 'manufacturing' ? mfgItems : rawItems
                return (
                  <div key={i} className="flex gap-2 items-center p-3 bg-navy-900 border border-navy-700 rounded-lg">
                    <select value={item.item_type} onChange={e => updateItem(i, 'item_type', e.target.value)} className="px-2 py-1.5 bg-navy-800 border border-navy-600 rounded-lg text-white text-sm focus:outline-none">
                      <option value="manufacturing">Tool/Equipment</option>
                      <option value="raw">Raw Material</option>
                    </select>
                    <select value={item.item_id} onChange={e => updateItem(i, 'item_id', e.target.value)} className="flex-1 px-2 py-1.5 bg-navy-800 border border-navy-600 rounded-lg text-white text-sm focus:outline-none" required>
                      <option value="">Select Item</option>
                      {itemList.map(it => <option key={it.id} value={it.id}>{it.name}</option>)}
                    </select>
                    <input type="number" min="1" value={item.quantity} onChange={e => updateItem(i, 'quantity', parseInt(e.target.value))} className="w-20 px-2 py-1.5 bg-navy-800 border border-navy-600 rounded-lg text-white text-sm focus:outline-none" required />
                    {form.items.length > 1 && (
                      <button type="button" onClick={() => removeItem(i)} className="text-red-400 hover:text-red-300"><XMarkIcon className="w-4 h-4" /></button>
                    )}
                  </div>
                )
              })}
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModal({ open: false })} className="px-4 py-2 bg-navy-700 text-navy-300 rounded-lg hover:bg-navy-600">Cancel</button>
            <button type="submit" disabled={saving} className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 disabled:opacity-60 flex items-center gap-2">
              {saving && <div className="w-4 h-4 animate-spin rounded-full border-b-2 border-white"></div>}
              Create Rental
            </button>
          </div>
        </form>
      </Modal>

      {/* Complete Rental Modal */}
      <Modal open={completeModal.open} onClose={() => setCompleteModal({ open: false, rental: null })} title="Complete Rental — Log Hours" size="md">
        {completeModal.rental && (
          <div className="space-y-4">
            <p className="text-navy-300 text-sm">Enter actual hours used for each manufacturing tool:</p>
            {completeModal.rental.items?.filter(i => i.item_type === 'manufacturing').map(item => (
              <div key={item.id} className="flex items-center gap-3 p-3 bg-navy-900 rounded-lg">
                <div className="flex-1">
                  <p className="text-white text-sm">{item.item_name}</p>
                  <p className="text-navy-400 text-xs">Qty: {item.quantity}</p>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min="0"
                    placeholder="Hours used"
                    value={actualHours[item.id] || ''}
                    onChange={e => setActualHours(h => ({ ...h, [item.id]: parseInt(e.target.value) || 0 }))}
                    className="w-28 px-3 py-1.5 bg-navy-800 border border-navy-700 rounded-lg text-white text-sm focus:outline-none focus:border-orange-500"
                  />
                  <span className="text-navy-400 text-sm">hrs</span>
                </div>
              </div>
            ))}
            {completeModal.rental.items?.filter(i => i.item_type === 'raw').map(item => (
              <div key={item.id} className="p-3 bg-navy-900/50 rounded-lg opacity-60">
                <p className="text-navy-300 text-sm">{item.item_name} (raw material — no hours)</p>
              </div>
            ))}
            <div className="flex justify-end gap-3 pt-2">
              <button onClick={() => setCompleteModal({ open: false, rental: null })} className="px-4 py-2 bg-navy-700 text-navy-300 rounded-lg">Cancel</button>
              <button onClick={handleComplete} className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600">Complete Rental</button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}