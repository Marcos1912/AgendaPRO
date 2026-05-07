import React, { useState, useEffect } from 'react';
import './CancelamentoRapido.css';

// Configuração simulada do banco de dados
const HORAS_LIMITE_CANCELAMENTO = 1;

export default function CancelamentoRapido() {
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState('idle'); // 'idle', 'loading', 'success'
  const [isAllowedToCancel, setIsAllowedToCancel] = useState(true);

  // Mock de leitura de token da URL (ex: ?token=abc123xyz)
  const queryParams = new URLSearchParams(window.location.search);
  const token = queryParams.get('token');

  // Dados mockados do agendamento
  // Para testar o bloqueio (FORA do prazo), mude o multiplicador para 0.5 (30 minutos)
  const horasMock = 2; // Agendado para daqui a 2 horas (permite cancelar)
  const dataAgendamentoMock = new Date(Date.now() + horasMock * 60 * 60 * 1000);

  const appointmentData = {
    clienteNome: 'João Silva',
    servico: 'Corte Degradê',
    profissional: 'Rodrigo',
    dataHora: dataAgendamentoMock,
  };

  useEffect(() => {
    // Lógica para verificar se está DENTRO do prazo permitido
    const agora = new Date();
    const diferencaEmMilissegundos = appointmentData.dataHora.getTime() - agora.getTime();
    const diferencaEmHoras = diferencaEmMilissegundos / (1000 * 60 * 60);

    if (diferencaEmHoras >= HORAS_LIMITE_CANCELAMENTO) {
      setIsAllowedToCancel(true);
    } else {
      setIsAllowedToCancel(false);
    }
  }, []);

  const handleCancel = () => {
    setStatus('loading');
    
    // Simula a chamada na API de cancelamento
    setTimeout(() => {
      setStatus('success');
    }, 1500);
  };

  const handleWhatsApp = () => {
    const telefoneBarbearia = '5511999999999';
    const mensagem = encodeURIComponent(`Olá, preciso cancelar meu agendamento de ${appointmentData.servico} do dia ${appointmentData.dataHora.toLocaleDateString('pt-BR')}.`);
    window.open(`https://wa.me/${telefoneBarbearia}?text=${mensagem}`, '_blank');
  };

  if (status === 'success') {
    return (
      <div className="cancel-container">
        <div className="cancel-card success-view">
          <div className="success-icon">✓</div>
          <h1 className="success-title">Cancelamento Confirmado</h1>
          <p className="success-text">
            Seu agendamento foi cancelado com sucesso. Esperamos ver você novamente em breve!
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="cancel-container">
      <div className="cancel-card">
        <div className="cancel-header">
          <h1 className="cancel-title">Cancelar Agendamento</h1>
          <p className="cancel-subtitle">
            Revise os dados abaixo antes de confirmar o cancelamento.
          </p>
        </div>

        <div className="appointment-details">
          <div className="detail-row">
            <span className="detail-label">Cliente</span>
            <span className="detail-value">{appointmentData.clienteNome}</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">Serviço</span>
            <span className="detail-value">{appointmentData.servico}</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">Profissional</span>
            <span className="detail-value">{appointmentData.profissional}</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">Data e Hora</span>
            <span className="detail-value">
              {appointmentData.dataHora.toLocaleString('pt-BR', {
                day: '2-digit', month: '2-digit', year: 'numeric',
                hour: '2-digit', minute: '2-digit'
              })}
            </span>
          </div>
        </div>

        {isAllowedToCancel ? (
          <button 
            className="btn-cancel btn-danger" 
            onClick={handleCancel}
            disabled={status === 'loading'}
          >
            {status === 'loading' ? <div className="loader"></div> : 'Confirmar Cancelamento'}
          </button>
        ) : (
          <>
            <div className="cancel-alert">
              <p className="cancel-alert-text">
                O prazo para cancelamento online encerrou (menos de {HORAS_LIMITE_CANCELAMENTO}h). Para desmarcar, entre em contato diretamente com a barbearia.
              </p>
            </div>
            <button 
              className="btn-cancel btn-whatsapp" 
              onClick={handleWhatsApp}
            >
              Falar no WhatsApp
            </button>
          </>
        )}
      </div>
    </div>
  );
}
