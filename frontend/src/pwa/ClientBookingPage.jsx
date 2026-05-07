// src/pwa/ClientBookingPage.jsx
import React, { useState } from 'react';
import './ClientBookingPage.css';

const MOCK_PROFISSIONAIS = [
  { id: 'todos', nome: 'Qualquer Profissional', avatar: null },
  { id: 'p1', nome: 'Rodrigo', avatar: 'https://images.unsplash.com/photo-1599351431202-1e0f0137899a?q=80&w=150&auto=format&fit=crop' },
  { id: 'p2', nome: 'Felipe', avatar: 'https://images.unsplash.com/photo-1622286342621-4bd786c2447c?q=80&w=150&auto=format&fit=crop' },
  { id: 'p3', nome: 'Carlos', avatar: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?q=80&w=150&auto=format&fit=crop' }
];

const MOCK_SERVICES = [
  { id: 'corte', nome: 'Corte Degradê', preco: 'R$ 40', duracao: '30 min' },
  { id: 'barba', nome: 'Barba Terapia', preco: 'R$ 35', duracao: '30 min' },
  { id: 'combo', nome: 'Corte + Barba', preco: 'R$ 70', duracao: '1 hora' },
  { id: 'sobrancelha', nome: 'Sobrancelha', preco: 'R$ 15', duracao: '15 min' }
];

const MOCK_TIMES = ['09:00', '09:30', '10:00', '10:30', '11:00', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30'];

const MOCK_PORTFOLIO_IMAGES = [
  { id: 1, url: 'https://images.unsplash.com/photo-1599351431202-1e0f0137899a?q=80&w=400&auto=format&fit=crop' },
  { id: 2, url: 'https://images.unsplash.com/photo-1622286342621-4bd786c2447c?q=80&w=400&auto=format&fit=crop' },
  { id: 3, url: 'https://images.unsplash.com/photo-1512864084360-7c0c4d0a0845?q=80&w=400&auto=format&fit=crop' },
  { id: 4, url: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?q=80&w=400&auto=format&fit=crop' },
  { id: 5, url: 'https://images.unsplash.com/photo-1621605815971-fbc98d665033?q=80&w=400&auto=format&fit=crop' },
  { id: 6, url: 'https://images.unsplash.com/photo-1532710093739-9470ac1d4e5b?q=80&w=400&auto=format&fit=crop' }
];

export default function ClientBookingPage() {
  const [profissionalSelecionado, setProfissionalSelecionado] = useState(null);
  const [servicoSelecionado, setServicoSelecionado] = useState(null);
  const [dataSelecionada, setDataSelecionada] = useState(new Date());
  const [horaSelecionada, setHoraSelecionada] = useState(null);
  const [whatsapp, setWhatsapp] = useState('');
  const [cpf, setCpf] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  
  // Estado do Modal de Portfólio: null ou { tipo: 'barbearia' | 'profissional', titulo: string }
  const [portfolioModal, setPortfolioModal] = useState(null);

  // Geração do calendário horizontal
  const diasRibbon = Array.from({ length: 14 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return {
      date: d,
      diaSemana: d.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '').toUpperCase(),
      diaNum: d.getDate(),
      key: d.toISOString().slice(0, 10)
    };
  });
  const dataStr = dataSelecionada.toISOString().slice(0, 10);

  const handleWhatsappChange = (e) => {
    let val = e.target.value.replace(/\D/g, '');
    if (val.length > 11) val = val.slice(0, 11);
    
    let masked = val;
    if (val.length > 2) masked = `(${val.slice(0,2)}) ${val.slice(2)}`;
    if (val.length > 7) masked = `(${val.slice(0,2)}) ${val.slice(2,7)}-${val.slice(7)}`;
    
    setWhatsapp(masked);
  };

  const handleCpfChange = (e) => {
    let val = e.target.value.replace(/\D/g, '');
    if (val.length > 11) val = val.slice(0, 11);
    
    let masked = val;
    if (val.length > 3) masked = `${val.slice(0,3)}.${val.slice(3)}`;
    if (val.length > 6) masked = `${val.slice(0,3)}.${val.slice(3,6)}.${val.slice(6)}`;
    if (val.length > 9) masked = `${val.slice(0,3)}.${val.slice(3,6)}.${val.slice(6,9)}-${val.slice(9)}`;
    
    setCpf(masked);
  };

  const isFormValid = profissionalSelecionado && servicoSelecionado && horaSelecionada && whatsapp.length >= 14 && cpf.length >= 14;

  const handleSubmit = () => {
    if (!isFormValid) return;
    setIsSubmitting(true);
    
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSuccess(true);
    }, 2000);
  };

  const handleReset = () => {
    setProfissionalSelecionado(null);
    setServicoSelecionado(null);
    setHoraSelecionada(null);
    setWhatsapp('');
    setCpf('');
    setDataSelecionada(new Date());
    setIsSuccess(false);
  };

  if (isSuccess) {
    return (
      <div className="cbp-success-state">
        <div className="cbp-success-content">
          <div className="cbp-success-icon-wrapper">
            <div className="cbp-success-icon">✅</div>
          </div>
          <h2>Agendamento Confirmado!</h2>
          <p>Enviamos os detalhes para o seu WhatsApp.</p>
          <button className="cbp-btn-reset" onClick={handleReset}>Voltar ao início</button>
        </div>
      </div>
    );
  }

  return (
    <div className="cbp-container">
      {/* Cabeçalho do Tenant */}
      <header className="cbp-header">
        <img 
          src="https://images.unsplash.com/photo-1593702275687-f8b402bf1fb5?q=80&w=150&auto=format&fit=crop" 
          alt="Logo Barber King" 
          className="cbp-logo-img" 
        />
        <h1>Barber King</h1>
        <p className="cbp-address">
          <span>📍</span> Av. Paulista, 1578 - São Paulo, SP
        </p>
        <button 
          className="cbp-btn-gallery"
          onClick={() => setPortfolioModal({ tipo: 'barbearia', titulo: 'Galeria da Barbearia' })}
        >
          Ver Galeria da Barbearia
        </button>
      </header>

      <main className="cbp-main">
        {/* Passo 1: Escolha o Profissional */}
        <section className="cbp-section">
          <h2>1. Escolha o Profissional</h2>
          <div className="cbp-prof-scroll">
            {MOCK_PROFISSIONAIS.map(p => (
              <div
                key={p.id}
                className={`cbp-prof-card ${profissionalSelecionado === p.id ? 'cbp-prof-card--active' : ''}`}
                onClick={() => setProfissionalSelecionado(p.id)}
              >
                {p.avatar ? (
                  <img src={p.avatar} alt={p.nome} className="cbp-prof-avatar" />
                ) : (
                  <div className="cbp-prof-avatar cbp-prof-avatar--fallback">
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
                  </div>
                )}
                <span className="cbp-prof-name">{p.nome}</span>
                {p.id !== 'todos' && (
                  <button 
                    className="cbp-prof-portfolio-btn"
                    onClick={(e) => { 
                      e.stopPropagation(); 
                      setPortfolioModal({ tipo: 'profissional', titulo: `Portfólio de ${p.nome}` }); 
                    }}
                  >
                    Ver Portfólio ✂️
                  </button>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Passo 2: Escolha o Serviço */}
        <section className="cbp-section">
          <h2>2. Escolha o Serviço</h2>
          <div className="cbp-services-scroll">
            {MOCK_SERVICES.map(s => (
              <button
                key={s.id}
                className={`cbp-service-pill ${servicoSelecionado === s.id ? 'cbp-service-pill--active' : ''}`}
                onClick={() => setServicoSelecionado(s.id)}
              >
                <div className="cbp-sp-info">
                  <span className="cbp-sp-name">{s.nome}</span>
                  <span className="cbp-sp-duracao">⏳ {s.duracao}</span>
                </div>
                <span className="cbp-sp-price">{s.preco}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Passo 3: Data e Horário */}
        <section className="cbp-section">
          <h2>3. Data e Horário</h2>
          
          <div className="cbp-days-ribbon">
            {diasRibbon.map(d => (
              <button
                key={d.key}
                className={`cbp-day-btn ${dataStr === d.key ? 'cbp-day-btn--active' : ''}`}
                onClick={() => { setDataSelecionada(d.date); setHoraSelecionada(null); }}
              >
                <span className="cbp-day-name">{d.diaSemana}</span>
                <span className="cbp-day-num">{d.diaNum}</span>
              </button>
            ))}
          </div>

          <div className="cbp-times-grid">
            {MOCK_TIMES.map(time => (
              <button
                key={time}
                className={`cbp-time-btn ${horaSelecionada === time ? 'cbp-time-btn--active' : ''}`}
                onClick={() => setHoraSelecionada(time)}
              >
                {time}
              </button>
            ))}
          </div>
        </section>

        {/* Passo 4: Seus Dados */}
        <section className="cbp-section cbp-section--last">
          <h2>4. Seus Dados</h2>
          <div className="cbp-form-wrapper">
            <div className="cbp-input-group">
              <span className="cbp-input-icon">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>
              </span>
              <input
                type="tel"
                className="cbp-input cbp-input--with-icon"
                placeholder="Seu WhatsApp (ex: (11) 99999-9999)"
                value={whatsapp}
                onChange={handleWhatsappChange}
              />
            </div>
            <div className="cbp-input-group mt-3">
              <span className="cbp-input-icon">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><circle cx="8.5" cy="11.5" r="2.5"></circle><path d="M12 16v-1c0-1.1-.9-2-2-2H7c-1.1 0-2 .9-2 2v1"></path><line x1="16" y1="10" x2="18" y2="10"></line><line x1="16" y1="14" x2="18" y2="14"></line></svg>
              </span>
              <input
                type="tel"
                className="cbp-input cbp-input--with-icon"
                placeholder="Seu CPF (para fidelidade)"
                value={cpf}
                onChange={handleCpfChange}
              />
            </div>
          </div>
        </section>
      </main>

      {/* Ação Final: Sticky Bottom Action */}
      <div className="cbp-sticky-bottom">
        <button 
          className={`cbp-submit-btn ${isSubmitting ? 'cbp-submit-btn--loading' : ''}`}
          disabled={!isFormValid || isSubmitting}
          onClick={handleSubmit}
        >
          {isSubmitting ? (
            <>
              <span className="cbp-spinner"></span>
              Confirmando horário...
            </>
          ) : (
            'Confirmar Agendamento'
          )}
        </button>
      </div>

      {/* Modal de Portfólio (Overlay) */}
      {portfolioModal && (
        <div className="cbp-portfolio-modal">
          <div className="cbp-pm-header">
            <h3>{portfolioModal.titulo}</h3>
            <button className="cbp-pm-close" onClick={() => setPortfolioModal(null)}>×</button>
          </div>
          <div className="cbp-pm-content">
            <div className="cbp-pm-grid">
              {MOCK_PORTFOLIO_IMAGES.map(img => (
                <div key={img.id} className="cbp-pm-img-wrapper">
                  <img src={img.url} alt="Corte do portfólio" loading="lazy" />
                </div>
              ))}
            </div>
            <p className="cbp-pm-hint">Estes são exemplos reais dos nossos serviços. Selecione um profissional e horário para garantir sua vaga!</p>
          </div>
        </div>
      )}
    </div>
  );
}
