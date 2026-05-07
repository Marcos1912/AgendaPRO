// src/pages/Dashboard/SuperAdminDashboard.jsx
// NOC — Network Operations Center Dashboard exclusivo para Super Admin
import React, { useState, useEffect } from 'react'
import {
  ComposedChart, Area, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer, ReferenceLine,
} from 'recharts'
import './SuperAdminDashboard.css'

// ─────────────────────────────────────────────────────
// MOCK DATA
// ─────────────────────────────────────────────────────
const USAGE_DATA = [
  { dia: 'Seg', uso: 8420, falhas: 34  },
  { dia: 'Ter', uso: 9810, falhas: 12  },
  { dia: 'Qua', uso: 11200, falhas: 89 },
  { dia: 'Qui', uso: 10750, falhas: 21 },
  { dia: 'Sex', uso: 13400, falhas: 148 },
  { dia: 'Sáb', uso: 7900,  falhas: 9  },
  { dia: 'Dom', uso: 5100,  falhas: 6  },
]

const BARBEARIAS_STATUS = [
  { id: 'b1', nome: 'Barbearia AgendaPro (Demo)', plano: 'Pro',     status: 'online',  rps: 142, erros: 0   },
  { id: 'b2', nome: 'Barber King — Centro',       plano: 'Starter', status: 'online',  rps: 38,  erros: 2   },
  { id: 'b3', nome: 'Studio Hair & Beard',         plano: 'Pro',     status: 'degraded',rps: 61,  erros: 23  },
  { id: 'b4', nome: 'Barbearia do João',           plano: 'Starter', status: 'online',  rps: 12,  erros: 0   },
  { id: 'b5', nome: 'MasterCut Premium',           plano: 'Pro',     status: 'offline', rps: 0,   erros: 0   },
]

const LOGS = [
  { id: 1, ts: '23:14:08', tenant: 'Studio Hair & Beard',   servico: 'WhatsApp API',   status: 'Timeout 504',         nivel: 'erro'  },
  { id: 2, ts: '23:08:51', tenant: 'Barber King — Centro',  servico: 'n8n Webhook',    status: 'Rate Limit 429',      nivel: 'warn'  },
  { id: 3, ts: '22:57:33', tenant: 'Studio Hair & Beard',   servico: 'Evolution API',  status: 'Connection Refused',  nivel: 'erro'  },
  { id: 4, ts: '22:41:10', tenant: 'Barbearia AgendaPro',   servico: 'Postgres',       status: 'Query Slow (2.4s)',   nivel: 'warn'  },
  { id: 5, ts: '22:19:44', tenant: 'MasterCut Premium',     servico: 'Auth Service',   status: 'Instance Offline',    nivel: 'erro'  },
  { id: 6, ts: '21:55:02', tenant: 'Barbearia do João',     servico: 'n8n Webhook',    status: 'OK (retry #2)',       nivel: 'info'  },
  { id: 7, ts: '21:30:17', tenant: 'Studio Hair & Beard',   servico: 'WhatsApp API',   status: 'Timeout 504',         nivel: 'erro'  },
]

