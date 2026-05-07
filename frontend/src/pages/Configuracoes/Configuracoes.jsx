// src/pages/Configuracoes/Configuracoes.jsx
// SettingsPage com Dark Mode e Tabs: Geral | Horários | Equipe
import React, { useState } from 'react'
import { useDados } from '../../context/DadosContext'
import './Configuracoes.css'

const TABS = [
  { id: 'geral',    label: 'Geral',    icon: '⚙️' },
  { id: 'horarios', label: 'Horários', icon: '🕐' },
  { id: 'equipe',   label: 'Equipe',   icon: '👥' },
]

const DIAS_SEMANA = [
  { key: 'segunda', label: 'Segunda' },
  { key: 'terca',   label: 'Terça'   },
  { key: 'quarta',  label: 'Quarta'  },
  { key: 'quinta',  label: 'Quinta'  },
  { key: 'sexta',   label: 'Sexta'   },
  { key: 'sabado',  label: 'Sábado'  },
  { key: 'domingo', label: 'Domingo' },
]

export default function Configuracoes() {
  const {
    profissionais, configuracoes,
    criarProfissional, excluirProfissional, alterarRole,
    atualizarConfiguracoes,
  } = useDados()

  const [activeTab, setActiveTab] = useState('geral')
  const [saved, setSaved]         = useState(false)

  // ── Aba Geral: estado local espelha configuracoes ──
  const [nome,      setNome]      = useState(configuracoes?.nome      ?? '')
  const [cnpj,      setCnpj]      = useState(configuracoes?.cnpj      ?? '')
  const [intervalo, setIntervalo] = useState(configuracoes?.intervalo ?? 30)

  // ── Aba Horários ──
  const [horarios, setHorarios] = useState(
    configuracoes?.horarios ?? {
      segunda: { aberto: true,  inicio: '08:00', fim: '18:00' },
      terca:   { aberto: true,  inicio: '08:00', fim: '18:00' },
      quarta:  { aberto: true,  inicio: '08:00', fim: '18:00' },
      quinta:  { aberto: true,  inicio: '08:00', fim: '18:00' },
      sexta:   { aberto: true,  inicio: '08:00', fim: '18:00' },
      sabado:  { aberto: true,  inicio: '08:00', fim: '14:00' },
      domingo: { aberto: false, inicio: '08:00', fim: '12:00' },
    }
  )

  // ── Aba Equipe ──
  const [modalEquipe, setModalEquipe] = useState(false)
  const [novoMembro,  setNovoMembro]  = useState({ nome: '', especialidade: '', role: 'BARBER' })

  // ── Handlers ──
  function handleSalvarGeral(e) {
    e.preventDefault()
    atualizarConfiguracoes({ nome, cnpj, intervalo: Number(intervalo) })
    flashSaved()
  }

  function handleSalvarHorarios(e) {
    e.preventDefault()
    atualizarConfiguracoes({ horarios })
    flashSaved()
  }

  function flashSaved() {
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  function toggleDia(key, aberto) {
    setHorarios(prev => ({ ...prev, [key]: { ...prev[key], aberto } }))
  }

  function updateHoraDia(key, field, val) {
    setHorarios(prev => ({ ...prev, [key]: { ...prev[key], [field]: val } }))
  }

  function handleAdicionarMembro(e) {
    e.preventDefault()
    criarProfissional(novoMembro)
    setNovoMembro({ nome: '', especialidade: '', role: 'BARBER' })
    setModalEquipe(false)
  }

  function formatCNPJ(v) {
    const d = v.replace(/\D/g, '').slice(0, 14)
    return d
      .replace(/^(\d{2})(\d)/, '$1.$2')
      .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
      .replace(/\.(\d{3})(\d)/, '.$1/$2')
      .replace(/(\d{4})(\d)/, '$1-$2')
  }

  return (
    <div className="cfg-page">

      {/* ── Toast de salvo ── */}
      {saved && <div className="cfg-toast">✅ Salvo com sucesso!</div>}

      {/* ── Tabs nav ── */}
      <div className="cfg-tabs">
        {TABS.map(tab => (
          <button
            key={tab.id}
            id={`cfg-tab-${tab.id}`}
            className={`cfg-tab-btn ${activeTab === tab.id ? 'cfg-tab-btn--active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            <span className="cfg-tab-btn__icon">{tab.icon}</span>
            <span className="cfg-tab-btn__label">{tab.label}</span>
          </button>
        ))}
        <div
          className="cfg-tab-indicator"
          style={{ left: `calc(${TABS.findIndex(t => t.id === activeTab)} * 33.333%)` }}
        />
      </div>

      {/* ═══════════════════════════════════════════
          ABA GERAL
      ═══════════════════════════════════════════ */}
      {activeTab === 'geral' && (
        <form className="cfg-section" onSubmit={handleSalvarGeral}>
          <div className="cfg-section__header">
            <h2 className="cfg-section__title">Dados da Barbearia</h2>
            <p className="cfg-section__desc">Informações gerais e parâmetros da agenda</p>
          </div>

          <div className="cfg-fields">
            {/* Nome */}
            <div className="input-group">
              <label htmlFor="cfg-nome">Nome da Barbearia</label>
              <input
                id="cfg-nome"
                className="input"
                placeholder="Ex: Barbearia do João"
                value={nome}
                onChange={e => setNome(e.target.value)}
                required
              />
            </div>

            {/* CNPJ */}
            <div className="input-group">
              <label htmlFor="cfg-cnpj">CNPJ</label>
              <input
                id="cfg-cnpj"
                className="input"
                placeholder="00.000.000/0001-00"
                value={cnpj}
                onChange={e => setCnpj(formatCNPJ(e.target.value))}
                inputMode="numeric"
              />
            </div>

            {/* Intervalo */}
            <div className="input-group">
              <label htmlFor="cfg-intervalo">Intervalo da Agenda</label>
              <select
                id="cfg-intervalo"
                className="input"
                value={intervalo}
                onChange={e => setIntervalo(Number(e.target.value))}
              >
                <option value={15}>15 minutos</option>
                <option value={30}>30 minutos</option>
                <option value={60}>60 minutos</option>
              </select>
              <span className="input-hint">
                Define a granularidade dos slots na agenda. Atual: <strong>{intervalo} min</strong>
              </span>
            </div>
          </div>

          <button type="submit" className="btn btn-primary cfg-save-btn">
            💾 Salvar Configurações
          </button>
        </form>
      )}

      {/* ═══════════════════════════════════════════
          ABA HORÁRIOS
      ═══════════════════════════════════════════ */}
      {activeTab === 'horarios' && (
        <form className="cfg-section" onSubmit={handleSalvarHorarios}>
          <div className="cfg-section__header">
            <h2 className="cfg-section__title">Horário de Funcionamento</h2>
            <p className="cfg-section__desc">Define quando a barbearia está aberta para agendamentos</p>
          </div>

          <div className="cfg-hours-grid">
            {DIAS_SEMANA.map(d => {
              const dia = horarios[d.key]
              return (
                <div key={d.key} className={`cfg-day-row ${dia.aberto ? 'cfg-day-row--open' : 'cfg-day-row--closed'}`}>
                  {/* Toggle + nome do dia */}
                  <div className="cfg-day-row__left">
                    <button
                      type="button"
                      id={`toggle-${d.key}`}
                      className={`cfg-toggle ${dia.aberto ? 'cfg-toggle--on' : ''}`}
                      onClick={() => toggleDia(d.key, !dia.aberto)}
                      aria-pressed={dia.aberto}
                      aria-label={`${d.label} ${dia.aberto ? 'aberto' : 'fechado'}`}
                    >
                      <span className="cfg-toggle__thumb" />
                    </button>
                    <div className="cfg-day-row__name-block">
                      <span className="cfg-day-row__name">{d.label}</span>
                      <span className={`cfg-day-row__status ${dia.aberto ? 'cfg-day-row__status--open' : ''}`}>
                        {dia.aberto ? 'Aberto' : 'Fechado'}
                      </span>
                    </div>
                  </div>

                  {/* Inputs de hora */}
                  {dia.aberto ? (
                    <div className="cfg-day-row__times">
                      <input
                        type="time"
                        className="input cfg-time-input"
                        value={dia.inicio}
                        onChange={e => updateHoraDia(d.key, 'inicio', e.target.value)}
                        aria-label={`${d.label} abertura`}
                      />
                      <span className="cfg-day-row__sep">até</span>
                      <input
                        type="time"
                        className="input cfg-time-input"
                        value={dia.fim}
                        onChange={e => updateHoraDia(d.key, 'fim', e.target.value)}
                        aria-label={`${d.label} fechamento`}
                      />
                    </div>
                  ) : (
                    <span className="cfg-day-row__closed-label">—</span>
                  )}
                </div>
              )
            })}
          </div>

          <button type="submit" className="btn btn-primary cfg-save-btn">
            💾 Salvar Horários
          </button>
        </form>
      )}

      {/* ═══════════════════════════════════════════
          ABA EQUIPE
      ═══════════════════════════════════════════ */}
      {activeTab === 'equipe' && (
        <div className="cfg-section">
          <div className="cfg-section__header cfg-section__header--row">
            <div>
              <h2 className="cfg-section__title">Membros da Equipe</h2>
              <p className="cfg-section__desc">Gerencie roles e acesso de cada profissional</p>
            </div>
            <button
              id="btn-adicionar-membro"
              className="btn btn-primary btn-sm"
              onClick={() => setModalEquipe(true)}
            >
              ➕ Adicionar
            </button>
          </div>

          {/* Tabela de membros */}
          <div className="cfg-team-list">
            {profissionais.length === 0 && (
              <p className="cfg-empty">Nenhum profissional cadastrado ainda.</p>
            )}
            {profissionais.map(p => (
              <div key={p.id} className="cfg-team-row">
                {/* Avatar + info */}
                <div className="cfg-team-row__identity">
                  <div className="cfg-team-avatar">
                    {p.nome.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                  </div>
                  <div className="cfg-team-info">
                    <span className="cfg-team-name">{p.nome}</span>
                    <span className="cfg-team-esp">{p.especialidade}</span>
                  </div>
                </div>

                {/* Role selector */}
                <div className="cfg-team-row__controls">
                  <div className="cfg-role-pills">
                    <button
                      id={`role-owner-${p.id}`}
                      type="button"
                      className={`cfg-role-pill ${p.role === 'OWNER' ? 'cfg-role-pill--owner' : ''}`}
                      onClick={() => alterarRole(p.id, 'OWNER')}
                    >
                      👑 Owner
                    </button>
                    <button
                      id={`role-barber-${p.id}`}
                      type="button"
                      className={`cfg-role-pill ${p.role === 'BARBER' ? 'cfg-role-pill--barber' : ''}`}
                      onClick={() => alterarRole(p.id, 'BARBER')}
                    >
                      ✂️ Barber
                    </button>
                  </div>
                  <button
                    className="btn btn-danger btn-sm"
                    onClick={() => excluirProfissional(p.id)}
                    aria-label={`Remover ${p.nome}`}
                  >
                    🗑
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Legenda de roles */}
          <div className="cfg-roles-legend">
            <div className="cfg-roles-legend__item">
              <span className="cfg-role-pill cfg-role-pill--owner">👑 Owner</span>
              <span>Acesso total: relatórios, financeiro e configurações</span>
            </div>
            <div className="cfg-roles-legend__item">
              <span className="cfg-role-pill cfg-role-pill--barber">✂️ Barber</span>
              <span>Acesso à agenda e atendimentos próprios</span>
            </div>
          </div>
        </div>
      )}

      {/* ── Modal: Adicionar Membro ── */}
      {modalEquipe && (
        <div className="modal-overlay" onClick={() => setModalEquipe(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>➕ Novo Profissional</h2>
              <button
                className="cfg-modal-close"
                onClick={() => setModalEquipe(false)}
                aria-label="Fechar modal"
              >✕</button>
            </div>
            <form onSubmit={handleAdicionarMembro}>
              <div className="modal-body">
                <div className="input-group">
                  <label htmlFor="membro-nome">Nome *</label>
                  <input
                    id="membro-nome"
                    className="input"
                    placeholder="Nome completo"
                    value={novoMembro.nome}
                    onChange={e => setNovoMembro(p => ({ ...p, nome: e.target.value }))}
                    required
                  />
                </div>
                <div className="input-group">
                  <label htmlFor="membro-esp">Especialidade *</label>
                  <input
                    id="membro-esp"
                    className="input"
                    placeholder="Ex: Barbeiro, Cabeleireira"
                    value={novoMembro.especialidade}
                    onChange={e => setNovoMembro(p => ({ ...p, especialidade: e.target.value }))}
                    required
                  />
                </div>
                <div className="input-group">
                  <label htmlFor="membro-role">Role *</label>
                  <select
                    id="membro-role"
                    className="input"
                    value={novoMembro.role}
                    onChange={e => setNovoMembro(p => ({ ...p, role: e.target.value }))}
                  >
                    <option value="BARBER">✂️ Barber</option>
                    <option value="OWNER">👑 Owner</option>
                  </select>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setModalEquipe(false)}>
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary">
                  Adicionar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
