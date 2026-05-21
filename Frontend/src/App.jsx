import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider, useAuth } from './context/AuthContext'
import Layout from './components/Layout/Layout'
import Login from './pages/Auth/Login'
import Dashboard from './pages/Dashboard'
import CustomersPage from './pages/Customers/CustomersPage'
import ConsumablesPage from './pages/Inventory/ConsumablesPage'
import ManufacturingPage from './pages/Inventory/ManufacturingPage'
import RawMaterialsPage from './pages/Inventory/RawMaterialsPage'
import JobCardsPage from './pages/JobCards/JobCardsPage'
import RentalsPage from './pages/Rentals/RentalsPage'
import TransactionsPage from './pages/Transactions/TransactionsPage'
import DocumentsPage from './pages/Documents/DocumentsPage'

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="h-screen gradient-bg flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div></div>
  if (!user) return <Navigate to="/login" replace />
  return children
}

function AdminRoute({ children }) {
  const { user, isAdmin } = useAuth()
  if (!isAdmin) return <Navigate to="/dashboard" replace />
  return children
}

function AppRoutes() {
  const { user } = useAuth()
  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/dashboard" /> : <Login />} />
      <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
        <Route index element={<Navigate to="/dashboard" />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="customers" element={<AdminRoute><CustomersPage /></AdminRoute>} />
        <Route path="consumables" element={<AdminRoute><ConsumablesPage /></AdminRoute>} />
        <Route path="manufacturing" element={<AdminRoute><ManufacturingPage /></AdminRoute>} />
        <Route path="raw-materials" element={<AdminRoute><RawMaterialsPage /></AdminRoute>} />
        <Route path="job-cards" element={<JobCardsPage />} />
        <Route path="rentals" element={<RentalsPage />} />
        <Route path="transactions" element={<TransactionsPage />} />
        <Route path="documents" element={<AdminRoute><DocumentsPage /></AdminRoute>} />
      </Route>
    </Routes>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
        <Toaster position="top-right" toastOptions={{
          style: { background: '#0f1f35', color: '#fff', border: '1px solid #1e3a5f' },
          success: { iconTheme: { primary: '#f97316', secondary: '#fff' } },
        }} />
      </BrowserRouter>
    </AuthProvider>
  )
}