import React, { useState } from 'react';
import './SuccessScreen.css';

const SuccessScreen = ({ 
  customerName = "Cliente", 
  service = "Corte Clássico", 
  professional = "João Silva", 
  date = "Hoje", 
  time = "14:30",
  onClose 
}) => {
  const [email, setEmail] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [emailSaved, setEmailSaved] = useState(false);

  const handleSaveEmail = (e) => {
    e.preventDefault();
    if (!email) return;

    setIsSaving(true);
    // Simula uma requisição para a API
    setTimeout(() => {
      setIsSaving(false);
      setEmailSaved(true);
      // Aqui você poderia salvar o email no localStorage ou chamar uma prop onSaveEmail(email)
    }, 1200);
  };

  return (
    <div className="success-screen-container">
      
      {/* Feedback de Sucesso */}
      <div className="success-icon-wrapper">
        <svg className="success-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path>
        </svg>
      </div>

      <h2 className="success-title">Horário Confirmado, {customerName}!</h2>
      <p className="success-subtitle">Tudo certo com o seu agendamento.</p>

      {/* Resumo Rápido */}
      <div className="summary-card">
        <div className="summary-item">
          <svg className="summary-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14.121 14.121L19 19m-7-7l7-7m-7 7l-2.879 2.879M12 12L9.121 9.121m0 5.758a3 3 0 10-4.243-4.243 3 3 0 004.243 4.243z"></path>
          </svg>
          <div className="summary-details">
            <span className="summary-label">Serviço</span>
            <span className="summary-value">{service}</span>
          </div>
        </div>

        <div className="summary-item">
          <svg className="summary-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
          </svg>
          <div className="summary-details">
            <span className="summary-label">Profissional</span>
            <span className="summary-value">{professional}</span>
          </div>
        </div>

        <div className="summary-item">
          <svg className="summary-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
          </svg>
          <div className="summary-details">
            <span className="summary-label">Data e Hora</span>
            <span className="summary-value">{date} às {time}</span>
          </div>
        </div>
      </div>

      {/* Captura de E-mail (Progressive Profiling) */}
      <div className="promo-section">
        <div className="promo-title">
          <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7"></path>
          </svg>
          Quer receber o recibo e cupons de desconto exclusivos?
        </div>
        
        {emailSaved ? (
          <div className="email-success-msg">
            <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
            </svg>
            E-mail salvo com sucesso!
          </div>
        ) : (
          <form className="email-form" onSubmit={handleSaveEmail}>
            <div className="email-input-wrapper">
              <input 
                type="email" 
                className="input" 
                placeholder="Seu melhor e-mail" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={isSaving}
              />
              <button 
                type="submit" 
                className="btn btn-primary btn-sm"
                disabled={isSaving}
              >
                {isSaving ? 'Salvando...' : 'Salvar E-mail'}
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Ação Secundária */}
      <div className="close-action">
        <button className="btn btn-secondary w-full" onClick={onClose}>
          Voltar ao início
        </button>
      </div>

    </div>
  );
};

export default SuccessScreen;
