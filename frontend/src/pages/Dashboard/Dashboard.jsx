import React from 'react'
import { useDados } from '../../context/DadosContext'
import RevenueChart from '../../components/dashboard/RevenueChart'
import SuperAdminDashboard from './SuperAdminDashboard'
import './Dashboard.css'

export default function Dashboard() {
  // Role-aware routing: Super Admin vê o NOC dashboard
  const activeRole = localStorage.getItem('ups_active_role') || 'proprietario'
  if (activeRole === 'super_admin') return <SuperAdminDashboard />

  const { agendamentos, clientes } = useDados()


  const hoje = new Date().toISOString().slice(0, 10)
  const agHoje = agendamentos.filter(a => a.dataHora.startsWith(hoje))

  // Métricas
  const totalHoje = agHoje.length
  const confirmados = agHoje.filter(a => a.status === 'confirmado' || a.status === 'concluido')
  const faturamento = confirmados.reduce((acc, a) => acc + (a.valor || 0), 0)
  const clientesAtendidos = confirmados.length
  const faltas = agHoje.filter(a => a.status === 'noshow' || a.status === 'cancelado').length

  // Próximos atendimentos (ordenados por horário, não cancelados)
  const proximos = agHoje
    .filter(a => a.status !== 'cancelado')
    .sort((a, b) => a.dataHora.localeCompare(b.dataHora))
    .slice(0, 8)



  // Serviços mais vendidos
  const contServicos = {}
  agendamentos.forEach(a => {
    if (a.status !== 'cancelado') {
      contServicos[a.servico] = (contServicos[a.servico] || 0) + 1
    }
  })
  const topServicos = Object.entries(contServicos)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
  const maxServico = topServicos.length > 0 ? topServicos[0][1] : 1

  function formatHora(dataHora) {
    return dataHora.split('T')[1]?.slice(0, 5) || '—'
  }

  return (
    <div className="dashboard">
      {/* Métricas */}
      <div className="dash-metrics">
        <div className="metric-card mc-agendamentos">
          <div className="metric-icon">📅</div>
          <div className="metric-info">
            <label>Agendamentos Hoje</label>
            <div className="metric-value">{totalHoje}</div>
            <div className="metric-sub">{confirmados.length} confirmados</div>
          </div>
        </div>

        <div className="metric-card mc-faturamento">
          <div className="metric-icon">💰</div>
          <div className="metric-info">
            <label>Faturamento do Dia</label>
            <div className="metric-value">R$ {faturamento.toFixed(0)}</div>
            <div className="metric-sub">serviços concluídos</div>
          </div>
        </div>

        <div className="metric-card mc-clientes">
          <div className="metric-icon">👥</div>
          <div className="metric-info">
            <label>Clientes Atendidos</label>
            <div className="metric-value">{clientesAtendidos}</div>
            <div className="metric-sub">de {clientes.length} cadastrados</div>
          </div>
        </div>

        <div className="metric-card mc-faltas">
          <div className="metric-icon">❌</div>
          <div className="metric-info">
            <label>Faltas / Cancelamentos</label>
            <div className="metric-value">{faltas}</div>
            <div className="metric-sub">hoje</div>
          </div>
        </div>
      </div>

      {/* Grid inferior */}
      <div className="dash-grid">
        {/* Próximos atendimentos */}
        <div className="dash-section">
          <div className="dash-section-header">
            <h3>📅 Próximos Atendimentos</h3>
            <span className="text-xs text-muted">Hoje</span>
          </div>
          <div className="dash-section-body">
            {proximos.length === 0 ? (
              <div className="dash-empty">Nenhum atendimento agendado para hoje.</div>
            ) : (
              proximos.map(a => (
                <div key={a.id} className="dash-appointment">
                  <span className="dash-appt-time">{formatHora(a.dataHora)}</span>
                  <div className="dash-appt-info">
                    <div className="dash-appt-name">{a.clienteNome}</div>
                    <div className="dash-appt-service">{a.servico} • {a.profissional}</div>
                  </div>
                  <span className={`badge badge-${a.status}`}>{a.status}</span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Faturamento semanal */}
        <RevenueChart />

        {/* Serviços mais vendidos */}
        <div className="dash-section" style={{ gridColumn: 'span 2' }}>
          <div className="dash-section-header">
            <h3>🏆 Serviços Mais Vendidos</h3>
          </div>
          <div className="dash-section-body">
            {topServicos.map(([nome, qtd], i) => (
              <div key={nome} className="top-service">
                <div className="top-service-rank">{i + 1}</div>
                <div className="top-service-info">
                  <div className="top-service-name">{nome}</div>
                  <div className="top-service-bar">
                    <div className="top-service-fill" style={{ width: `${(qtd / maxServico) * 100}%` }} />
                  </div>
                </div>
                <span className="top-service-count">{qtd}x</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
