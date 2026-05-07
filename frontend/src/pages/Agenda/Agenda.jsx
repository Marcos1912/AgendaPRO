// src/pages/Agenda/Agenda.jsx
// Agenda Vertical Híbrida (OWNER) + Calendário de Recebimentos (SUPER_ADMIN)
import React, { useState, useMemo } from 'react'
import { useDados } from '../../context/DadosContext'
import { generateTimeSlots, mapSlotsToAgendamentos, formatSlotLabel } from '../../lib/agendaUtils'
import ModalAgendamento from '../../components/agenda/ModalAgendamento'
import './Agenda.css'

// ── Hook de role ──
function useRole() {
  const [role, setRole] = React.useState(() => localStorage.getItem('ups_active_role') || 'proprietario')
  React.useEffect(() => {
    const handler = () => setRole(localStorage.getItem('ups_active_role') || 'proprietario')
    window.addEventListener('storage', handler)
    return () => window.removeEventListener('storage', handler)
  }, [])
  return role
}

// ── Helpers de data ──
function isoDate(year, month, day) {
  return `${year}-${String(month).padStart(2,'0')}-${String(day).padStart(2,'0')}`
}

const _now = new Date()
const _y   = _now.getFullYear()
const _m   = _now.getMonth() + 1 // 1-indexed

// Calcula "Ativo há X meses / X ano(s) e Y meses"
function ativoHa(dataCadastroISO) {
  const from = new Date(dataCadastroISO + 'T12:00')
  const to   = new Date()
  let months = (to.getFullYear() - from.getFullYear()) * 12 + (to.getMonth() - from.getMonth())
  if (months <= 0) return 'Novo tenant'
  const anos = Math.floor(months / 12)
  const meses = months % 12
  if (anos === 0) return `Ativo há ${meses} ${meses === 1 ? 'mês' : 'meses'}`
  const anosStr = `${anos} ${anos === 1 ? 'ano' : 'anos'}`
  return meses === 0 ? `Ativo há ${anosStr}` : `Ativo há ${anosStr} e ${meses} ${meses === 1 ? 'mês' : 'meses'}`
}

// ── Mock de recebíveis mensais (eixo = data de vencimento) ──
const COBRANCAS_MOCK = [
  { id:'c1',  dataVencimento: isoDate(_y,_m, 5),  tenant:'Barbearia AgendaPro (Demo)', plano:'Pro',     valor:97,  status:'processado',  metodo:'Stripe', dataCadastro:'2023-03-01' },
  { id:'c2',  dataVencimento: isoDate(_y,_m, 5),  tenant:'Barber King — Centro',       plano:'Starter', valor:47,  status:'processado',  metodo:'Stripe', dataCadastro:'2023-11-15' },
  { id:'c3',  dataVencimento: isoDate(_y,_m,10),  tenant:'Studio Hair & Beard',         plano:'Pro',     valor:97,  status:'pendente',    metodo:'Stripe', dataCadastro:'2024-01-20' },
  { id:'c4',  dataVencimento: isoDate(_y,_m,10),  tenant:'Barbearia do João',           plano:'Starter', valor:47,  status:'processado',  metodo:'PIX',    dataCadastro:'2024-04-10' },
  { id:'c5',  dataVencimento: isoDate(_y,_m,15),  tenant:'MasterCut Premium',           plano:'Pro',     valor:97,  status:'inadimplente',metodo:'Cartão', dataCadastro:'2023-07-05' },
  { id:'c6',  dataVencimento: isoDate(_y,_m,15),  tenant:'Old School Barber',           plano:'Starter', valor:47,  status:'inadimplente',metodo:'Cartão', dataCadastro:'2024-02-28' },
  { id:'c7',  dataVencimento: isoDate(_y,_m,20),  tenant:'Prime Cuts SP',               plano:'Premium', valor:197, status:'processado',  metodo:'Stripe', dataCadastro:'2022-09-01' },
  { id:'c8',  dataVencimento: isoDate(_y,_m,20),  tenant:'Elite Barber Shop',           plano:'Starter', valor:47,  status:'pendente',    metodo:'PIX',    dataCadastro:'2024-12-01' },
  { id:'c9',  dataVencimento: isoDate(_y,_m,25),  tenant:'Barbearia Santa Cruz',        plano:'Pro',     valor:97,  status:'processado',  metodo:'Stripe', dataCadastro:'2023-05-18' },
  { id:'c10', dataVencimento: isoDate(_y,_m,25),  tenant:'BarberZone Norte',            plano:'Starter', valor:47,  status:'pendente',    metodo:'Cartão', dataCadastro:'2024-08-07' },
]

