// src/services/n8n.js
// Funções para disparar automações via webhooks do n8n

// ⚠️ Substitua pela URL do seu webhook n8n
const N8N_BASE_URL = import.meta.env.VITE_N8N_WEBHOOK_URL || 'https://seu-n8n.com/webhook'

async function dispararWebhook(endpoint, payload) {
  try {
    const res = await fetch(`${N8N_BASE_URL}/${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    if (!res.ok) throw new Error(`Webhook falhou: ${res.status}`)
    return await res.json()
  } catch (err) {
    console.error('[n8n] Erro ao disparar webhook:', err)
    // Não quebra o fluxo — automação é secundária
  }
}

/**
 * Disparado quando um novo agendamento é criado
 */
export function notificarNovoAgendamento(agendamento) {
  return dispararWebhook('novo-agendamento', {
    evento: 'NOVO_AGENDAMENTO',
    cliente: agendamento.clienteNome,
    telefone: agendamento.clienteTelefone,
    servico: agendamento.servico,
    profissional: agendamento.profissional,
    dataHora: agendamento.dataHora,
    agendamentoId: agendamento.id,
  })
}

/**
 * Disparado quando agendamento é confirmado
 */
export function notificarConfirmacao(agendamento) {
  return dispararWebhook('confirmacao', {
    evento: 'CONFIRMADO',
    cliente: agendamento.clienteNome,
    telefone: agendamento.clienteTelefone,
    dataHora: agendamento.dataHora,
    agendamentoId: agendamento.id,
  })
}

/**
 * Disparado quando agendamento é cancelado
 */
export function notificarCancelamento(agendamento) {
  return dispararWebhook('cancelamento', {
    evento: 'CANCELADO',
    cliente: agendamento.clienteNome,
    telefone: agendamento.clienteTelefone,
    dataHora: agendamento.dataHora,
    agendamentoId: agendamento.id,
  })
}

/**
 * Disparado após atendimento concluído (pedir avaliação)
 */
export function notificarPosConclusao(agendamento) {
  return dispararWebhook('pos-atendimento', {
    evento: 'CONCLUIDO',
    cliente: agendamento.clienteNome,
    telefone: agendamento.clienteTelefone,
    servico: agendamento.servico,
    agendamentoId: agendamento.id,
  })
}

/**
 * Reativação: cliente sem retorno há 30+ dias
 */
export function notificarReativacao(cliente) {
  return dispararWebhook('reativacao', {
    evento: 'REATIVACAO',
    cliente: cliente.nome,
    telefone: cliente.telefone,
    ultimaVisita: cliente.ultimaVisita,
  })
}
