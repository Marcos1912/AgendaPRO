// src/lib/agendaUtils.js
// Funções utilitárias para geração de slots e mapeamento híbrido da Agenda

/**
 * Gera um array de strings ISO 8601 (ex: "2026-05-06T09:00:00")
 * baseado no horário de abertura, fechamento e intervalo da barbearia.
 *
 * @param {string} abertura  - Hora de abertura no formato "HH:MM" (ex: "08:00")
 * @param {string} fechamento - Hora de fechamento no formato "HH:MM" (ex: "18:00")
 * @param {number} intervalo - Intervalo em minutos (15, 30 ou 60)
 * @param {string} [data]    - Data no formato "YYYY-MM-DD" (padrão: hoje)
 * @returns {string[]}       - Array de strings ISO 8601
 */
export function generateTimeSlots(abertura, fechamento, intervalo, data) {
  const dateStr = data ?? new Date().toISOString().slice(0, 10)

  const [aHour, aMin] = abertura.split(':').map(Number)
  const [fHour, fMin] = fechamento.split(':').map(Number)

  const startMinutes = aHour * 60 + aMin
  const endMinutes = fHour * 60 + fMin

  const slots = []
  for (let m = startMinutes; m < endMinutes; m += intervalo) {
    const h = Math.floor(m / 60)
    const min = m % 60
    const hh = String(h).padStart(2, '0')
    const mm = String(min).padStart(2, '0')
    slots.push(`${dateStr}T${hh}:${mm}:00`)
  }

  return slots
}

/**
 * Mapeia slots de tempo contra agendamentos usando a regra de
 * intersecção temporal:  slot >= ag.inicio  &&  slot < ag.fim
 *
 * @param {string[]} slots         - Array de ISO strings gerados por generateTimeSlots
 * @param {object[]} agendamentos  - Agendamentos do dia (com dataHora, duracao em min)
 * @param {object[]} servicos      - Lista de serviços para resolver duração
 * @returns {{ slot: string, agendamento: object|null }[]}
 */
export function mapSlotsToAgendamentos(slots, agendamentos, servicos) {
  return slots.map(slot => {
    const slotMs = new Date(slot).getTime()

    const agendamento = agendamentos.find(ag => {
      const inicio = new Date(ag.dataHora.length === 16 ? ag.dataHora + ':00' : ag.dataHora).getTime()

      // Resolve a duração pelo serviço (fallback 30 min)
      const servico = servicos.find(s => s.id === ag.servicoId)
      const duracaoMin = servico?.duracao ?? 30
      const fim = inicio + duracaoMin * 60 * 1000

      // Regra de intersecção: slot >= inicio && slot < fim
      return slotMs >= inicio && slotMs < fim
    }) ?? null

    return { slot, agendamento }
  })
}

/**
 * Formata uma string ISO 8601 para exibição "HH:MM".
 * @param {string} isoStr
 * @returns {string}
 */
export function formatSlotLabel(isoStr) {
  return isoStr.slice(11, 16)
}