// Agrupa as cobranças por data de vencimento
function agruparPorData(lista) {
  return lista.reduce((acc, c) => {
    if (!acc[c.dataVencimento]) acc[c.dataVencimento] = []
    acc[c.dataVencimento].push(c)
    return acc
  }, {})
}

const STATUS_COBRANCA = {
  processado:   { label: 'Pago',        cor: '#10b981', bg: 'rgba(16,185,129,0.12)',  icon: '✅' },
  pendente:     { label: 'Pendente',    cor: '#f59e0b', bg: 'rgba(245,158,11,0.12)',  icon: '⏳' },
  inadimplente: { label: 'Inadimplente',cor: '#ef4444', bg: 'rgba(239,68,68,0.12)',   icon: '🔴' },
}

const PLANO_COR = {
  Starter: 'linear-gradient(135deg,#10b981,#3b82f6)',
  Pro:     'linear-gradient(135deg,#8b5cf6,#06b6d4)',
  Premium: 'linear-gradient(135deg,#f59e0b,#ef4444)',
}

export default function Agenda() {
  const role = useRole()
  const isSA = role === 'super_admin'

  const {
    agendamentos, profissionais, servicos, configuracoes,
    criarAgendamento, atualizarAgendamento,
  } = useDados()

  const [dataSelecionada, setDataSelecionada] = useState(new Date())
  const [profFiltro, setProfFiltro]           = useState('todos')
  const [statusFiltro, setStatusFiltro]       = useState('todos') // SA only
  const [modal, setModal]                     = useState(null)
  const [expandido, setExpandido]             = useState({})

  const dataStr = dataSelecionada.toISOString().slice(0, 10)

  // ── Ribbon de dias ──
  const diasRibbon = useMemo(() => {
    const dias = []
    const start = new Date(dataSelecionada)
    start.setDate(start.getDate() - 3)
    for (let i = 0; i < 7; i++) {
      const d = new Date(start)
      d.setDate(d.getDate() + i)
      dias.push({
        date: d,
        dia: d.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', ''),
        num: d.getDate(),
        key: d.toISOString().slice(0, 10),
      })
    }
    return dias
  }, [dataSelecionada])

  // ── Agendamentos do dia filtrados por profissional ──
  const agendamentosDia = useMemo(() => {
    let list = agendamentos.filter(a => a.dataHora.startsWith(dataStr))
    // Se for barbeiro, simula que ele é o primeiro profissional da lista
    const activeProfFiltro = role === 'barbeiro' 
      ? (profissionais[0]?.id || 'todos') 
      : profFiltro

    if (activeProfFiltro !== 'todos') {
      list = list.filter(a => a.profissionalId === activeProfFiltro)
    }
    return list
  }, [agendamentos, dataStr, profFiltro, role, profissionais])

  // ── Determinar horários de abertura/fechamento do dia ──
  const diasSemanaKeys = ['domingo', 'segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado']
  const diaSemanaKey = diasSemanaKeys[dataSelecionada.getDay()]
  const horarioDia = configuracoes?.horarios?.[diaSemanaKey]
  const abertura  = horarioDia?.abertura  ?? horarioDia?.inicio ?? '08:00'
  const fechamento = horarioDia?.fechamento ?? horarioDia?.fim   ?? '18:00'
  const intervalo = configuracoes?.intervalo ?? 30

  // ── Gerar slots e mapear contra agendamentos ──
  const timeline = useMemo(() => {
    const slots = generateTimeSlots(abertura, fechamento, intervalo, dataStr)
    return mapSlotsToAgendamentos(slots, agendamentosDia, servicos)
  }, [abertura, fechamento, intervalo, dataStr, agendamentosDia, servicos])

  function toggleExpandido(agId) {
    setExpandido(prev => ({ ...prev, [agId]: !prev[agId] }))
  }

  function handleFinalizarServico(ag) {
    atualizarAgendamento(ag.id, { status: 'concluido' })
    setExpandido(prev => ({ ...prev, [ag.id]: false }))
  }

  function handleSalvar(dados) {
    if (modal.tipo === 'criar') criarAgendamento(dados)
    else atualizarAgendamento(modal.agendamento.id, dados)
    setModal(null)
  }

  function getIniciais(nome) {
    return nome?.split(' ').map(p => p[0]).join('').slice(0, 2).toUpperCase() || '?'
  }

  const statusColor = {
    confirmado: '#10b981',
    agendado: '#f59e0b',
    cancelado: '#ef4444',
    concluido: '#6366f1',
    noshow: '#6b7280',
  }

  // ══════════════════════════════════════════
  // SUPER_ADMIN — Calendário de Recebimentos
  // ══════════════════════════════════════════
  if (isSA) {
    const cobrancasFiltradas = COBRANCAS_MOCK.filter(c =>
      statusFiltro === 'todos'      ? true :
      statusFiltro === 'recebidos'  ? c.status === 'processado' :
      statusFiltro === 'pendentes'  ? c.status === 'pendente' :
      statusFiltro === 'inadimplentes' ? c.status === 'inadimplente' : true
    )

    const totalDia = cobrancasFiltradas.reduce((acc, c) => acc + c.valor, 0)
    const processados = COBRANCAS_MOCK.filter(c => c.status === 'processado').reduce((a, c) => a + c.valor, 0)

    const FILTROS_SA = [
      { key: 'todos',          label: 'Todos',        icon: '🔢', cor: 'var(--accent-light)' },
      { key: 'recebidos',      label: 'Recebidos',    icon: '✅', cor: '#10b981' },
      { key: 'pendentes',      label: 'Pendentes',    icon: '⏳', cor: '#f59e0b' },
      { key: 'inadimplentes',  label: 'Inadimplentes',icon: '🔴', cor: '#ef4444' },
    ]

    return (
      <div className="agenda-page-v2">

        {/* ── Sumário do Dia ── */}
        <div className="sa-billing-summary" style={{ marginTop: '16px' }}>
          <div className="sa-billing-kpi">
            <span className="sa-billing-kpi__label">💰 Recebido hoje</span>
            <span className="sa-billing-kpi__val sa-billing-kpi__val--green">
              R$ {processados.toLocaleString('pt-BR')}
            </span>
          </div>
          <div className="sa-billing-sep" />
          <div className="sa-billing-kpi">
            <span className="sa-billing-kpi__label">📅 Total a processar</span>
            <span className="sa-billing-kpi__val">
              R$ {COBRANCAS_MOCK.reduce((a, c) => a + c.valor, 0).toLocaleString('pt-BR')}
            </span>
          </div>
          <div className="sa-billing-sep" />
          <div className="sa-billing-kpi">
            <span className="sa-billing-kpi__label">⚠ Inadimplentes</span>
            <span className="sa-billing-kpi__val sa-billing-kpi__val--red">
              {COBRANCAS_MOCK.filter(c => c.status === 'inadimplente').length} tenants
            </span>
          </div>
        </div>

        {/* ── Filtros de Status Financeiro ── */}
        <div className="prof-filter-strip sa-status-strip">
          {FILTROS_SA.map(f => (
            <button
              key={f.key}
              onClick={() => setStatusFiltro(f.key)}
              className={`sa-filter-pill ${statusFiltro === f.key ? 'sa-filter-pill--active' : ''}`}
              style={{ '--pill-cor': f.cor }}
            >
              <span>{f.icon}</span>
              <span>{f.label}</span>
              <span className="sa-filter-pill__count">
                {f.key === 'todos' ? COBRANCAS_MOCK.length
                  : f.key === 'recebidos' ? COBRANCAS_MOCK.filter(c => c.status === 'processado').length
                  : f.key === 'pendentes' ? COBRANCAS_MOCK.filter(c => c.status === 'pendente').length
                  : COBRANCAS_MOCK.filter(c => c.status === 'inadimplente').length}
              </span>
            </button>
          ))}
        </div>

        {/* ── Timeline de Recebíveis por Data ── */}
        <div className="hybrid-timeline">
          {cobrancasFiltradas.length === 0 && (
            <div className="timeline-closed-msg">
              <span>✅</span>
              <span>Nenhuma cobrança neste filtro</span>
            </div>
          )}

          {/* Agrupa por data de vencimento e renderiza seções */}
          {Object.entries(agruparPorData(cobrancasFiltradas))
            .sort(([a],[b]) => a.localeCompare(b))
            .map(([dataVenc, cobList]) => {
              const dateObj = new Date(dataVenc + 'T12:00')
              const diaSemana = dateObj.toLocaleDateString('pt-BR', { weekday: 'long' }).split('-')[0]
              const diaMes = dateObj.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })
              const dtFmt = `${diaSemana.charAt(0).toUpperCase() + diaSemana.slice(1)}, ${diaMes}`
              
              const isPast  = dataVenc < new Date().toISOString().slice(0,10)
              const isToday = dataVenc === new Date().toISOString().slice(0,10)

              return (
                <div key={dataVenc} className="tl-row sa-date-group">
                  {/* Eixo — data de vencimento */}
                  <div className="tl-time sa-tl-date">
                    <span className="tl-time__label sa-date-label">
                      {isToday ? '🔔 Hoje' : dtFmt}
                    </span>
                    <div className="tl-time__line" />
                  </div>

                  {/* Cards do grupo */}
                  <div className="tl-content sa-date-cards">
                    {cobList.map(c => {
                      const st      = STATUS_COBRANCA[c.status]
                      const isExp   = expandido[c.id]
                      const initials = c.tenant.slice(0,2).toUpperCase()
                      const tenure  = ativoHa(c.dataCadastro)

                      return (
                        <div
                          key={c.id}
                          className={`slot-card slot-card--occupied slot-card--billing ${isExp ? 'slot-card--expanded' : ''}`}
                          style={{ '--slot-color': st.cor }}
                          onClick={() => setExpandido(prev => ({ ...prev, [c.id]: !prev[c.id] }))}
                        >
                          {/* Linha compacta */}
                          <div className="slot-card__main">
                            {/* Avatar plano */}
                            <div className="slot-card__avatar" style={{ background: PLANO_COR[c.plano] }}>
                              {initials}
                            </div>

                            <div className="slot-card__info">
                              {/* Linha 1: nome do tenant */}
                              <span className="slot-card__client">{c.tenant}</span>
                              {/* Linha 2: plano + valor */}
                              <span className="slot-card__meta">
                                Plano {c.plano}&nbsp;•&nbsp;
                                <span style={{ color:'#10b981', fontWeight:700 }}>
                                  R$ {c.valor.toLocaleString('pt-BR',{minimumFractionDigits:2})}
                                </span>
                              </span>
                              {/* Linha 3: tenure highlight */}
                              <span className="sa-tenure-text">{tenure}</span>
                            </div>

                            {/* Badge de status */}
                            <span
                              className="sa-status-badge"
                              style={{ color: st.cor, background: st.bg, borderColor: st.cor }}
                            >
                              {st.icon} {st.label}
                            </span>
                            <span className="slot-card__chevron">{isExp ? '▲' : '▼'}</span>
                          </div>

                          {/* Área expansível */}
                          {isExp && (
                            <div className="slot-card__expanded" onClick={e => e.stopPropagation()}>
                              <div className="slot-card__details-grid">
                                <div className="slot-card__detail-item">
                                  <span className="detail-label">Tempo Ativo</span>
                                  <span className="detail-value" style={{ color:'var(--accent-light)', fontWeight:700 }}>{tenure}</span>
                                </div>
                                <div className="slot-card__detail-item">
                                  <span className="detail-label">Método</span>
                                  <span className="detail-value">{c.metodo}</span>
                                </div>
                                <div className="slot-card__detail-item">
                                  <span className="detail-label">Plano</span>
                                  <span className="detail-value">{c.plano}</span>
                                </div>
                                <div className="slot-card__detail-item">
                                  <span className="detail-label">Valor Mensal</span>
                                  <span className="detail-value" style={{ color:'#10b981', fontWeight:700 }}>
                                    R$ {c.valor.toLocaleString('pt-BR',{minimumFractionDigits:2})}
                                  </span>
                                </div>
                              </div>
                              <div className="slot-card__actions">
                                {c.status === 'inadimplente' && (
                                  <button className="slot-action-btn slot-action-btn--finish"
                                    onClick={e => { e.stopPropagation(); alert(`Cobrança manual enviada para ${c.tenant}`) }}>
                                    📧 Cobrar Manualmente
                                  </button>
                                )}
                                {c.status === 'pendente' && (
                                  <button className="slot-action-btn slot-action-btn--edit"
                                    onClick={e => { e.stopPropagation(); alert(`Retry disparado para ${c.tenant}`) }}>
                                    🔄 Tentar Novamente
                                  </button>
                                )}
                                {c.status === 'processado' && (
                                  <button className="slot-action-btn slot-action-btn--edit"
                                    onClick={e => { e.stopPropagation(); alert(`Recibo enviado para ${c.tenant}`) }}>
                                    🧾 Enviar Recibo
                                  </button>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      )
                    })}
                  </div>
                </div>
              )
            })}
        </div>
      </div>
    )
  }

  // ══════════════════════════════════════════
  // OWNER — Agenda de Barbearia (original)
  // ══════════════════════════════════════════
  return (

    <div className="agenda-page-v2">

      {/* ── Ribbon de Data ── */}
      <div className="weekly-ribbon-v2">
        {diasRibbon.map(d => (
          <button
            key={d.key}
            onClick={() => setDataSelecionada(d.date)}
            className={`day-pill ${d.key === dataStr ? 'day-pill--active' : ''}`}
          >
            <span className="day-pill__name">{d.dia}</span>
            <span className="day-pill__num">{d.num}</span>
          </button>
        ))}
      </div>

      {/* ── Filtro de Profissionais (Oculto para Barbeiro) ── */}
      {role !== 'barbeiro' && (
        <div className="prof-filter-strip">
          <button
            onClick={() => setProfFiltro('todos')}
            className={`prof-avatar-btn ${profFiltro === 'todos' ? 'prof-avatar-btn--active' : ''}`}
          >
            <div className="prof-avatar-circle">
              <span style={{ fontSize: '0.6rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: 1 }}>All</span>
            </div>
            <span className="prof-avatar-label">Geral</span>
          </button>
          {profissionais.map(p => (
            <button
              key={p.id}
              onClick={() => setProfFiltro(p.id)}
              className={`prof-avatar-btn ${profFiltro === p.id ? 'prof-avatar-btn--active' : ''}`}
            >
              <div className="prof-avatar-circle">{getIniciais(p.nome)}</div>
              <span className="prof-avatar-label">{p.nome.split(' ')[0]}</span>
            </button>
          ))}
        </div>
      )}

      {/* ── Timeline Vertical ── */}
      <div className="hybrid-timeline">
        {timeline.length === 0 && (
          <div className="timeline-closed-msg">
            <span>🌙</span>
            <span>Barbearia fechada neste dia</span>
          </div>
        )}

        {timeline.map(({ slot, agendamento }) => {
          const label = formatSlotLabel(slot)
          const isOccupied = agendamento !== null
          const isExpanded = isOccupied && expandido[agendamento.id]
          const cor = isOccupied ? (statusColor[agendamento.status] ?? '#8b5cf6') : null

          return (
            <div key={slot} className="tl-row">
              {/* Coluna de hora */}
              <div className="tl-time">
                <span className="tl-time__label">{label}</span>
                <div className="tl-time__line" />
              </div>

              {/* Conteúdo do slot */}
              <div className="tl-content">
                {isOccupied ? (
                  /* ── Card Ocupado ── */
                  <div
                    className={`slot-card slot-card--occupied ${isExpanded ? 'slot-card--expanded' : ''}`}
                    style={{ '--slot-color': cor }}
                    onClick={() => toggleExpandido(agendamento.id)}
                  >
                    {/* Linha compacta sempre visível */}
                    <div className="slot-card__main">
                      <div className="slot-card__avatar">
                        {getIniciais(agendamento.clienteNome)}
                      </div>
                      <div className="slot-card__info">
                        <span className="slot-card__client">{agendamento.clienteNome}</span>
                        <span className="slot-card__meta">
                          {agendamento.servico}
                          {agendamento.profissional && ` · ${agendamento.profissional}`}
                        </span>
                      </div>
                      <div className="slot-card__status-dot" style={{ background: cor }} />
                      <span className="slot-card__chevron">{isExpanded ? '▲' : '▼'}</span>
                    </div>

                    {/* Área expansível */}
                    {isExpanded && (
                      <div className="slot-card__expanded" onClick={e => e.stopPropagation()}>
                        <div className="slot-card__details-grid">
                          <div className="slot-card__detail-item">
                            <span className="detail-label">Telefone</span>
                            <span className="detail-value">{agendamento.clienteTelefone || '—'}</span>
                          </div>
                          <div className="slot-card__detail-item">
                            <span className="detail-label">Valor</span>
                            <span className="detail-value">R$ {agendamento.valor?.toFixed(2)}</span>
                          </div>
                          {agendamento.obs && (
                            <div className="slot-card__detail-item slot-card__detail-item--full">
                              <span className="detail-label">Obs.</span>
                              <span className="detail-value">{agendamento.obs}</span>
                            </div>
                          )}
                        </div>
                        <div className="slot-card__actions">
                          <button
                            className="slot-action-btn slot-action-btn--edit"
                            onClick={() => { setModal({ tipo: 'editar', agendamento }); setExpandido(prev => ({ ...prev, [agendamento.id]: false })) }}
                          >
                            ✏️ Editar
                          </button>
                          {agendamento.status !== 'concluido' && agendamento.status !== 'cancelado' && (
                            <button
                              className="slot-action-btn slot-action-btn--finish"
                              onClick={() => handleFinalizarServico(agendamento)}
                            >
                              ✅ Finalizar
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  /* ── Card Vazio — "+ Encaixe" ── */
                  <button
                    className="slot-card slot-card--empty"
                    onClick={() => setModal({
                      tipo: 'criar',
                      hora: label,
                      profId: role === 'barbeiro' ? profissionais[0]?.id : (profFiltro !== 'todos' ? profFiltro : profissionais[0]?.id),
                    })}
                  >
                    <span className="slot-empty__icon">+</span>
                    <span className="slot-empty__label">Encaixe</span>
                  </button>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* ── FAB ── */}
      <button
        id="agenda-fab"
        className="fab"
        onClick={() => setModal({ tipo: 'criar', hora: '09:00', profId: role === 'barbeiro' ? profissionais[0]?.id : (profFiltro !== 'todos' ? profFiltro : profissionais[0]?.id) })}
        aria-label="Novo agendamento"
      >
        <span style={{ fontSize: '1.5rem', lineHeight: 1 }}>+</span>
        <span>Novo Agendamento</span>
      </button>

      {/* ── Modal ── */}
      {modal && (
        <ModalAgendamento
          modo={modal.tipo}
          agendamento={modal.agendamento || null}
          horaInicial={modal.hora}
          profissionalInicial={modal.profId}
          dataSelecionada={dataStr}
          onSalvar={handleSalvar}
          onFechar={() => setModal(null)}
        />
      )}
    </div>
  )
}
