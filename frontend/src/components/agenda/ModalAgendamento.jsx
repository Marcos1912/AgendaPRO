// src/components/agenda/ModalAgendamento.jsx
import React, { useState, useMemo } from 'react'
import { useDados } from '../../context/DadosContext'

export default function ModalAgendamento({
  modo, agendamento, horaInicial, profissionalInicial, dataSelecionada,
  onSalvar, onFechar
}) {
  const { clientes, servicos, profissionais, atualizarAgendamento } = useDados()

  const [form, setForm] = useState({
    clienteId: agendamento?.clienteId || '',
    clienteNome: agendamento?.clienteNome || '',
    clienteTelefone: agendamento?.clienteTelefone || '',
    servicoId: agendamento?.servicoId || servicos[0]?.id || '',
    profissionalId: agendamento?.profissionalId || profissionalInicial || profissionais[0]?.id || '',
    hora: agendamento ? agendamento.dataHora.split('T')[1]?.slice(0, 5) : horaInicial || '09:00',
    obs: agendamento?.obs || '',
    status: agendamento?.status || 'agendado',
  })

  const [buscaCliente, setBuscaCliente] = useState(agendamento?.clienteNome || '')
  const [showSugestoes, setShowSugestoes] = useState(false)

  const sugestoes = useMemo(() => {
    if (!buscaCliente || buscaCliente.length < 2) return []
    const termo = buscaCliente.toLowerCase()
    return clientes.filter(c =>
      c.nome.toLowerCase().includes(termo) || c.telefone.includes(termo)
    ).slice(0, 5)
  }, [buscaCliente, clientes])

  function selecionarCliente(c) {
    setForm(prev => ({ ...prev, clienteId: c.id, clienteNome: c.nome, clienteTelefone: c.telefone }))
    setBuscaCliente(c.nome)
    setShowSugestoes(false)
  }

  function handleChange(campo, valor) {
    setForm(prev => ({ ...prev, [campo]: valor }))
  }

  function handleSubmit(e) {
    e.preventDefault()
    const servico = servicos.find(s => s.id === form.servicoId)
    const prof = profissionais.find(p => p.id === form.profissionalId)
    onSalvar({
      clienteId: form.clienteId,
      clienteNome: form.clienteNome || buscaCliente,
      clienteTelefone: form.clienteTelefone,
      servicoId: form.servicoId,
      servico: servico?.nome || '',
      profissionalId: form.profissionalId,
      profissional: prof?.nome || '',
      dataHora: `${dataSelecionada}T${form.hora}`,
      valor: servico?.preco || 0,
      obs: form.obs,
      status: form.status,
    })
  }

  function handleMudarStatus(novoStatus) {
    if (agendamento) {
      atualizarAgendamento(agendamento.id, { status: novoStatus })
      onFechar()
    }
  }

  return (
    <div className="modal-overlay" onClick={onFechar}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{modo === 'criar' ? '➕ Novo Agendamento' : '✏️ Editar Agendamento'}</h2>
          <button
            onClick={onFechar}
            style={{ background: 'none', border: 'none', color: 'var(--text-muted)', fontSize: '1.2rem', cursor: 'pointer' }}
          >✕</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {/* Cliente (autocomplete) */}
            <div className="input-group" style={{ position: 'relative' }}>
              <label>Cliente</label>
              <input
                className="input"
                placeholder="Buscar por nome ou telefone..."
                value={buscaCliente}
                onChange={e => { setBuscaCliente(e.target.value); setShowSugestoes(true) }}
                onFocus={() => setShowSugestoes(true)}
                required
              />
              {showSugestoes && sugestoes.length > 0 && (
                <div style={{
                  position: 'absolute', top: '100%', left: 0, right: 0,
                  background: '#1e1e2e', border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-sm)', zIndex: 10,
                  maxHeight: 180, overflowY: 'auto', marginTop: 4,
                }}>
                  {sugestoes.map(c => (
                    <div
                      key={c.id}
                      onClick={() => selecionarCliente(c)}
                      style={{
                        padding: '10px 14px', cursor: 'pointer',
                        borderBottom: '1px solid var(--border)',
                        fontSize: '0.85rem', color: 'var(--text-primary)',
                        transition: 'var(--transition)',
                      }}
                      onMouseEnter={e => e.target.style.background = 'var(--bg-card-hover)'}
                      onMouseLeave={e => e.target.style.background = 'transparent'}
                    >
                      <strong>{c.nome}</strong>
                      <span style={{ marginLeft: 8, color: 'var(--text-muted)', fontSize: '0.75rem' }}>{c.telefone}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Serviço */}
            <div className="input-group">
              <label>Serviço</label>
              <select
                className="input"
                value={form.servicoId}
                onChange={e => handleChange('servicoId', e.target.value)}
              >
                {servicos.map(s => (
                  <option key={s.id} value={s.id}>
                    {s.nome} — {s.duracao}min — R${s.preco}
                  </option>
                ))}
              </select>
            </div>

            {/* Profissional */}
            <div className="input-group">
              <label>Profissional</label>
              <select
                className="input"
                value={form.profissionalId}
                onChange={e => handleChange('profissionalId', e.target.value)}
              >
                {profissionais.map(p => (
                  <option key={p.id} value={p.id}>{p.nome} — {p.especialidade}</option>
                ))}
              </select>
            </div>

            {/* Horário */}
            <div className="input-group">
              <label>Horário</label>
              <input
                className="input"
                type="time"
                value={form.hora}
                onChange={e => handleChange('hora', e.target.value)}
                required
              />
            </div>

            {/* Observação */}
            <div className="input-group">
              <label>Observação</label>
              <input
                className="input"
                placeholder="Ex: Preferência por franja curta"
                value={form.obs}
                onChange={e => handleChange('obs', e.target.value)}
              />
            </div>

            {/* Status (só no modo editar) */}
            {modo === 'editar' && (
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button type="button" className="btn btn-sm" onClick={() => handleMudarStatus('confirmado')} style={{ background: 'rgba(16,185,129,0.15)', color: '#10b981', border: '1px solid rgba(16,185,129,0.3)' }}>
                  ✅ Confirmar
                </button>
                <button type="button" className="btn btn-sm" onClick={() => handleMudarStatus('concluido')} style={{ background: 'rgba(99,102,241,0.15)', color: '#6366f1', border: '1px solid rgba(99,102,241,0.3)' }}>
                  ✔️ Concluir
                </button>
                <button type="button" className="btn btn-sm" onClick={() => handleMudarStatus('noshow')} style={{ background: 'rgba(107,114,128,0.15)', color: '#9ca3af', border: '1px solid rgba(107,114,128,0.3)' }}>
                  🚫 No-show
                </button>
                <button type="button" className="btn btn-sm btn-danger" onClick={() => handleMudarStatus('cancelado')}>
                  ❌ Cancelar
                </button>
              </div>
            )}
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onFechar}>Cancelar</button>
            <button type="submit" className="btn btn-primary">
              {modo === 'criar' ? 'Agendar' : 'Salvar alterações'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
