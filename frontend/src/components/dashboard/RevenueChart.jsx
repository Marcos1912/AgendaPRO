import React, { useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell
} from 'recharts';
import './RevenueChart.css';

// Função para gerar o mock data baseado no período selecionado
const generateMockData = (days) => {
  const data = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    
    const dateStr = d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
    const fullDateStr = d.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: 'long' });
    
    // Simula faturamento e atendimentos
    const faturamento = Math.floor(Math.random() * 800) + 200; // Entre 200 e 1000
    const atendimentos = Math.floor(faturamento / 80); // Média de R$80 por atendimento
    
    data.push({
      data: dateStr,
      fullDate: fullDateStr,
      faturamento,
      atendimentos
    });
  }
  return data;
};

export default function RevenueChart() {
  const [period, setPeriod] = useState(7); // 7, 15, 30
  
  // Memoiza os dados para só recriar quando o período mudar
  const chartData = useMemo(() => generateMockData(period), [period]);

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  };

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="custom-tooltip">
          <p className="tooltip-date">{data.fullDate}</p>
          <p className="tooltip-revenue">{formatCurrency(data.faturamento)}</p>
          <p className="tooltip-appointments">{data.atendimentos} atendimentos</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="revenue-chart-container">
      <div className="revenue-chart-header">
        <h3 className="chart-title">Faturamento</h3>
        <div className="chart-filters">
          <button 
            className={`filter-btn ${period === 7 ? 'active' : ''}`}
            onClick={() => setPeriod(7)}
          >
            7 dias
          </button>
          <button 
            className={`filter-btn ${period === 15 ? 'active' : ''}`}
            onClick={() => setPeriod(15)}
          >
            15 dias
          </button>
          <button 
            className={`filter-btn ${period === 30 ? 'active' : ''}`}
            onClick={() => setPeriod(30)}
          >
            30 dias
          </button>
        </div>
      </div>
      
      <div className="chart-wrapper">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--accent)" stopOpacity={1}/>
                <stop offset="100%" stopColor="var(--cyan)" stopOpacity={0.8}/>
              </linearGradient>
            </defs>
            <XAxis 
              dataKey="data" 
              tick={{ fill: 'var(--text-muted)', fontSize: 12 }}
              tickLine={false}
              axisLine={false}
              dy={10}
            />
            <YAxis 
              tickFormatter={(value) => `R$ ${value}`}
              tick={{ fill: 'var(--text-muted)', fontSize: 12 }}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip 
              content={<CustomTooltip />} 
              cursor={{ fill: 'rgba(255, 255, 255, 0.05)' }} 
            />
            <Bar dataKey="faturamento" radius={[6, 6, 0, 0]} maxBarSize={40}>
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill="url(#barGradient)" />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
