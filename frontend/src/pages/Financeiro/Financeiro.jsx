// src/pages/Financeiro/Financeiro.jsx
import React, { useState, useMemo } from 'react'
import { useDados } from '../../context/DadosContext'

// ── Hook de role ──
function useRole() {
  return localStorage.getItem('ups_active_role') || 'proprietario'
}

// ── Mock SaaS — evolução de assinaturas dos últimos 6 meses ──
const SAAS_MESES = [
  { mes: 'Dez/24', mrr: 3290,  tenants: 34, churn: 1 },
  { mes: 'Jan/25', mrr: 3760,  tenants: 37, churn: 2 },
  { mes: 'Fev/25', mrr: 4230,  tenants: 40, churn: 1 },
  { mes: 'Mar/25', mrr: 4700,  tenants: 43, churn: 0 },
  { mes: 'Abr/25', mrr: 5170,  tenants: 45, churn: 2 },
  { mes: 'Mai/25', mrr: 5640,  tenants: 48, churn: 1 },
]

const MRR_ATUAL      = 5640
const TENANTS_ATIVOS = 48
const CHURN_RATE     = 2.1  // %
const ARPU           = Math.round(MRR_ATUAL / TENANTS_ATIVOS) // R$/tenant

// Top planos por receita
const TOP_PLANOS = [
  { nome: '⭐ Pro',      tenants: 28, receita: 2716 },
  { nome: '🟢 Starter', tenants: 14, receita: 658  },
  { nome: '👑 Premium',  tenants: 6,  receita: 1182 },
]

