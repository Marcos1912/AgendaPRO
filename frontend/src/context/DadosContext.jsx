// src/context/DadosContext.jsx
// Contexto global com dados mock — substituir por Firestore futuramente
import React, { createContext, useContext, useState } from 'react'
import { notificarNovoAgendamento, notificarPosConclusao, notificarCancelamento } from '../services/n8n'

const DadosContext = createContext(null)

// ── Configurações padrão da barbearia ──
const CONFIG_MOCK = {
  nome: 'Barbearia AgendaPro',
  cnpj: '',
  intervalo: 30, // minutos: 15 | 30 | 60
  horarios: {
    segunda: { aberto: true,  inicio: '08:00', fim: '18:00' },
    terca:   { aberto: true,  inicio: '08:00', fim: '18:00' },
    quarta:  { aberto: true,  inicio: '08:00', fim: '18:00' },
    quinta:  { aberto: true,  inicio: '08:00', fim: '18:00' },
    sexta:   { aberto: true,  inicio: '08:00', fim: '18:00' },
    sabado:  { aberto: true,  inicio: '08:00', fim: '14:00' },
    domingo: { aberto: false, inicio: '08:00', fim: '12:00' },
  },
}

const CLIENTES_MOCK = [
  { id: '1', nome: 'Ana Lima',      telefone: '11999990001', email: 'ana@email.com',    ultimaVisita: '2026-04-28', totalGasto: 320, cortes: 6  },
  { id: '2', nome: 'Bruno Souza',   telefone: '11999990002', email: 'bruno@email.com',  ultimaVisita: '2026-04-20', totalGasto: 180, cortes: 3  },
  { id: '3', nome: 'Carla Nunes',   telefone: '11999990003', email: 'carla@email.com',  ultimaVisita: '2026-03-15', totalGasto: 540, cortes: 10 }, // VIP + Prêmio
  { id: '4', nome: 'Diego Martins', telefone: '11999990004', email: 'diego@email.com',  ultimaVisita: '2026-04-29', totalGasto: 90,  cortes: 8  }, // âmbar
  { id: '5', nome: 'Elisa Ramos',   telefone: '11999990005', email: 'elisa@email.com',  ultimaVisita: '2026-04-01', totalGasto: 750, cortes: 10 }, // VIP + Prêmio
]

const PROFISSIONAIS_MOCK = [
  { id: 'p1', nome: 'João Paulo', especialidade: 'Barbeiro', role: 'OWNER' },
  { id: 'p2', nome: 'Maria Clara', especialidade: 'Cabeleireira', role: 'BARBER' },
  { id: 'p3', nome: 'Rafael Torres', especialidade: 'Manicure', role: 'BARBER' },
]

const SERVICOS_MOCK = [
  { id: 's1', nome: 'Corte Masculino', duracao: 30, preco: 45 },
  { id: 's2', nome: 'Barba', duracao: 20, preco: 30 },
  { id: 's3', nome: 'Corte + Barba', duracao: 50, preco: 70 },
  { id: 's4', nome: 'Hidratação', duracao: 60, preco: 80 },
  { id: 's5', nome: 'Manicure', duracao: 45, preco: 35 },
]

const hoje = new Date().toISOString().slice(0, 10)
const AGENDAMENTOS_MOCK = [
  { id: 'a1', clienteId: '1', clienteNome: 'Ana Lima', clienteTelefone: '11999990001', servicoId: 's4', servico: 'Hidratação', profissionalId: 'p2', profissional: 'Maria Clara', dataHora: `${hoje}T09:00`, status: 'confirmado', valor: 80, obs: '' },
  { id: 'a2', clienteId: '2', clienteNome: 'Bruno Souza', clienteTelefone: '11999990002', servicoId: 's1', servico: 'Corte Masculino', profissionalId: 'p1', profissional: 'João Paulo', dataHora: `${hoje}T10:00`, status: 'agendado', valor: 45, obs: '' },
  { id: 'a3', clienteId: '4', clienteNome: 'Diego Martins', clienteTelefone: '11999990004', servicoId: 's3', servico: 'Corte + Barba', profissionalId: 'p1', profissional: 'João Paulo', dataHora: `${hoje}T11:00`, status: 'agendado', valor: 70, obs: 'Prefere franja curta' },
  { id: 'a4', clienteId: '5', clienteNome: 'Elisa Ramos', clienteTelefone: '11999990005', servicoId: 's5', servico: 'Manicure', profissionalId: 'p3', profissional: 'Rafael Torres', dataHora: `${hoje}T14:00`, status: 'confirmado', valor: 35, obs: '' },
  { id: 'a5', clienteId: '3', clienteNome: 'Carla Nunes', clienteTelefone: '11999990003', servicoId: 's2', servico: 'Barba', profissionalId: 'p1', profissional: 'João Paulo', dataHora: `${hoje}T15:30`, status: 'cancelado', valor: 30, obs: '' },
]

