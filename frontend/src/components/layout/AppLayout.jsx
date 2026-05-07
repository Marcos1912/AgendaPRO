// src/components/layout/AppLayout.jsx
import React, { useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import UserProfileSwitcher from './UserProfileSwitcher'
import './AppLayout.css'

const NAV_ITEMS = [
  { label: 'MENU' },
  { path: '/dashboard',     icon: '📊', label: 'Dashboard' },
  { path: '/agenda',        icon: '📅', label: 'Agenda' },
  { path: '/clientes',     icon: '👤', label: 'Clientes' },
  { path: '/servicos',     icon: '✂️', label: 'Serviços' },
  { path: '/portfolio',    icon: '📸', label: 'Portfólio' },
  { label: 'GESTÃO' },
  { path: '/financeiro',   icon: '💰', label: 'Financeiro' },
  { path: '/configuracoes',icon: '⚙️', label: 'Configurações' },
]

const NAV_ITEMS_SA = [
  { label: 'SISTEMA' },
  { path: '/super-admin', icon: '🛡️', label: 'Infra SaaS', saOnly: true },
]

const TITULOS = {
  '/dashboard':   'Dashboard',
  '/agenda':      'Agenda',
  '/clientes':    'Clientes',
  '/servicos':    'Serviços',
  '/portfolio':   'Portfólio de Cortes',
  '/financeiro':  'Financeiro',
  '/configuracoes': 'Configurações',
  '/super-admin': 'Gestão de Infraestrutura',
}

export default function AppLayout() {
  const { user, logout } = useAuth()
  const location = useLocation()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  // Lê e reage reativamente ao perfil ativo do UserProfileSwitcher
  const [activeRole, setActiveRole] = useState(
    () => localStorage.getItem('ups_active_role') || 'proprietario'
  )
  React.useEffect(() => {
    const handler = () => setActiveRole(localStorage.getItem('ups_active_role') || 'proprietario')
    window.addEventListener('storage', handler)
    return () => window.removeEventListener('storage', handler)
  }, [])
  const isSuperAdmin = activeRole === 'super_admin'

  const titulo = TITULOS[location.pathname] || 'AgendaPro'
  const hoje = new Date().toLocaleDateString('pt-BR', {
    weekday: 'long', day: '2-digit', month: 'long', year: 'numeric'
  })

  const iniciais = user?.displayName
    ? user.displayName.split(' ').map(p => p[0]).join('').slice(0, 2).toUpperCase()
    : user?.email?.slice(0, 2).toUpperCase() || 'AP'

  return (
    <div className="app-layout">
      {/* Overlay mobile */}
      {sidebarOpen && (
        <div
          style={{
            position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)',
            zIndex: 199, display: 'none'
          }}
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">📅</div>
          <span>AgendaPro</span>
        </div>

        <nav className="sidebar-nav">
          {NAV_ITEMS.filter(item => {
            if (activeRole === 'barbeiro') {
              // Barbeiro vê apenas MENU, Agenda, Clientes e Portfólio
              return ['MENU', '/agenda', '/clientes', '/portfolio'].includes(item.path || item.label)
            }
            if (activeRole === 'super_admin' && item.path === '/portfolio') {
              return false
            }
            return true
          }).map((item, i) => {
            if (!item.path) {
              return <div key={i} className="sidebar-section-label">{item.label}</div>
            }
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                onClick={() => setSidebarOpen(false)}
              >
                <span className="nav-item-icon">{item.icon}</span>
                {item.label}
              </NavLink>
            )
          })}

          {/* Item exclusivo Super Admin */}
          {isSuperAdmin && NAV_ITEMS_SA.map((item, i) => {
            if (!item.path) {
              return <div key={`sa-${i}`} className="sidebar-section-label sidebar-section-label--sa">{item.label}</div>
            }
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) => `nav-item nav-item--sa ${isActive ? 'active' : ''}`}
                onClick={() => setSidebarOpen(false)}
              >
                <span className="nav-item-icon">{item.icon}</span>
                {item.label}
              </NavLink>
            )
          })}
        </nav>

        <div className="sidebar-footer">
          <UserProfileSwitcher />
        </div>
      </aside>

      {/* Main */}
      <main className="main-content">
        <header className="topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button className="mobile-menu-btn" onClick={() => setSidebarOpen(!sidebarOpen)}>
              ☰
            </button>
            <h1 className="topbar-title">{titulo}</h1>
          </div>
          <div className="topbar-right">
            <span className="topbar-date">{hoje}</span>
          </div>
        </header>

        <div className="page-content">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
