import { useState, useEffect, useCallback } from 'react'
import api from '../../services/api'
import toast from 'react-hot-toast'
import Modal from '../../components/UI/Modal'
import Badge from '../../components/UI/Badge'
import LoadingSpinner from '../../components/UI/LoadingSpinner'
import { PlusIcon, PencilIcon, TrashIcon, MagnifyingGlassIcon, UsersIcon } from '@heroicons/react/24/outline'

const emptyForm = { name: '', phone: '', email: '', address: '', company_name: '', notes: '' }

export default function CustomersPage() {
  const [customers, setCustomers] = useState([])
  const [meta, setMeta] = useState({})
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [modal, setModal] = useState({ open: false, editing: null })
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)

  const fetchCustomers = useCallback(async () => {
    setLoading(true)
    try {
      const res = await api.get('/customers', { params: { search, page } })
      setCustomers(res.data.data)
      setMeta(res.data.meta)
    } catch { toast.error('Failed to load customers') }
    finally { setLoading(false) }
  }, [search, page])

  useEffect(() => { fetchCustomers() }, [fetchCustomers])

  const openCreate = () => { setForm(emptyForm); setModal({ open: true, editing: null }) }
  const openEdit = (c) => { setForm(c); setModal({ open: true, editing: c }) }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      if (modal.editing) {
        await api.put(`/customers/${modal.editing.id}`, form)
        toast.success('Customer updated!')
      } else {
        await api.post('/customers', form)
        toast.success('Customer created!')
      }
      setModal({ open: false, editing: null })
      fetchCustomers()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error saving customer')
    } finally { setSaving(false) }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this customer?')) return
    try {
      await api.delete(`/customers/${id}`)
      toast.success('Customer deleted')
      fetchCustomers()
    } catch { toast.error('Failed to delete') }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-500/10 rounded-xl"><UsersIcon className="w-6 h-6 text-blue-400" /></div>
          <div>
            <h1 className="text-2xl font-bold text-white">Customers</h1>
            <p className="text-navy-400 text-sm">Manage your client database</p>
          </div>
        </div>
        <button onClick={openCreate} className="flex items-center gap-2 px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-xl font-medium transition-colors shadow-lg shadow-orange-500/20">
          <PlusIcon className="w-5 h-5" /> Add Customer
        </button>
      </div>

      {/* Search */}
      <div className="bg-navy-800 border border-navy-700 rounded-xl p-4">
        <div className="relative max-w-sm">
          <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-navy-400" />
          <input
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1) }}
            placeholder="Search customers..."
            className="w-full pl-10 pr-4 py-2 bg-navy-900 border border-navy-700 rounded-lg text-white placeholder-navy-400 focus:outline-none focus:border-orange-500 text-sm"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-navy-800 border border-navy-700 rounded-xl overflow-hidden">
        {loading ? <LoadingSpinner /> : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-navy-700 bg-navy-900/50">
                    {['Name', 'Phone', 'Email', 'Company', 'Job Cards', 'Rentals', 'Actions'].map(h => (
                      <th key={h} className="text-left text-navy-400 text-xs font-medium uppercase px-6 py-3">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {customers.map(c => (
                    <tr key={c.id} className="border-b border-navy-700/50 hover:bg-navy-700/30 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-orange-500/20 rounded-full flex items-center justify-center">
                            <span className="text-orange-400 text-sm font-bold">{c.name[0]}</span>
                          </div>
                          <span className="text-white text-sm font-medium">{c.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-navy-300 text-sm">{c.phone || '—'}</td>
                      <td className="px-6 py-4 text-navy-300 text-sm">{c.email || '—'}</td>
                      <td className="px-6 py-4 text-navy-300 text-sm">{c.company_name || '—'}</td>
                      <td className="px-6 py-4"><span className="px-2 py-1 bg-orange-500/20 text-orange-400 rounded text-xs">{c.job_cards_count || 0}</span></td>
                      <td className="px-6 py-4"><span className="px-2 py-1 bg-blue-500/20 text-blue-400 rounded text-xs">{c.rentals_count || 0}</span></td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <button onClick={() => openEdit(c)} className="p-1.5 text-navy-400 hover:text-orange-400 hover:bg-orange-400/10 rounded-lg transition-colors"><PencilIcon className="w-4 h-4" /></button>
                          <button onClick={() => handleDelete(c.id)} className="p-1.5 text-navy-400 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors"><TrashIcon className="w-4 h-4" /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {!customers.length && <tr><td colSpan={7} className="text-center text-navy-400 py-12">No customers found</td></tr>}
                </tbody>
              </table>
            </div>
            {/* Pagination */}
            {meta.last_page > 1 && (
              <div className="flex items-center justify-between px-6 py-4 border-t border-navy-700">
                <p className="text-navy-400 text-sm">Page {meta.current_page} of {meta.last_page}</p>
                <div className="flex gap-2">
                  <button disabled={page === 1} onClick={() => setPage(p => p-1)} className="px-3 py-1 bg-navy-700 text-navy-300 rounded-lg text-sm disabled:opacity-40 hover:bg-navy-600">Prev</button>
                  <button disabled={page === meta.last_page} onClick={() => setPage(p => p+1)} className="px-3 py-1 bg-navy-700 text-navy-300 rounded-lg text-sm disabled:opacity-40 hover:bg-navy-600">Next</button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Modal */}
      <Modal open={modal.open} onClose={() => setModal({ open: false, editing: null })} title={modal.editing ? 'Edit Customer' : 'Add New Customer'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-navy-300 text-sm block mb-1">Name *</label>
              <input value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="w-full px-3 py-2 bg-navy-900 border border-navy-700 rounded-lg text-white text-sm focus:outline-none focus:border-orange-500" required />
            </div>
            <div>
              <label className="text-navy-300 text-sm block mb-1">Phone</label>
              <input value={form.phone || ''} onChange={e => setForm({...form, phone: e.target.value})} className="w-full px-3 py-2 bg-navy-900 border border-navy-700 rounded-lg text-white text-sm focus:outline-none focus:border-orange-500" />
            </div>
            <div>
              <label className="text-navy-300 text-sm block mb-1">Email</label>
              <input type="email" value={form.email || ''} onChange={e => setForm({...form, email: e.target.value})} className="w-full px-3 py-2 bg-navy-900 border border-navy-700 rounded-lg text-white text-sm focus:outline-none focus:border-orange-500" />
            </div>
            <div>
              <label className="text-navy-300 text-sm block mb-1">Company</label>
              <input value={form.company_name || ''} onChange={e => setForm({...form, company_name: e.target.value})} className="w-full px-3 py-2 bg-navy-900 border border-navy-700 rounded-lg text-white text-sm focus:outline-none focus:border-orange-500" />
            </div>
          </div>
          <div>
            <label className="text-navy-300 text-sm block mb-1">Address</label>
            <textarea value={form.address || ''} onChange={e => setForm({...form, address: e.target.value})} rows={2} className="w-full px-3 py-2 bg-navy-900 border border-navy-700 rounded-lg text-white text-sm focus:outline-none focus:border-orange-500 resize-none" />
          </div>
          <div>
            <label className="text-navy-300 text-sm block mb-1">Notes</label>
            <textarea value={form.notes || ''} onChange={e => setForm({...form, notes: e.target.value})} rows={2} className="w-full px-3 py-2 bg-navy-900 border border-navy-700 rounded-lg text-white text-sm focus:outline-none focus:border-orange-500 resize-none" />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModal({ open: false, editing: null })} className="px-4 py-2 bg-navy-700 text-navy-300 rounded-lg hover:bg-navy-600 transition-colors">Cancel</button>
            <button type="submit" disabled={saving} className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors disabled:opacity-60 flex items-center gap-2">
              {saving && <div className="w-4 h-4 animate-spin rounded-full border-b-2 border-white"></div>}
              {modal.editing ? 'Update' : 'Create'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}