// src/pages/Servicos/Servicos.jsx
import React, { useState } from 'react'
import { useDados } from '../../context/DadosContext'

// ── Hook de role ──
function useRole() {
  return localStorage.getItem('ups_active_role') || 'proprietario'
}

// ── Planos SaaS mock para SUPER_ADMIN ──
const PLANOS_SAAS = [
  {
    id: 'plan-starter',
    nome: 'Starter',
    icone: '🟢',
    descricao: 'Para barbearias que estão começando',
    limite_barbeiros: 2,
    limite_agendamentos: 200,
    preco: 47,
    destaques: ['Agenda online', '1 integração WhatsApp', 'Relatórios básicos'],
    cor: 'linear-gradient(135deg,#10b981,#3b82f6)',
  },
  {
    id: 'plan-pro',
    nome: 'Pro',
    icone: '⭐',
    descricao: 'Para barbearias em crescimento',
    limite_barbeiros: 5,
    limite_agendamentos: 1000,
    preco: 97,
    destaques: ['Tudo do Starter', 'n8n Webhooks', 'Gamificação de Fidelidade', 'Dashboard avançado'],
    cor: 'linear-gradient(135deg,#8b5cf6,#06b6d4)',
  },
  {
    id: 'plan-premium',
    nome: 'Premium',
    icone: '👑',
    descricao: 'Rede de barbearias e franquias',
    limite_barbeiros: 20,
    limite_agendamentos: null, // ilimitado
    preco: 197,
    destaques: ['Tudo do Pro', 'Multi-unidade', 'API própria', 'Suporte prioritário', 'White-label'],
    cor: 'linear-gradient(135deg,#f59e0b,#ef4444)',
  },
]

