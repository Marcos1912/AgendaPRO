// src/components/layout/UserProfileSwitcher.jsx
// Componente de perfil de usuário com dropdown "User Switcher" para modo dev/portfólio
import React, { useState, useRef, useEffect } from 'react'
import './UserProfileSwitcher.css'

// ── Perfis disponíveis para demo ──
const PERFIS = [
  {
    id: 'super_admin',
    icon: '👑',
    label: 'Super Admin',
    sublabel: 'Gestor do SaaS',
    iniciais: 'SA',
    gradient: 'linear-gradient(135deg, #f59e0b, #ef4444)',
    badgeColor: '#f59e0b',
  },
  {
    id: 'proprietario',
    icon: '💼',
    label: 'Proprietário',
    sublabel: 'Dono da Barbearia',
    iniciais: 'PR',
    gradient: 'linear-gradient(135deg, #8b5cf6, #06b6d4)',
    badgeColor: '#8b5cf6',
  },
  {
    id: 'barbeiro',
    icon: '✂️',
    label: 'Barbeiro',
    sublabel: 'Funcionário',
    iniciais: 'BR',
    gradient: 'linear-gradient(135deg, #10b981, #3b82f6)',
    badgeColor: '#10b981',
  },
]

export default function UserProfileSwitcher() {
  const [perfilAtivo, setPerfilAtivo] = useState(PERFIS[1]) // Proprietário por padrão
  const [open, setOpen]               = useState(false)
  const [switching, setSwitching]     = useState(false) // micro-animação de troca
  const wrapperRef                    = useRef(null)

  // Fecha ao clicar fora
  useEffect(() => {
    function handleClickOutside(e) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Fecha com Escape
  useEffect(() => {
    function handleKey(e) {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [])

  function handleSelecionarPerfil(perfil) {
    if (perfil.id === perfilAtivo.id) { setOpen(false); return }
    setSwitching(true)
    setTimeout(() => {
      setPerfilAtivo(perfil)
      // Persiste para que o AppLayout leia e mostre/esconda o item de SA
      localStorage.setItem('ups_active_role', perfil.id)
      // Força re-render do layout via storage event (mesmo tab)
      window.dispatchEvent(new Event('storage'))
      setSwitching(false)
      setOpen(false)
    }, 280)
  }

  return (
    <div className="ups-wrapper" ref={wrapperRef}>

      {/* ── Dropdown ── */}
      {open && (
        <div className="ups-dropdown" role="menu" aria-label="Alternar perfil de usuário">
          <div className="ups-dropdown__header">
            <span className="ups-dropdown__title">Alternar Visão</span>
            <span className="ups-dropdown__badge">Modo Dev</span>
          </div>

          <div className="ups-dropdown__list">
            {PERFIS.map(p => (
              <button
                key={p.id}
                role="menuitem"
                className={`ups-option ${p.id === perfilAtivo.id ? 'ups-option--active' : ''}`}
                onClick={() => handleSelecionarPerfil(p)}
              >
                {/* Avatar miniatura */}
                <div
                  className="ups-option__avatar"
                  style={{ background: p.gradient }}
                >
                  {p.icon}
                </div>

                {/* Info */}
                <div className="ups-option__info">
                  <span className="ups-option__label">{p.label}</span>
                  <span className="ups-option__sublabel">{p.sublabel}</span>
                </div>

                {/* Check ativo */}
                {p.id === perfilAtivo.id && (
                  <span className="ups-option__check">✓</span>
                )}
              </button>
            ))}
          </div>

          <div className="ups-dropdown__footer">
            <span>🔐 Modo demonstração ativo</span>
          </div>
        </div>
      )}

      {/* ── Trigger: perfil atual ── */}
      <button
        className={`ups-trigger ${open ? 'ups-trigger--open' : ''} ${switching ? 'ups-trigger--switching' : ''}`}
        onClick={() => setOpen(prev => !prev)}
        aria-haspopup="true"
        aria-expanded={open}
        title="Alternar perfil de usuário"
      >
        {/* Avatar */}
        <div
          className="ups-trigger__avatar"
          style={{ background: perfilAtivo.gradient }}
        >
          <span className={switching ? 'ups-avatar-spin' : ''}>
            {perfilAtivo.iniciais}
          </span>
        </div>

        {/* Nome e role */}
        <div className={`ups-trigger__info ${switching ? 'ups-info-fade' : ''}`}>
          <strong className="ups-trigger__name">{perfilAtivo.label}</strong>
          <span
            className="ups-trigger__role"
            style={{ color: perfilAtivo.badgeColor }}
          >
            {perfilAtivo.icon} {perfilAtivo.sublabel}
          </span>
        </div>

        {/* Chevron */}
        <span className={`ups-trigger__chevron ${open ? 'ups-trigger__chevron--up' : ''}`}>
          ‹
        </span>
      </button>
    </div>
  )
}