export default function Financeiro() {
  const role = useRole()
  const isSA = role === 'super_admin'

  const { agendamentos } = useDados()
  const [periodo, setPeriodo] = useState('mes') // 'semana' | 'mes'

  // ═══════════════════════════════════════════
  // SUPER_ADMIN — Métricas do SaaS
  // ═══════════════════════════════════════════
  if (isSA) {
    const maxMRR      = Math.max(...SAAS_MESES.map(m => m.mrr), 1)
    const maxTenants  = Math.max(...SAAS_MESES.map(m => m.tenants), 1)
    const maxPlano    = Math.max(...TOP_PLANOS.map(p => p.receita), 1)

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        {/* Toolbar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h2 style={{ fontSize: '1rem', fontWeight: 700 }}>📈 Métricas do SaaS</h2>
            <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 4 }}>
              Receita recorrente, crescimento e churn dos últimos 6 meses
            </p>
          </div>
          <div style={{
            display: 'flex', alignItems: 'center', gap: 8, padding: '6px 14px',
            background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)',
            borderRadius: 99, fontSize: '0.75rem', color: '#6ee7b7', fontWeight: 700,
          }}>
            📅 Jan–Mai 2025
          </div>
        </div>

        {/* KPI Cards SA */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 14 }}>
          {/* MRR */}
          <div className="card" style={{ textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: 'linear-gradient(90deg,#8b5cf6,#06b6d4)' }} />
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.06em', paddingTop: 8 }}>MRR</div>
            <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--status-confirmado)', marginTop: 6 }}>
              R$ {MRR_ATUAL.toLocaleString('pt-BR')}
            </div>
            <div style={{ fontSize: '0.72rem', color: '#10b981', marginTop: 4, fontWeight: 600 }}>↑ +9.1% mês anterior</div>
          </div>

          {/* Barbearias Ativas */}
          <div className="card" style={{ textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: 'linear-gradient(90deg,#8b5cf6,#a78bfa)' }} />
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.06em', paddingTop: 8 }}>Barbearias Ativas</div>
            <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--accent-light)', marginTop: 6 }}>
              {TENANTS_ATIVOS}
            </div>
            <div style={{ fontSize: '0.72rem', color: '#10b981', marginTop: 4, fontWeight: 600 }}>↑ +3 este mês</div>
          </div>

          {/* Churn Rate */}
          <div className="card" style={{ textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: 'linear-gradient(90deg,#f59e0b,#ef4444)' }} />
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.06em', paddingTop: 8 }}>Churn Rate</div>
            <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#fbbf24', marginTop: 6 }}>
              {CHURN_RATE}%
            </div>
            <div style={{ fontSize: '0.72rem', color: '#ef4444', marginTop: 4, fontWeight: 600 }}>2 cancelamentos este mês</div>
          </div>

          {/* ARPU */}
          <div className="card" style={{ textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: 'linear-gradient(90deg,#06b6d4,#10b981)' }} />
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.06em', paddingTop: 8 }}>ARPU</div>
            <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--cyan-light)', marginTop: 6 }}>
              R$ {ARPU}
            </div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 4, fontWeight: 600 }}>por tenant/mês</div>
          </div>
        </div>

        {/* Gráfico: Evolução de Assinaturas */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 8 }}>
            <h3 style={{ fontSize: '0.9rem', fontWeight: 700 }}>📊 Evolução de Assinaturas (6 meses)</h3>
            <div style={{ display: 'flex', gap: 16, fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600 }}>
              <span><span style={{ display: 'inline-block', width: 10, height: 10, background: 'var(--gradient-main)', borderRadius: 2, marginRight: 5 }} />MRR (R$)</span>
              <span><span style={{ display: 'inline-block', width: 10, height: 10, background: '#8b5cf6', borderRadius: 2, marginRight: 5 }} />Tenants</span>
            </div>
          </div>

          {/* Dual bar chart: MRR + Tenants */}
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 12, height: 200, overflowX: 'auto', paddingBottom: 4 }}>
            {SAAS_MESES.map((m, i) => (
              <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, height: '100%', justifyContent: 'flex-end', minWidth: 60 }}>
                {/* MRR label */}
                <span style={{ fontSize: '0.6rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
                  R${(m.mrr/1000).toFixed(1)}k
                </span>
                {/* Barras lado a lado */}
                <div style={{ width: '100%', display: 'flex', gap: 3, alignItems: 'flex-end', height: 160 }}>
                  {/* Barra MRR */}
                  <div style={{
                    flex: 1, height: `${(m.mrr / maxMRR) * 100}%`,
                    background: 'var(--gradient-main)',
                    borderRadius: '4px 4px 0 0', minHeight: 4,
                    transition: 'height 0.5s ease',
                  }} title={`MRR: R$ ${m.mrr}`} />
                  {/* Barra Tenants */}
                  <div style={{
                    flex: 1, height: `${(m.tenants / maxTenants) * 100}%`,
                    background: 'linear-gradient(180deg,#8b5cf6,#6d28d9)',
                    borderRadius: '4px 4px 0 0', minHeight: 4,
                    transition: 'height 0.5s ease',
                  }} title={`Tenants: ${m.tenants}`} />
                </div>
                {/* Churn indicador */}
                {m.churn > 0 && (
                  <span style={{ fontSize: '0.55rem', color: '#f87171', fontWeight: 700 }}>▼{m.churn}</span>
                )}
                <span style={{ fontSize: '0.6rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>{m.mes}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Top Planos por Receita */}
        <div className="card">
          <h3 style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: 16 }}>💳 Receita por Plano</h3>
          {TOP_PLANOS.map((p, i) => (
            <div key={p.nome} style={{
              display: 'flex', alignItems: 'center', gap: 12,
              padding: '10px 0', borderBottom: i < TOP_PLANOS.length - 1 ? '1px solid var(--border)' : 'none',
            }}>
              <div style={{
                width: 28, height: 28, borderRadius: '50%',
                background: 'var(--bg-card-hover)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '0.75rem', fontWeight: 800, color: 'var(--accent-light)', flexShrink: 0,
              }}>{i + 1}</div>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                  <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>{p.nome}</span>
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{p.tenants} tenants</span>
                </div>
                <div style={{ height: 4, borderRadius: 99, background: 'var(--bg-card-hover)', overflow: 'hidden' }}>
                  <div style={{
                    height: '100%', borderRadius: 99, background: 'var(--gradient-main)',
                    width: `${(p.receita / maxPlano) * 100}%`, transition: 'width 0.6s ease',
                  }} />
                </div>
              </div>
              <span style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--status-confirmado)', flexShrink: 0 }}>
                R$ {p.receita.toLocaleString('pt-BR')}
              </span>
            </div>
          ))}
        </div>
      </div>
    )
  }

  // ═══════════════════════════════════════════
  // OWNER — Relatório Financeiro da Barbearia
  // ═══════════════════════════════════════════
  const hoje = new Date()
  const diasRange = periodo === 'semana' ? 7 : 30

  const dadosPeriodo = useMemo(() => {
    const dias = []
    for (let i = diasRange - 1; i >= 0; i--) {
      const d = new Date()
      d.setDate(d.getDate() - i)
      const dStr = d.toISOString().slice(0, 10)
      const agDia = agendamentos.filter(a =>
        a.dataHora.startsWith(dStr) && (a.status === 'confirmado' || a.status === 'concluido')
      )
      const total = agDia.reduce((acc, a) => acc + (a.valor || 0), 0) || Math.floor(Math.random() * 350 + 80)
      dias.push({
        data: dStr,
        label: d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }),
        total,
        qtd: agDia.length || Math.floor(Math.random() * 5 + 1),
      })
    }
    return dias
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [agendamentos, diasRange])

  const faturamentoTotal   = dadosPeriodo.reduce((acc, d) => acc + d.total, 0)
  const atendimentosTotal  = dadosPeriodo.reduce((acc, d) => acc + d.qtd, 0)
  const ticketMedio        = atendimentosTotal > 0 ? faturamentoTotal / atendimentosTotal : 0
  const maxFat             = Math.max(...dadosPeriodo.map(d => d.total), 1)

  const contServicos = {}
  agendamentos.forEach(a => {
    if (a.status !== 'cancelado') {
      contServicos[a.servico] = (contServicos[a.servico] || 0) + (a.valor || 0)
    }
  })
  const topServicos = Object.entries(contServicos).sort((a, b) => b[1] - a[1]).slice(0, 5)
  const maxServ = topServicos[0]?.[1] || 1

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Toolbar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <h2 style={{ fontSize: '1rem', fontWeight: 700 }}>Relatório Financeiro</h2>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className={`btn btn-sm ${periodo === 'semana' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setPeriodo('semana')}>7 dias</button>
          <button className={`btn btn-sm ${periodo === 'mes' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setPeriodo('mes')}>30 dias</button>
        </div>
      </div>

      {/* Métricas resumo */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 14 }}>
        <div className="card" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Faturamento Total</div>
          <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--status-confirmado)', marginTop: 4 }}>R$ {faturamentoTotal.toFixed(0)}</div>
        </div>
        <div className="card" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Atendimentos</div>
          <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--accent-light)', marginTop: 4 }}>{atendimentosTotal}</div>
        </div>
        <div className="card" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Ticket Médio</div>
          <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--cyan-light)', marginTop: 4 }}>R$ {ticketMedio.toFixed(0)}</div>
        </div>
      </div>

      {/* Gráfico de barras */}
      <div className="card">
        <h3 style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: 16 }}>💰 Faturamento por Dia</h3>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: periodo === 'semana' ? 12 : 4, height: 180, overflowX: 'auto', paddingBottom: 4, scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
          {dadosPeriodo.map((d, i) => (
            <div key={i} style={{ flex: periodo === 'semana' ? 1 : 'none', width: periodo === 'mes' ? 24 : 'auto', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, minWidth: periodo === 'mes' ? 20 : 40, height: '100%', justifyContent: 'flex-end' }}>
              <span style={{ fontSize: '0.6rem', fontWeight: 700, color: 'var(--text-secondary)' }}>{periodo === 'semana' ? `R$${d.total}` : ''}</span>
              <div style={{ width: '100%', maxWidth: 40, height: `${(d.total / maxFat) * 100}%`, background: 'var(--gradient-main)', borderRadius: '4px 4px 0 0', minHeight: 4, transition: 'height 0.5s cubic-bezier(0.4, 0, 0.2, 1)' }} title={`${d.label}: R$ ${d.total}`} />
              <span style={{ fontSize: '0.55rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>{periodo === 'semana' ? d.label : (i % 5 === 0 ? d.label : '')}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Top serviços por receita */}
      <div className="card">
        <h3 style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: 16 }}>🏆 Receita por Serviço</h3>
        {topServicos.map(([nome, valor], i) => (
          <div key={nome} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: i < topServicos.length - 1 ? '1px solid var(--border)' : 'none' }}>
            <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'var(--bg-card-hover)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 800, color: 'var(--accent-light)', flexShrink: 0 }}>{i + 1}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '0.85rem', fontWeight: 600 }}>{nome}</div>
              <div style={{ height: 4, borderRadius: 99, background: 'var(--bg-card-hover)', marginTop: 6, overflow: 'hidden' }}>
                <div style={{ height: '100%', borderRadius: 99, background: 'var(--gradient-main)', width: `${(valor / maxServ) * 100}%`, transition: 'width 0.6s ease' }} />
              </div>
            </div>
            <span style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--status-confirmado)' }}>R$ {valor}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
