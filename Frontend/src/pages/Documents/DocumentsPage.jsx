import { useState, useEffect, useCallback } from 'react'
import api from '../../services/api'
import toast from 'react-hot-toast'
import Modal from '../../components/UI/Modal'
import LoadingSpinner from '../../components/UI/LoadingSpinner'
import { PlusIcon, TrashIcon, MagnifyingGlassIcon, DocumentTextIcon, ArrowDownTrayIcon, EyeIcon } from '@heroicons/react/24/outline'

const CATEGORIES = ['Contract', 'Invoice', 'Certificate', 'Permit', 'Report', 'Other']
const emptyForm = { title: '', category: 'Contract', description: '', file: null }

export default function DocumentsPage() {
  const [documents, setDocuments] = useState([])
  const [meta, setMeta] = useState({})
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [catFilter, setCatFilter] = useState('')
  const [modal, setModal] = useState({ open: false })
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)

  const fetchDocs = useCallback(async () => {
    setLoading(true)
    try {
      const res = await api.get('/documents', { params: { search, category: catFilter } })
      setDocuments(res.data.data)
      setMeta(res.data.meta)
    } catch { toast.error('Failed to load documents') }
    finally { setLoading(false) }
  }, [search, catFilter])

  useEffect(() => { fetchDocs() }, [fetchDocs])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.file) return toast.error('Please select a file')
    setSaving(true)
    try {
      const fd = new FormData()
      fd.append('title', form.title)
      fd.append('category', form.category)
      fd.append('description', form.description)
      fd.append('file', form.file)
      await api.post('/documents', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
      toast.success('Document uploaded!')
      setModal({ open: false })
      setForm(emptyForm)
      fetchDocs()
    } catch (err) { toast.error(err.response?.data?.message || 'Upload failed') }
    finally { setSaving(false) }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this document?')) return
    try { await api.delete(`/documents/${id}`); toast.success('Deleted'); fetchDocs() }
    catch { toast.error('Failed') }
  }

  const catColors = {
    Contract: 'bg-blue-500/20 text-blue-400',
    Invoice: 'bg-green-500/20 text-green-400',
    Certificate: 'bg-orange-500/20 text-orange-400',
    Permit: 'bg-purple-500/20 text-purple-400',
    Report: 'bg-teal-500/20 text-teal-400',
    Other: 'bg-gray-500/20 text-gray-400',
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-500/10 rounded-xl"><DocumentTextIcon className="w-6 h-6 text-indigo-400" /></div>
          <div>
            <h1 className="text-2xl font-bold text-white">Documents</h1>
            <p className="text-navy-400 text-sm">Contracts, invoices, permits and certificates</p>
          </div>
        </div>
        <button onClick={() => { setForm(emptyForm); setModal({ open: true }) }} className="flex items-center gap-2 px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-xl font-medium transition-colors">
          <PlusIcon className="w-5 h-5" /> Upload Document
        </button>
      </div>

      <div className="bg-navy-800 border border-navy-700 rounded-xl p-4 flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-48">
          <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-navy-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search documents..." className="w-full pl-10 pr-4 py-2 bg-navy-900 border border-navy-700 rounded-lg text-white placeholder-navy-400 focus:outline-none focus:border-orange-500 text-sm" />
        </div>
        <select value={catFilter} onChange={e => setCatFilter(e.target.value)} className="px-3 py-2 bg-navy-900 border border-navy-700 rounded-lg text-white text-sm focus:outline-none focus:border-orange-500">
          <option value="">All Categories</option>
          {CATEGORIES.map(c => <option key={c}>{c}</option>)}
        </select>
      </div>

      {/* Grid view */}
      {loading ? <LoadingSpinner /> : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {documents.map(doc => (
            <div key={doc.id} className="bg-navy-800 border border-navy-700 rounded-xl p-5 hover:border-orange-500/30 transition-colors group">
              <div className="flex items-start justify-between mb-3">
                <div className={`px-2.5 py-1 rounded-full text-xs font-medium ${catColors[doc.category] || catColors.Other}`}>
                  {doc.category}
                </div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <a href={doc.file_path} target="_blank" rel="noopener noreferrer" className="p-1.5 text-navy-400 hover:text-blue-400 hover:bg-blue-400/10 rounded-lg transition-colors">
                    <EyeIcon className="w-4 h-4" />
                  </a>
                  <a href={doc.file_path} download className="p-1.5 text-navy-400 hover:text-green-400 hover:bg-green-400/10 rounded-lg transition-colors">
                    <ArrowDownTrayIcon className="w-4 h-4" />
                  </a>
                  <button onClick={() => handleDelete(doc.id)} className="p-1.5 text-navy-400 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors">
                    <TrashIcon className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 bg-indigo-500/10 rounded-lg flex items-center justify-center flex-shrink-0">
                  <span className="text-indigo-400 text-sm font-bold uppercase">{doc.file_type}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white text-sm font-medium truncate">{doc.title}</p>
                  <p className="text-navy-400 text-xs">{doc.uploaded_by}</p>
                </div>
              </div>

              {doc.description && <p className="text-navy-400 text-xs mb-3 line-clamp-2">{doc.description}</p>}

              <p className="text-navy-500 text-xs">{doc.created_at}</p>
            </div>
          ))}
          {!documents.length && (
            <div className="col-span-3 text-center text-navy-400 py-16">
              <DocumentTextIcon className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>No documents uploaded yet</p>
            </div>
          )}
        </div>
      )}

      <Modal open={modal.open} onClose={() => setModal({ open: false })} title="Upload Document">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-navy-300 text-sm block mb-1">Title *</label>
            <input value={form.title} onChange={e => setForm({...form, title: e.target.value})} className="w-full px-3 py-2 bg-navy-900 border border-navy-700 rounded-lg text-white text-sm focus:outline-none focus:border-orange-500" required />
          </div>
          <div>
            <label className="text-navy-300 text-sm block mb-1">Category *</label>
            <select value={form.category} onChange={e => setForm({...form, category: e.target.value})} className="w-full px-3 py-2 bg-navy-900 border border-navy-700 rounded-lg text-white text-sm focus:outline-none focus:border-orange-500">
              {CATEGORIES.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="text-navy-300 text-sm block mb-1">File * (PDF or Image, max 10MB)</label>
            <input type="file" accept=".pdf,image/*" onChange={e => setForm({...form, file: e.target.files[0]})} className="w-full px-3 py-2 bg-navy-900 border border-navy-700 rounded-lg text-navy-300 text-sm" required />
          </div>
          <div>
            <label className="text-navy-300 text-sm block mb-1">Description</label>
            <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} rows={3} className="w-full px-3 py-2 bg-navy-900 border border-navy-700 rounded-lg text-white text-sm focus:outline-none focus:border-orange-500 resize-none" />
</div>
<div className="flex justify-end gap-3 pt-2">
<button type="button" onClick={() => setModal({ open: false })} className="px-4 py-2 bg-navy-700 text-navy-300 rounded-lg hover:bg-navy-600">Cancel</button>
<button type="submit" disabled={saving} className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 disabled:opacity-60 flex items-center gap-2">
{saving && <div className="w-4 h-4 animate-spin rounded-full border-b-2 border-white"></div>}
Upload
</button>
</div>
</form>
</Modal>
</div>
)
}
            