export function DadosProvider({ children }) {
  const [clientes, setClientes] = useState(CLIENTES_MOCK)
  const [servicos, setServicos] = useState(SERVICOS_MOCK)
  const [profissionais, setProfissionais] = useState(PROFISSIONAIS_MOCK)
  const [agendamentos, setAgendamentos] = useState(AGENDAMENTOS_MOCK)
  const [configuracoes, setConfiguracoes] = useState(CONFIG_MOCK)

  // ── Agendamentos ──
  function criarAgendamento(dados) {
    const novo = { ...dados, id: `a${Date.now()}` }
    setAgendamentos(prev => [...prev, novo])
    notificarNovoAgendamento(novo)
    return novo
  }

  function atualizarAgendamento(id, dados) {
    setAgendamentos(prev =>
      prev.map(a => a.id === id ? { ...a, ...dados } : a)
    )
    const ag = agendamentos.find(a => a.id === id)
    if (dados.status === 'concluido' && ag) notificarPosConclusao({ ...ag, ...dados })
    if (dados.status === 'cancelado' && ag) notificarCancelamento({ ...ag, ...dados })
  }

  function excluirAgendamento(id) {
    setAgendamentos(prev => prev.filter(a => a.id !== id))
  }

  // ── Clientes ──
  function criarCliente(dados) {
    const novo = { ...dados, id: `c${Date.now()}`, totalGasto: 0 }
    setClientes(prev => [...prev, novo])
    return novo
  }

  function atualizarCliente(id, dados) {
    setClientes(prev => prev.map(c => c.id === id ? { ...c, ...dados } : c))
  }

  // ── Serviços ──
  function criarServico(dados) {
    const novo = { ...dados, id: `s${Date.now()}` }
    setServicos(prev => [...prev, novo])
    return novo
  }

  function atualizarServico(id, dados) {
    setServicos(prev => prev.map(s => s.id === id ? { ...s, ...dados } : s))
  }

  function excluirServico(id) {
    setServicos(prev => prev.filter(s => s.id !== id))
  }

  // ── Profissionais ──
  function criarProfissional(dados) {
    const novo = { ...dados, id: `p${Date.now()}` }
    setProfissionais(prev => [...prev, novo])
    return novo
  }

  function excluirProfissional(id) {
    setProfissionais(prev => prev.filter(p => p.id !== id))
  }

  function alterarRole(id, role) {
    setProfissionais(prev => prev.map(p => p.id === id ? { ...p, role } : p))
  }

  // ── Configurações da barbearia ──
  function atualizarConfiguracoes(dados) {
    setConfiguracoes(prev => ({ ...prev, ...dados }))
  }

  const value = {
    clientes, servicos, profissionais, agendamentos, configuracoes,
    criarAgendamento, atualizarAgendamento, excluirAgendamento,
    criarCliente, atualizarCliente,
    criarServico, atualizarServico, excluirServico,
    criarProfissional, excluirProfissional, alterarRole,
    atualizarConfiguracoes,
  }

  return <DadosContext.Provider value={value}>{children}</DadosContext.Provider>
}

export function useDados() {
  const ctx = useContext(DadosContext)
  if (!ctx) throw new Error('useDados deve ser usado dentro de DadosProvider')
  return ctx
}
