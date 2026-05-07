// src/App.jsx
import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import { DadosProvider } from './context/DadosContext'
import Login from './pages/Login/Login'
import AppLayout from './components/layout/AppLayout'
import Dashboard from './pages/Dashboard/Dashboard'
import Agenda from './pages/Agenda/Agenda'
import Clientes from './pages/Clientes/Clientes'
import Servicos from './pages/Servicos/Servicos'
import Financeiro from './pages/Financeiro/Financeiro'
import Configuracoes from './pages/Configuracoes/Configuracoes'
import SuperAdmin from './pages/SuperAdmin/SuperAdmin'
import Portfolio from './pages/Portfolio/Portfolio'
import ClientBookingPage from './pwa/ClientBookingPage'
import CancelamentoRapido from './pwa/CancelamentoRapido'

/**
 * Rota protegida — redireciona para /login se não autenticado.
 * ⚠️ Para desenvolvimento sem Firebase configurado, defina VITE_DEV_BYPASS_AUTH=true no .env
 */
function RotaProtegida({ children }) {
  const { user } = useAuth()
  const bypass = import.meta.env.VITE_DEV_BYPASS_AUTH === 'true'
  if (!user && !bypass) return <Navigate to="/login" replace />
  return children
}

/**
 * Guarda de rota baseado no papel simulado.
 * Ouve o evento 'storage' para atualizar quando o UserProfileSwitcher for usado.
 */
function RoleGuard({ allowedRoles, fallbackPath = '/agenda', children }) {
  const [activeRole, setActiveRole] = React.useState(
    () => localStorage.getItem('ups_active_role') || 'proprietario'
  )
  
  React.useEffect(() => {
    const handler = () => setActiveRole(localStorage.getItem('ups_active_role') || 'proprietario')
    window.addEventListener('storage', handler)
    return () => window.removeEventListener('storage', handler)
  }, [])

  if (!allowedRoles.includes(activeRole)) {
    return <Navigate to={fallbackPath} replace />
  }
  
  return children
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <DadosProvider>
          <Routes>
            {/* Pública */}
            <Route path="/login" element={<Login />} />
            <Route path="/agendar" element={<ClientBookingPage />} />
            <Route path="/cancelar" element={<CancelamentoRapido />} />

            {/* Protegidas */}
            <Route
              element={
                <RotaProtegida>
                  <AppLayout />
                </RotaProtegida>
              }
            >
              <Route path="/dashboard" element={<RoleGuard allowedRoles={['proprietario', 'super_admin']}><Dashboard /></RoleGuard>} />
              <Route path="/agenda" element={<Agenda />} />
              <Route path="/clientes" element={<Clientes />} />
              <Route path="/portfolio" element={<Portfolio />} />
              <Route path="/servicos" element={<RoleGuard allowedRoles={['proprietario', 'super_admin']}><Servicos /></RoleGuard>} />
              <Route path="/financeiro" element={<RoleGuard allowedRoles={['proprietario', 'super_admin']}><Financeiro /></RoleGuard>} />
              <Route path="/configuracoes" element={<RoleGuard allowedRoles={['proprietario', 'super_admin']}><Configuracoes /></RoleGuard>} />
              <Route path="/super-admin"   element={<RoleGuard allowedRoles={['super_admin']}><SuperAdmin /></RoleGuard>} />
            </Route>

            {/* Redirect padrão */}
            <Route path="*" element={<RoleGuard allowedRoles={['proprietario', 'super_admin']} fallbackPath="/agenda"><Navigate to="/dashboard" replace /></RoleGuard>} />
          </Routes>
        </DadosProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}
