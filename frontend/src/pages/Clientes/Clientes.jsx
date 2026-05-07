// src/pages/Clientes/Clientes.jsx
import React, { useState, useMemo, useCallback, useRef } from 'react'
import confetti from 'canvas-confetti'
import { useDados } from '../../context/DadosContext'
import './Clientes.css'

// ── Hook de role (lê do mesmo localStorage do UserProfileSwitcher) ──
function useRole() {
  const [role, setRole] = React.useState(() => localStorage.getItem('ups_active_role') || 'proprietario')
  React.useEffect(() => {
    const handler = () => setRole(localStorage.getItem('ups_active_role') || 'proprietario')
    window.addEventListener('storage', handler)
    return () => window.removeEventListener('storage', handler)
  }, [])
  return role
}

// ── Mock de tenants para a visão SUPER_ADMIN ──
const TENANTS_MOCK = [
  { id: 't1', nome: 'Barbearia AgendaPro (Demo)', proprietario: 'Carlos Mendes', plano: 'Pro', pagamento: 'em_dia', mrr: 97 },
  { id: 't2', nome: 'Barber King — Centro', proprietario: 'João Almeida', plano: 'Starter', pagamento: 'em_dia', mrr: 47 },
  { id: 't3', nome: 'Studio Hair & Beard', proprietario: 'Rafael Torres', plano: 'Pro', pagamento: 'inadimplente', mrr: 0 },
  { id: 't4', nome: 'Barbearia do João', proprietario: 'João Ferreira', plano: 'Starter', pagamento: 'em_dia', mrr: 47 },
  { id: 't5', nome: 'MasterCut Premium', proprietario: 'André Lima', plano: 'Pro', pagamento: 'em_dia', mrr: 97 },
  { id: 't6', nome: 'Old School Barber', proprietario: 'Lucas Carvalho', plano: 'Starter', pagamento: 'inadimplente', mrr: 0 },
]

// ── Limiar VIP (R$) ──
const VIP_THRESHOLD = 500

// ── Meta de cortes para o programa de fidelidade ──
const META_CORTES = 10

// ─────────────────────────────────────────────────
// Utilitários
// ─────────────────────────────────────────────────

/** Formata telefone para o padrão BR: (XX) 9XXXX-XXXX */
function formatarTelefone(raw = '') {
  const d = raw.replace(/\D/g, '').slice(0, 11)
  if (d.length === 11)
    return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`
  if (d.length === 10)
    return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`
  return raw // fallback sem máscara
}

/** Iniciais de duas letras para avatars */
function getIniciais(nome = '') {
  return nome.split(' ').map(p => p[0]).join('').slice(0, 2).toUpperCase()
}

// ─────────────────────────────────────────────────
// Sub-componente: ProgressBar de Fidelidade
// ─────────────────────────────────────────────────
function FidelidadeBar({ cortes, meta = META_CORTES }) {
  const pct = Math.min((cortes / meta) * 100, 100)
  const maxed = cortes >= meta
  const quase = pct >= 70 && !maxed // entre 70–99 % → destaque âmbar

  return (
    <div className="fidelidade-cell">
      {/* Texto cortes/meta */}
      <span className={`fidelidade-label ${maxed ? 'fidelidade-label--gold' : ''}`}>
        {cortes}/{meta}
      </span>

      {/* Barra de progresso */}
      <div className="fidelidade-track">
        <div
          className={`fidelidade-fill ${maxed ? 'fidelidade-fill--gold' :
            quase ? 'fidelidade-fill--amber' :
              'fidelidade-fill--default'
            }`}
          style={{ width: `${pct}%` }}
        />
      </div>

      {/* Tag especial se atingiu a meta */}
      {maxed && (
        <span className="fidelidade-premio">🏆 Resgatar</span>
      )}
    </div>
  )
}

// ─────────────────────────────────────────────────
// Componente principal
// ─────────────────────────────────────────────────
// ─────────────────────────────────────────────────
// Simulação de chamada ao servidor (mock async)
// ─────────────────────────────────────────────────
function simularResgate() {
  return new Promise((resolve) => setTimeout(resolve, 1800))
}