// ─────────────────────────────────────────────────────
// Sub-componente: Mini Sparkline (SVG puro, sem dep)
// ─────────────────────────────────────────────────────
function Sparkline({ data, color = '#10b981', height = 32 }) {
  const w = 80, h = height
  const max = Math.max(...data, 1)
  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1)) * w
    const y = h - (v / max) * h
    return `${x},${y}`
  }).join(' ')
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="noc-sparkline">
      <defs>
        <linearGradient id={`sg-${color.replace('#','')}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.3"/>
          <stop offset="100%" stopColor={color} stopOpacity="0"/>
        </linearGradient>
      </defs>
      <polyline
        points={pts}
        fill="none"
        stroke={color}
        strokeWidth="1.8"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  )
}

// ─────────────────────────────────────────────────────
// Sub-componente: Tooltip customizado do chart
// ─────────────────────────────────────────────────────
function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div className="noc-chart-tooltip">
      <div className="noc-chart-tooltip__day">{label}</div>
      {payload.map(p => (
        <div key={p.name} className="noc-chart-tooltip__row" style={{ color: p.color }}>
          <span>{p.name === 'uso' ? '📶 Requisições' : '⚠️ Falhas'}</span>
          <strong>{p.value.toLocaleString('pt-BR')}</strong>
        </div>
      ))}
    </div>
  )
}

// ─────────────────────────────────────────────────────
// Componente principal
// ─────────────────────────────────────────────────────
export default function SuperAdminDashboard() {
  const [pulso, setPulso] = useState(true)
  const [liveRps, setLiveRps] = useState(253)
  const [filtroLog, setFiltroLog] = useState('todos')

  // Simula dados live pulsando a cada 3s
  useEffect(() => {
    const iv = setInterval(() => {
      setPulso(p => !p)
      setLiveRps(r => r + Math.floor(Math.random() * 20 - 8))
    }, 3000)
    return () => clearInterval(iv)
  }, [])

  const totalRequisicoes = 12450
  const taxaErro         = 1.2
  const tenantesAtivos   = 45
  const uptime           = 99.7

  // KPI sparklines (últimas 8 horas)
  const sparkReq    = [8200, 9100, 10400, 11200, 10800, 12100, 11900, 12450]
  const sparkErro   = [0.8, 1.1, 0.9, 1.3, 1.5, 1.0, 1.2, 1.2]
  const sparkUptime = [100, 100, 100, 99.9, 100, 99.8, 100, 99.7]

  const erroAlto = taxaErro > 5
  const erroMed  = taxaErro > 2 && !erroAlto

  const logsExibidos = filtroLog === 'todos'
    ? LOGS
    : LOGS.filter(l => l.nivel === filtroLog)

  return (
    <div className="noc-page">

      {/* ══════════════════════════════════════════
          TOP BAR — NOC Identity
      ══════════════════════════════════════════ */}
      <div className="noc-topbar">
        <div className="noc-topbar__left">
          <div className={`noc-live-dot ${pulso ? 'noc-live-dot--on' : ''}`} />
          <span className="noc-live-label">LIVE</span>
          <span className="noc-topbar__title">Centro de Comando — Infraestrutura AgendaPro</span>
        </div>
        <div className="noc-topbar__right">
          <div className="noc-rps-badge">
            <span className="noc-rps-badge__val">{liveRps}</span>
            <span className="noc-rps-badge__unit">req/min</span>
          </div>
          <div className="noc-uptime-badge">
            🟢 Uptime {uptime}%
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════════
          KPI CARDS
      ══════════════════════════════════════════ */}
      <div className="noc-kpis">

        {/* Card 1 — Requisições */}
        <div className="noc-kpi noc-kpi--req">
          <div className="noc-kpi__body">
            <div className="noc-kpi__icon">📡</div>
            <div className="noc-kpi__info">
              <div className="noc-kpi__label">Requisições (24h)</div>
              <div className="noc-kpi__value">
                {totalRequisicoes.toLocaleString('pt-BR')}
                <span className="noc-kpi__unit">webhooks</span>
              </div>
              <div className="noc-kpi__trend noc-kpi__trend--up">↑ +8.3% vs ontem</div>
            </div>
          </div>
          <Sparkline data={sparkReq} color="#06b6d4" />
        </div>

        {/* Card 2 — Taxa de Erro */}
        <div className={`noc-kpi noc-kpi--erro ${erroAlto ? 'noc-kpi--critico' : erroMed ? 'noc-kpi--alerta' : 'noc-kpi--ok'}`}>
          <div className="noc-kpi__body">
            <div className="noc-kpi__icon">{erroAlto ? '🔴' : erroMed ? '🟡' : '🟢'}</div>
            <div className="noc-kpi__info">
              <div className="noc-kpi__label">Taxa de Erro Global</div>
              <div className={`noc-kpi__value ${erroAlto ? 'noc-kpi__value--red' : erroMed ? 'noc-kpi__value--yellow' : 'noc-kpi__value--green'}`}>
                {taxaErro}%
                <span className="noc-kpi__unit">de falha</span>
              </div>
              <div className={`noc-kpi__trend ${erroAlto || erroMed ? 'noc-kpi__trend--down' : 'noc-kpi__trend--up'}`}>
                {erroAlto ? '⚠ Acima do threshold!' : '↓ Dentro do SLA'}
              </div>
            </div>
          </div>
          <Sparkline data={sparkErro} color={erroAlto ? '#ef4444' : erroMed ? '#f59e0b' : '#10b981'} />
        </div>

        {/* Card 3 — Tenants Ativos */}
        <div className="noc-kpi noc-kpi--tenants">
          <div className="noc-kpi__body">
            <div className="noc-kpi__icon">🏪</div>
            <div className="noc-kpi__info">
              <div className="noc-kpi__label">Barbearias Ativas</div>
              <div className="noc-kpi__value">
                {tenantesAtivos}
                <span className="noc-kpi__unit">tenants</span>
              </div>
              <div className="noc-kpi__trend noc-kpi__trend--up">↑ +3 novas esta semana</div>
            </div>
          </div>
          <Sparkline data={[38,40,41,41,43,44,44,45]} color="#8b5cf6" />
        </div>

        {/* Card 4 — Uptime */}
        <div className="noc-kpi noc-kpi--uptime">
          <div className="noc-kpi__body">
            <div className="noc-kpi__icon">⚡</div>
            <div className="noc-kpi__info">
              <div className="noc-kpi__label">Uptime do Serviço</div>
              <div className="noc-kpi__value noc-kpi__value--green">
                {uptime}%
                <span className="noc-kpi__unit">30 dias</span>
              </div>
              <div className="noc-kpi__trend noc-kpi__trend--up">✓ SLA 99.5% atingido</div>
            </div>
          </div>
          <Sparkline data={sparkUptime} color="#10b981" />
        </div>
      </div>

      {/* ══════════════════════════════════════════
          GRID PRINCIPAL
      ══════════════════════════════════════════ */}
      <div className="noc-main-grid">

        {/* ── Gráfico Recharts ── */}
        <div className="noc-chart-card">
          <div className="noc-card-header">
            <div>
              <h2 className="noc-card-title">📊 Uso vs. Falhas — 7 dias</h2>
              <p className="noc-card-sub">Requisições de webhook e erros de API por dia</p>
            </div>
            <div className="noc-chart-legend">
              <span className="noc-legend-dot noc-legend-dot--uso" />Uso
              <span className="noc-legend-dot noc-legend-dot--falhas" />Falhas
            </div>
          </div>

          <div className="noc-chart-wrap">
            <ResponsiveContainer width="100%" height={280}>
              <ComposedChart data={USAGE_DATA} margin={{ top: 8, right: 8, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="gradUso" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#06b6d4" stopOpacity={0.25}/>
                    <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.01}/>
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="4 4"
                  stroke="rgba(255,255,255,0.05)"
                  vertical={false}
                />
                <XAxis
                  dataKey="dia"
                  tick={{ fill: '#64748b', fontSize: 11, fontFamily: 'Inter' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  yAxisId="left"
                  tick={{ fill: '#64748b', fontSize: 11, fontFamily: 'Inter' }}
                  axisLine={false}
                  tickLine={false}
                  width={55}
                  tickFormatter={v => v >= 1000 ? `${(v/1000).toFixed(0)}k` : v}
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  tick={{ fill: '#64748b', fontSize: 11, fontFamily: 'Inter' }}
                  axisLine={false}
                  tickLine={false}
                  width={40}
                />
                <Tooltip content={<CustomTooltip />} cursor={{ stroke: 'rgba(255,255,255,0.07)', strokeWidth: 1 }} />
                {/* Linha de threshold de falha */}
                <ReferenceLine yAxisId="right" y={50} stroke="#ef4444" strokeDasharray="6 3" strokeOpacity={0.4} label={{ value: 'threshold', fill: '#ef4444', fontSize: 10, position: 'insideTopRight' }} />
                {/* Área de uso */}
                <Area
                  yAxisId="left"
                  type="monotone"
                  dataKey="uso"
                  stroke="#06b6d4"
                  strokeWidth={2}
                  fill="url(#gradUso)"
                  dot={false}
                  activeDot={{ r: 5, fill: '#06b6d4', stroke: '#0d0d14', strokeWidth: 2 }}
                />
                {/* Barras de falhas */}
                <Bar
                  yAxisId="right"
                  dataKey="falhas"
                  fill="#ef4444"
                  fillOpacity={0.7}
                  radius={[3,3,0,0]}
                  maxBarSize={28}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* ── Status dos Tenants ── */}
        <div className="noc-tenants-card">
          <div className="noc-card-header">
            <h2 className="noc-card-title">🏪 Status dos Tenants</h2>
          </div>
          <div className="noc-tenants-list">
            {BARBEARIAS_STATUS.map(b => (
              <div key={b.id} className={`noc-tenant-row noc-tenant-row--${b.status}`}>
                <div className={`noc-tenant-dot noc-tenant-dot--${b.status}`} />
                <div className="noc-tenant-info">
                  <span className="noc-tenant-name">{b.nome}</span>
                  <span className="noc-tenant-plan">{b.plano}</span>
                </div>
                <div className="noc-tenant-metrics">
                  {b.rps > 0 && (
                    <span className="noc-tenant-rps">{b.rps} r/m</span>
                  )}
                  {b.erros > 0 && (
                    <span className="noc-tenant-erros">⚠ {b.erros} erros</span>
                  )}
                </div>
                <span className={`noc-status-badge noc-status-badge--${b.status}`}>
                  {b.status === 'online' ? 'Online' : b.status === 'degraded' ? 'Degradado' : 'Offline'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════════
          TABELA DE LOGS — Feed de Erros
      ══════════════════════════════════════════ */}
      <div className="noc-logs-card">
        <div className="noc-card-header">
          <div>
            <h2 className="noc-card-title">📋 Feed de Logs — Erros Recentes</h2>
            <p className="noc-card-sub">Últimos eventos capturados em todos os tenants</p>
          </div>
          <div className="noc-log-filters">
            {['todos','erro','warn','info'].map(f => (
              <button
                key={f}
                className={`noc-filter-btn noc-filter-btn--${f} ${filtroLog === f ? 'noc-filter-btn--active' : ''}`}
                onClick={() => setFiltroLog(f)}
              >
                {f === 'todos' ? 'Todos' : f === 'erro' ? '🔴 Erros' : f === 'warn' ? '🟡 Alertas' : '🔵 Info'}
              </button>
            ))}
          </div>
        </div>

        <div className="noc-logs-table-wrap">
          <table className="noc-logs-table">
            <thead>
              <tr>
                <th>Data/Hora</th>
                <th>Tenant (Barbearia)</th>
                <th>Serviço</th>
                <th>Status / Erro</th>
              </tr>
            </thead>
            <tbody>
              {logsExibidos.map(log => (
                <tr key={log.id} className={`noc-log-row noc-log-row--${log.nivel}`}>
                  <td className="noc-log-ts">
                    <span className="noc-log-ts__time">{log.ts}</span>
                    <span className="noc-log-ts__date">hoje</span>
                  </td>
                  <td className="noc-log-tenant">{log.tenant}</td>
                  <td>
                    <span className="noc-log-servico">{log.servico}</span>
                  </td>
                  <td>
                    <span className={`noc-log-status noc-log-status--${log.nivel}`}>
                      {log.nivel === 'erro' ? '🔴' : log.nivel === 'warn' ? '🟡' : '🔵'}
                      {' '}{log.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  )
}