export default function Servicos() {
  const role = useRole()
  const isSA = role === 'super_admin'

  const { servicos, criarServico, atualizarServico, excluirServico } = useDados()
  const [modal, setModal] = useState(null) // null | 'criar' | servico
  const [form, setForm]   = useState({ nome: '', duracao: 30, preco: 0 })

  // ── Estado para edição de plano (SA) ──
  const [planosState, setPlanosState] = useState(PLANOS_SAAS)
  const [modalPlano, setModalPlano]   = useState(null) // null | plano obj

  // ─────── Handlers OWNER ───────
  function abrirCriar() {
    setForm({ nome: '', duracao: 30, preco: 0 })
    setModal('criar')
  }

  function abrirEditar(s) {
    setForm({ nome: s.nome, duracao: s.duracao, preco: s.preco })
    setModal(s)
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (modal === 'criar') {
      criarServico({ ...form, preco: Number(form.preco), duracao: Number(form.duracao) })
    } else {
      atualizarServico(modal.id, { ...form, preco: Number(form.preco), duracao: Number(form.duracao) })
    }
    setModal(null)
  }

  // ─────── Handlers SUPER_ADMIN ───────
  function abrirEditarPlano(p) {
    setModalPlano({ ...p })
  }

  function handleSalvarPlano(e) {
    e.preventDefault()
    setPlanosState(prev => prev.map(p => p.id === modalPlano.id ? modalPlano : p))
    setModalPlano(null)
  }

  function excluirPlano(id) {
    setPlanosState(prev => prev.filter(p => p.id !== id))
  }

  // ══════════════════════════════════════════
  // RENDER: SUPER_ADMIN — Planos de Assinatura
  // ══════════════════════════════════════════
  if (isSA) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h2 style={{ fontSize: '1rem', fontWeight: 700 }}>💳 Planos de Assinatura (Tiers)</h2>
            <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 4 }}>
              Gerencie os planos disponíveis para os tenants do SaaS
            </p>
          </div>
          <button className="btn btn-primary btn-sm" onClick={() => setModalPlano({
            id: `plan-novo-${Date.now()}`,
            nome: '', icone: '🆕', descricao: '', limite_barbeiros: 1,
            limite_agendamentos: 100, preco: 0, destaques: [], cor: 'linear-gradient(135deg,#8b5cf6,#06b6d4)'
          })}>
            ➕ Novo Plano
          </button>
        </div>

        {/* Grid de planos */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 20 }}>
          {planosState.map(p => (
            <div key={p.id} className="card" style={{
              cursor: 'default',
              position: 'relative',
              overflow: 'hidden',
              borderColor: 'rgba(255,255,255,0.08)',
            }}>
              {/* Top accent bar */}
              <div style={{
                position: 'absolute', top: 0, left: 0, right: 0, height: 3,
                background: p.cor, borderRadius: '12px 12px 0 0',
              }} />

              {/* Header do plano */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', paddingTop: 8 }}>
                <div>
                  <div style={{
                    fontSize: '1.4rem', fontWeight: 900,
                    background: p.cor,
                    WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                  }}>
                    {p.icone} {p.nome}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 3 }}>
                    {p.descricao}
                  </div>
                </div>
                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                  <div style={{
                    fontSize: '1.5rem', fontWeight: 800,
                    background: p.cor,
                    WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                  }}>
                    R$ {p.preco}
                  </div>
                  <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>/mês</div>
                </div>
              </div>

              {/* Divider */}
              <div style={{ height: 1, background: 'var(--border)', margin: '14px 0' }} />

              {/* Limites */}
              <div style={{ display: 'flex', gap: 16, marginBottom: 14 }}>
                <div style={{ flex: 1, textAlign: 'center', padding: '8px 0', background: 'var(--bg-primary)', borderRadius: 8 }}>
                  <div style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                    {p.limite_barbeiros}
                  </div>
                  <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>barbeiros</div>
                </div>
                <div style={{ flex: 1, textAlign: 'center', padding: '8px 0', background: 'var(--bg-primary)', borderRadius: 8 }}>
                  <div style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                    {p.limite_agendamentos ? p.limite_agendamentos.toLocaleString('pt-BR') : '∞'}
                  </div>
                  <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>agendamentos/mês</div>
                </div>
              </div>

              {/* Destaques */}
              <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 5, marginBottom: 16 }}>
                {(p.destaques || []).map((d, i) => (
                  <li key={i} style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', display: 'flex', gap: 6 }}>
                    <span style={{ color: '#10b981', flexShrink: 0 }}>✓</span>{d}
                  </li>
                ))}
              </ul>

              {/* Ações */}
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn btn-secondary btn-sm" onClick={() => abrirEditarPlano(p)}>✏️ Editar</button>
                <button className="btn btn-danger btn-sm" onClick={() => excluirPlano(p.id)}>🗑️ Excluir</button>
              </div>
            </div>
          ))}
        </div>

        {/* Modal editar plano */}
        {modalPlano && (
          <div className="modal-overlay" onClick={() => setModalPlano(null)}>
            <div className="modal" onClick={e => e.stopPropagation()}>
              <div className="modal-header">
                <h2>{modalPlano.nome ? `✏️ Editar: ${modalPlano.nome}` : '➕ Novo Plano'}</h2>
                <button onClick={() => setModalPlano(null)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', fontSize: '1.2rem', cursor: 'pointer' }}>✕</button>
              </div>
              <form onSubmit={handleSalvarPlano}>
                <div className="modal-body">
                  <div className="input-group">
                    <label>Nome do Plano *</label>
                    <input className="input" placeholder="Ex: Premium" value={modalPlano.nome}
                      onChange={e => setModalPlano(p => ({ ...p, nome: e.target.value }))} required />
                  </div>
                  <div className="input-group">
                    <label>Descrição</label>
                    <input className="input" placeholder="Ex: Para redes de barbearias" value={modalPlano.descricao}
                      onChange={e => setModalPlano(p => ({ ...p, descricao: e.target.value }))} />
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                    <div className="input-group">
                      <label>Limite de Barbeiros *</label>
                      <input className="input" type="number" min="1" value={modalPlano.limite_barbeiros}
                        onChange={e => setModalPlano(p => ({ ...p, limite_barbeiros: Number(e.target.value) }))} required />
                    </div>
                    <div className="input-group">
                      <label>Preço Mensal (R$) *</label>
                      <input className="input" type="number" min="0" value={modalPlano.preco}
                        onChange={e => setModalPlano(p => ({ ...p, preco: Number(e.target.value) }))} required />
                    </div>
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={() => setModalPlano(null)}>Cancelar</button>
                  <button type="submit" className="btn btn-primary">Salvar Plano</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    )
  }

  // ══════════════════════════════════════════
  // RENDER: OWNER — Serviços da Barbearia
  // ══════════════════════════════════════════
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ fontSize: '1rem', fontWeight: 700 }}>Serviços Cadastrados</h2>
        <button className="btn btn-primary btn-sm" onClick={abrirCriar}>➕ Novo Serviço</button>
      </div>

      {/* Grid de cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 16 }}>
        {servicos.map(s => (
          <div key={s.id} className="card" style={{ cursor: 'pointer' }} onClick={() => abrirEditar(s)}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: 4 }}>✂️ {s.nome}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>⏱ {s.duracao} minutos</div>
              </div>
              <div style={{
                fontSize: '1.1rem', fontWeight: 800,
                background: 'var(--gradient-main)',
                WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}>
                R$ {s.preco}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
              <button className="btn btn-secondary btn-sm" onClick={(e) => { e.stopPropagation(); abrirEditar(s) }}>Editar</button>
              <button className="btn btn-danger btn-sm" onClick={(e) => { e.stopPropagation(); excluirServico(s.id) }}>Excluir</button>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {modal && (
        <div className="modal-overlay" onClick={() => setModal(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{modal === 'criar' ? '➕ Novo Serviço' : '✏️ Editar Serviço'}</h2>
              <button onClick={() => setModal(null)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', fontSize: '1.2rem', cursor: 'pointer' }}>✕</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="input-group">
                  <label>Nome do Serviço *</label>
                  <input className="input" placeholder="Ex: Corte Masculino" value={form.nome} onChange={e => setForm(p => ({ ...p, nome: e.target.value }))} required />
                </div>
                <div className="input-group">
                  <label>Duração (minutos) *</label>
                  <input className="input" type="number" min="5" step="5" value={form.duracao} onChange={e => setForm(p => ({ ...p, duracao: e.target.value }))} required />
                </div>
                <div className="input-group">
                  <label>Preço (R$) *</label>
                  <input className="input" type="number" min="0" step="0.01" value={form.preco} onChange={e => setForm(p => ({ ...p, preco: e.target.value }))} required />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setModal(null)}>Cancelar</button>
                <button type="submit" className="btn btn-primary">Salvar</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