export default function Clientes() {
  const role = useRole()
  const isSA = role === 'super_admin'
  const { clientes, agendamentos, criarCliente, atualizarCliente } = useDados()

  const [busca, setBusca] = useState('')
  const [modalNovo, setModalNovo] = useState(false)
  const [detalhe, setDetalhe] = useState(null)
  const [novoForm, setNovoForm] = useState({ nome: '', telefone: '', email: '' })
  // ── Estado do resgate ──
  const [resgatando, setResgatando] = useState(false) // loading
  const [toast, setToast] = useState(null)  // { msg, tipo }

  // ── Disparo de confetes (canvas-confetti) ──
  const dispararConfetti = useCallback(() => {
    const burst = (origin) =>
      confetti({
        particleCount: 120,
        spread: 80,
        origin,
        colors: ['#8b5cf6', '#06b6d4', '#eab308', '#10b981', '#f43f5e'],
        startVelocity: 45,
        gravity: 0.9,
        ticks: 250,
      })
    burst({ x: 0.3, y: 0.6 })
    burst({ x: 0.7, y: 0.6 })
  }, [])

  // ── Handler principal do resgate ──
  async function handleResgate(clienteId, clienteNome) {
    if (resgatando) return
    setResgatando(true)
    try {
      await simularResgate() // ← trocar por fetch real quando houver API
      dispararConfetti()
      // Reinicia pontos no contexto
      atualizarCliente(clienteId, { cortes: 0 })
      // Fecha modal e exibe toast
      setDetalhe(null)
      setToast({
        msg: `Resgate concluído! Pontos reiniciados e ${clienteNome} notificada via WhatsApp.`,
        tipo: 'sucesso',
      })
      setTimeout(() => setToast(null), 5000)
    } catch {
      setToast({ msg: 'Erro ao processar resgate. Tente novamente.', tipo: 'erro' })
      setTimeout(() => setToast(null), 4000)
    } finally {
      setResgatando(false)
    }
  }

  // ── Enriquece cada cliente com cortes ──
  // Usa o campo `cortes` do mock se existir; senão conta nos agendamentos.
  const clientesEnriquecidos = useMemo(() => {
    return clientes.map(c => {
      const cortes = c.cortes != null
        ? c.cortes
        : agendamentos.filter(
          a => a.clienteId === c.id && (a.status === 'concluido' || a.status === 'confirmado' || a.status === 'agendado')
        ).length
      return { ...c, cortes }
    })
  }, [clientes, agendamentos])

  const filtrados = useMemo(() => {
    if (!busca) return clientesEnriquecidos
    const t = busca.toLowerCase()
    return clientesEnriquecidos.filter(c =>
      c.nome.toLowerCase().includes(t) || c.telefone.includes(t)
    )
  }, [busca, clientesEnriquecidos])

  function handleCriar(e) {
    e.preventDefault()
    criarCliente(novoForm)
    setNovoForm({ nome: '', telefone: '', email: '' })
    setModalNovo(false)
  }

  function getHistorico(clienteId) {
    return agendamentos
      .filter(a => a.clienteId === clienteId)
      .sort((a, b) => b.dataHora.localeCompare(a.dataHora))
  }

  const clienteDetalhe = detalhe ? clientesEnriquecidos.find(c => c.id === detalhe) : null
  const historico = detalhe ? getHistorico(detalhe) : []

  return (
    <div className="clientes-page">

      {/* ── Toolbar ── */}
      <div className="clientes-toolbar">
        <div className="clientes-search">
          <input
            className="input"
            placeholder={isSA ? '🔍 Buscar barbearia ou proprietário...' : '🔍 Buscar por nome ou telefone...'}
            value={busca}
            onChange={e => setBusca(e.target.value)}
          />
        </div>
        <button className="btn btn-primary btn-sm" onClick={() => setModalNovo(true)}>
          {isSA ? '➕ Nova Barbearia' : '➕ Novo Cliente'}
        </button>
      </div>

      {/* ── Tabela CRM ── */}
      <div className="clientes-table-wrapper">
        <table className="clientes-table">
          <thead>
            <tr>
              {isSA ? (
                <>
                  <th>Nome da Barbearia</th>
                  <th>Proprietário</th>
                  <th>Plano Ativo</th>
                  <th>MRR</th>
                  <th>Status de Pagamento</th>
                </>
              ) : (
                <>
                  <th>Nome</th>
                  <th>Telefone</th>
                  {role !== 'barbeiro' && <th>Última Visita</th>}
                  {role !== 'barbeiro' && <th>Total Gasto</th>}
                  <th>Fidelidade</th>
                </>
              )}
            </tr>
          </thead>
          <tbody>
            {/* ── SUPER_ADMIN: linhas de tenants ── */}
            {isSA ? (
              TENANTS_MOCK.filter(t =>
                !busca ||
                t.nome.toLowerCase().includes(busca.toLowerCase()) ||
                t.proprietario.toLowerCase().includes(busca.toLowerCase())
              ).map(t => {
                const emDia = t.pagamento === 'em_dia'
                return (
                  <tr key={t.id} className="clientes-table__row" title="Ver detalhes do tenant">
                    {/* Nome da Barbearia */}
                    <td>
                      <div className="cliente-nome-cell">
                        <div className="cliente-avatar-sm" style={{
                          background: t.plano === 'Pro'
                            ? 'linear-gradient(135deg,#8b5cf6,#06b6d4)'
                            : 'linear-gradient(135deg,#10b981,#3b82f6)'
                        }}>
                          {t.nome.slice(0, 2).toUpperCase()}
                        </div>
                        <span className="cliente-nome">{t.nome}</span>
                      </div>
                    </td>
                    {/* Proprietário */}
                    <td style={{ color: 'var(--text-secondary)' }}>{t.proprietario}</td>
                    {/* Plano */}
                    <td>
                      <span className={`sa-plan-pill sa-plan-pill--${t.plano.toLowerCase()}`}>
                        {t.plano === 'Pro' ? '⭐ Pro' : '🟢 Starter'}
                      </span>
                    </td>
                    {/* MRR */}
                    <td>
                      <span className="cliente-gasto" style={{ color: emDia ? 'var(--status-confirmado)' : 'var(--text-muted)' }}>
                        {t.mrr > 0 ? `R$ ${t.mrr}/mês` : '—'}
                      </span>
                    </td>
                    {/* Status Pagamento */}
                    <td>
                      <span className={`sa-pay-badge ${emDia ? 'sa-pay-badge--ok' : 'sa-pay-badge--err'}`}>
                        {emDia ? '✅ Em dia' : '🔴 Inadimplente'}
                      </span>
                    </td>
                  </tr>
                )
              })
            ) : (
              /* ── OWNER: linhas normais de clientes ── */
              filtrados.map(c => {
                const isVip = c.totalGasto > VIP_THRESHOLD
                const maxed = c.cortes >= META_CORTES
                return (
                  <tr
                    key={c.id}
                    className={`clientes-table__row ${maxed ? 'clientes-table__row--premio' : ''}`}
                    onClick={() => setDetalhe(c.id)}
                    title="Ver perfil completo"
                  >
                    {/* Nome + badge VIP */}
                    <td>
                      <div className="cliente-nome-cell">
                        <div className="cliente-avatar-sm">
                          {getIniciais(c.nome)}
                        </div>
                        <span className="cliente-nome">
                          {c.nome}
                        </span>
                        {isVip && (
                          <span className="badge-vip" title="Cliente VIP — gastou mais de R$ 500">
                            👑
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Telefone mascarado */}
                    <td className="clientes-table__tel">
                      {formatarTelefone(c.telefone)}
                    </td>

                    {/* Última visita */}
                    {role !== 'barbeiro' && (
                      <td className="clientes-table__date">
                        {c.ultimaVisita
                          ? new Date(c.ultimaVisita + 'T12:00').toLocaleDateString('pt-BR')
                          : '—'}
                      </td>
                    )}

                    {/* Total gasto */}
                    {role !== 'barbeiro' && (
                      <td>
                        <span className={`cliente-gasto ${isVip ? 'cliente-gasto--vip' : ''}`}>
                          R$ {c.totalGasto?.toFixed(0) ?? '0'}
                        </span>
                      </td>
                    )}

                    {/* Fidelidade */}
                    <td onClick={e => e.stopPropagation()}>
                      <FidelidadeBar cortes={c.cortes} />
                    </td>
                  </tr>
                )
              })
            )}

            {filtrados.length === 0 && !isSA && (
              <tr>
                <td colSpan="5" className="clientes-table__empty">
                  Nenhum cliente encontrado.
                </td>
              </tr>
            )}
            {/* fecha ternário isSA */}

          </tbody>
        </table>
      </div>

      {/* ── Modal: Novo Cliente / Nova Barbearia ── */}
      {modalNovo && (
        <div className="modal-overlay" onClick={() => setModalNovo(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{isSA ? '🏪 Cadastrar Nova Barbearia (Tenant)' : '➕ Novo Cliente'}</h2>
              <button onClick={() => setModalNovo(false)} style={{ background:'none',border:'none',color:'var(--text-muted)',fontSize:'1.2rem',cursor:'pointer' }}>✕</button>
            </div>
            <form onSubmit={handleCriar}>
              <div className="modal-body">
                {isSA ? (
                  /* ── SA: campos B2B ── */
                  <>
                    <div className="input-group">
                      <label>Nome da Barbearia *</label>
                      <input className="input" placeholder="Ex: Barbearia São Paulo Centro"
                        value={novoForm.nomeBarbearia || ''}
                        onChange={e => setNovoForm(p => ({ ...p, nomeBarbearia: e.target.value }))} required />
                    </div>
                    <div className="input-group">
                      <label>Nome do Proprietário *</label>
                      <input className="input" placeholder="Nome completo"
                        value={novoForm.nomeProprietario || ''}
                        onChange={e => setNovoForm(p => ({ ...p, nomeProprietario: e.target.value }))} required />
                    </div>
                    <div className="input-group">
                      <label>WhatsApp do Proprietário *</label>
                      <input className="input" placeholder="(11) 99999-0000"
                        value={novoForm.telefone || ''}
                        onChange={e => {
                          let v = e.target.value.replace(/\D/g,'').slice(0,11)
                          if (v.length > 6) v = `(${v.slice(0,2)}) ${v.slice(2,7)}-${v.slice(7)}`
                          else if (v.length > 2) v = `(${v.slice(0,2)}) ${v.slice(2)}`
                          else if (v.length > 0) v = `(${v}`
                          setNovoForm(p => ({ ...p, telefone: v }))
                        }} required />
                    </div>
                    <div className="input-group">
                      <label>E-mail de Login</label>
                      <input className="input" type="email" placeholder="proprietario@barbearia.com"
                        value={novoForm.email || ''}
                        onChange={e => setNovoForm(p => ({ ...p, email: e.target.value }))} />
                    </div>
                    <div className="input-group">
                      <label>Plano de Assinatura *</label>
                      <select className="input" value={novoForm.plano || 'Starter'}
                        onChange={e => setNovoForm(p => ({ ...p, plano: e.target.value }))} required style={{ cursor:'pointer' }}>
                        <option value="Starter">🟢 Starter — R$ 47/mês (até 2 barbeiros)</option>
                        <option value="Pro">⭐ Pro — R$ 97/mês (até 5 barbeiros)</option>
                        <option value="Premium">👑 Premium — R$ 197/mês (ilimitado)</option>
                      </select>
                    </div>
                  </>
                ) : (
                  /* ── Owner: campos cliente ── */
                  <>
                    <div className="input-group">
                      <label>Nome *</label>
                      <input className="input" placeholder="Nome completo" value={novoForm.nome || ''}
                        onChange={e => setNovoForm(p => ({ ...p, nome: e.target.value }))} required />
                    </div>
                    <div className="input-group">
                      <label>Telefone (WhatsApp) *</label>
                      <input className="input" placeholder="(11) 99999-0000" value={novoForm.telefone || ''}
                        onChange={e => setNovoForm(p => ({ ...p, telefone: e.target.value }))} required />
                    </div>
                    <div className="input-group">
                      <label>E-mail</label>
                      <input className="input" type="email" placeholder="email@exemplo.com" value={novoForm.email || ''}
                        onChange={e => setNovoForm(p => ({ ...p, email: e.target.value }))} />
                    </div>
                  </>
                )}
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setModalNovo(false)}>Cancelar</button>
                <button type="submit" className="btn btn-primary">
                  {isSA ? '🏪 Criar Tenant' : 'Salvar Cliente'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Modal: Perfil do Cliente ── */}
      {clienteDetalhe && (
        <div className="modal-overlay" onClick={() => setDetalhe(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>
                👤 {clienteDetalhe.nome}
                {clienteDetalhe.totalGasto > VIP_THRESHOLD && (
                  <span className="badge-vip badge-vip--lg" title="VIP">👑</span>
                )}
              </h2>
              <button
                onClick={() => setDetalhe(null)}
                style={{ background: 'none', border: 'none', color: 'var(--text-muted)', fontSize: '1.2rem', cursor: 'pointer' }}
              >✕</button>
            </div>
            <div className="modal-body">
              <div className="cliente-detalhe-header">
                <div className="cliente-avatar-lg">{getIniciais(clienteDetalhe.nome)}</div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '1rem' }}>{clienteDetalhe.nome}</div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                    📱 {formatarTelefone(clienteDetalhe.telefone)}
                  </div>
                  {clienteDetalhe.email && (
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>📧 {clienteDetalhe.email}</div>
                  )}
                </div>
              </div>

              {/* Fidelidade expandida no modal */}
              <div className="cliente-fidelidade-modal">
                <div className="cliente-fidelidade-modal__header">
                  <span>🎯 Programa de Fidelidade</span>
                  <span className={`fidelidade-label ${clienteDetalhe.cortes >= META_CORTES ? 'fidelidade-label--gold' : ''}`}>
                    {clienteDetalhe.cortes}/{META_CORTES} cortes
                  </span>
                </div>
                <div className="fidelidade-track fidelidade-track--lg">
                  <div
                    className={`fidelidade-fill ${clienteDetalhe.cortes >= META_CORTES ? 'fidelidade-fill--gold' :
                      clienteDetalhe.cortes / META_CORTES >= 0.7 ? 'fidelidade-fill--amber' :
                        'fidelidade-fill--default'
                      }`}
                    style={{ width: `${Math.min((clienteDetalhe.cortes / META_CORTES) * 100, 100)}%` }}
                  />
                </div>
                <button
                  id="btn-resgatar-premio"
                  className={`btn btn-resgatar ${clienteDetalhe.cortes >= META_CORTES
                    ? 'btn-resgatar--ativo'
                    : 'btn-resgatar--inativo'
                    } ${resgatando ? 'btn-resgatar--loading' : ''}`}
                  disabled={clienteDetalhe.cortes < META_CORTES || resgatando}
                  onClick={() => handleResgate(clienteDetalhe.id, clienteDetalhe.nome)}
                >
                  {resgatando ? (
                    <>
                      <span className="btn-resgatar__spinner" />
                      Processando Resgate...
                    </>
                  ) : (
                    <>
                      <span>🏆</span>
                      {clienteDetalhe.cortes >= META_CORTES
                        ? 'Resgatar Prêmio'
                        : `Faltam ${META_CORTES - clienteDetalhe.cortes} cortes`}
                    </>
                  )}
                </button>
              </div>

              <div className="cliente-stats">
                <div className="cliente-stat">
                  <div className="cliente-stat-value">{historico.length}</div>
                  <div className="cliente-stat-label">Visitas</div>
                </div>
                {role !== 'barbeiro' && (
                  <div className="cliente-stat">
                    <div className="cliente-stat-value" style={{ color: 'var(--status-confirmado)' }}>
                      R$ {clienteDetalhe.totalGasto}
                    </div>
                    <div className="cliente-stat-label">Total Gasto</div>
                  </div>
                )}
                <div className="cliente-stat">
                  <div className="cliente-stat-value" style={{ fontSize: '0.95rem' }}>
                    {clienteDetalhe.ultimaVisita
                      ? new Date(clienteDetalhe.ultimaVisita + 'T12:00').toLocaleDateString('pt-BR')
                      : '—'}
                  </div>
                  <div className="cliente-stat-label">Última Visita</div>
                </div>
              </div>

              <div className="cliente-historico">
                <h4>📋 Histórico de Atendimentos</h4>
                {historico.length === 0 ? (
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                    Nenhum atendimento registrado.
                  </div>
                ) : (
                  historico.slice(0, 10).map(a => (
                    <div key={a.id} className="hist-item">
                      <span className="hist-date">{a.dataHora.split('T')[0]}</span>
                      <span style={{ flex: 1 }}>{a.servico}</span>
                      <span className={`badge badge-${a.status}`}>{a.status}</span>
                      {role !== 'barbeiro' && <span style={{ fontWeight: 600, minWidth: 60, textAlign: 'right' }}>R$ {a.valor}</span>}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
      {/* ── Toast global ── */}
      {toast && (
        <div className={`clientes-toast clientes-toast--${toast.tipo}`} role="alert">
          {toast.tipo === 'sucesso' ? '🎉' : '⚠️'} {toast.msg}
        </div>
      )}
    </div>
  )
}
