import React, { useState, useEffect, useRef } from 'react';
import './AgendamentoCliente.css';

// Mock Data
const SERVICOS_MOCK = [
  { id: 's1', nome: 'Corte Degradê', preco: 40, duracao: '30 min' },
  { id: 's2', nome: 'Barba Terapia', preco: 35, duracao: '30 min' },
  { id: 's3', nome: 'Corte + Barba', preco: 70, duracao: '1h' },
  { id: 's4', nome: 'Sobrancelha', preco: 15, duracao: '15 min' }
];

const PROFISSIONAIS_MOCK = [
  { id: 'todos', nome: 'Qualquer um', avatar: '?' },
  { id: 'p1', nome: 'Rodrigo', avatar: 'RO' },
  { id: 'p2', nome: 'Felipe', avatar: 'FE' },
  { id: 'p3', nome: 'Carlos', avatar: 'CA' }
];

export default function AgendamentoCliente() {
  const [step, setStep] = useState(1);
  
  // State for selections
  const [servicoSelecionado, setServicoSelecionado] = useState(null);
  const [profissionalSelecionado, setProfissionalSelecionado] = useState(null);
  const [dataSelecionada, setDataSelecionada] = useState(new Date());
  const [horaSelecionada, setHoraSelecionada] = useState(null);
  
  // State for Step 4 (Auth)
  const [telefone, setTelefone] = useState('');
  const [nome, setNome] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState(['', '', '', '']);
  
  // State for Dependent Profile
  const [perfilAgendamento, setPerfilAgendamento] = useState(null); // 'mim' | 'outra'
  const [nomeDependente, setNomeDependente] = useState('');
  
  // OTP Backoff State
  const [otpLockUntil, setOtpLockUntil] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [otpAttempts, setOtpAttempts] = useState(0);

  const otpRefs = [useRef(), useRef(), useRef(), useRef()];

  // Generate days for ribbon
  const diasRibbon = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return {
      date: d,
      dia: d.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', ''),
      num: d.getDate(),
      key: d.toISOString().slice(0, 10)
    };
  });

  const HORARIOS = ['09:00', '09:30', '10:00', '10:30', '11:00', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30'];

  // Effect to handle exponential backoff timer
  useEffect(() => {
    // Load from localStorage on mount
    const savedState = localStorage.getItem('pwa_otp_state');
    if (savedState) {
      const parsed = JSON.parse(savedState);
      setOtpAttempts(parsed.attempts || 0);
      setOtpLockUntil(parsed.lockUntil || 0);
    }
  }, []);

  useEffect(() => {
    let interval;
    if (otpLockUntil > Date.now()) {
      interval = setInterval(() => {
        const remaining = Math.ceil((otpLockUntil - Date.now()) / 1000);
        if (remaining <= 0) {
          setTimeRemaining(0);
          clearInterval(interval);
        } else {
          setTimeRemaining(remaining);
        }
      }, 1000);
    } else {
      setTimeRemaining(0);
    }
    return () => clearInterval(interval);
  }, [otpLockUntil]);

  const handleNextStep = () => setStep(s => s + 1);
  const handlePrevStep = () => {
    if (step === 4 && otpSent) {
      setOtpSent(false); // Back to phone input
      return;
    }
    setStep(s => s - 1);
  };

  const handleTelefoneChange = (e) => {
    let val = e.target.value.replace(/\D/g, '');
    if (val.length > 11) val = val.slice(0, 11);
    
    // Mask (XX) XXXXX-XXXX
    let masked = val;
    if (val.length > 2) masked = `(${val.slice(0,2)}) ${val.slice(2)}`;
    if (val.length > 7) masked = `(${val.slice(0,2)}) ${val.slice(2,7)}-${val.slice(7)}`;
    
    setTelefone(masked);
  };

  const requestOTP = () => {
    if (timeRemaining > 0) return; // Prevent if locked

    const currentAttempts = otpAttempts + 1;
    let lockDurationSeconds = 0;

    if (currentAttempts === 1) {
      lockDurationSeconds = 60; // 1 min
    } else if (currentAttempts === 2) {
      lockDurationSeconds = 180; // 3 mins
    } else {
      lockDurationSeconds = 7200; // 2 hours
    }

    const newLockUntil = Date.now() + (lockDurationSeconds * 1000);
    
    setOtpAttempts(currentAttempts);
    setOtpLockUntil(newLockUntil);
    
    // Save to localStorage to persist block
    localStorage.setItem('pwa_otp_state', JSON.stringify({
      attempts: currentAttempts,
      lockUntil: newLockUntil
    }));

    setOtpSent(true);
    // Auto focus first OTP input
    setTimeout(() => otpRefs[0].current?.focus(), 100);
  };

  const handleOtpChange = (index, value) => {
    if (value.length > 1) value = value[0];
    if (!/^\d*$/.test(value)) return;

    const newOtp = [...otpCode];
    newOtp[index] = value;
    setOtpCode(newOtp);

    // Auto next
    if (value && index < 3) {
      otpRefs[index + 1].current.focus();
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otpCode[index] && index > 0) {
      otpRefs[index - 1].current.focus();
    }
  };

  const formatTimeRemaining = (seconds) => {
    if (seconds >= 3600) {
      return `Tente novamente em 2 horas.`;
    }
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const isBlocked = otpAttempts >= 3 && timeRemaining > 0;

  // Render Steps
  const renderStep1 = () => (
    <div className="pwa-step-transition">
      <h2 className="pwa-step-title">O que vamos fazer?</h2>
      <p className="pwa-step-subtitle mb-6">Escolha o serviço desejado</p>
      
      <div>
        {SERVICOS_MOCK.map(s => (
          <div 
            key={s.id} 
            className={`pwa-service-card ${servicoSelecionado?.id === s.id ? 'selected' : ''}`}
            onClick={() => setServicoSelecionado(s)}
          >
            <div>
              <div className="pwa-service-title">{s.nome}</div>
              <div className="text-sm text-[var(--pwa-text-secondary)] mt-1">{s.duracao}</div>
            </div>
            <div className="pwa-service-price">R$ {s.preco}</div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className="pwa-step-transition">
      <h2 className="pwa-step-title">Quem vai te atender?</h2>
      <p className="pwa-step-subtitle mb-6">Escolha um profissional</p>
      
      <div className="pwa-prof-grid">
        {PROFISSIONAIS_MOCK.map(p => (
          <div 
            key={p.id}
            className={`pwa-prof-card ${profissionalSelecionado?.id === p.id ? 'selected' : ''}`}
            onClick={() => setProfissionalSelecionado(p)}
          >
            <div className="pwa-prof-avatar">{p.avatar}</div>
            <div className="pwa-prof-name">{p.nome}</div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderStep3 = () => {
    const dataStr = dataSelecionada.toISOString().slice(0, 10);
    return (
      <div className="pwa-step-transition">
        <h2 className="pwa-step-title">Qual horário?</h2>
        <p className="pwa-step-subtitle mb-6">Selecione o melhor dia e horário</p>
        
        <div className="pwa-days-ribbon">
          {diasRibbon.map(d => (
            <div 
              key={d.key}
              className={`pwa-day-btn ${dataStr === d.key ? 'selected' : ''}`}
              onClick={() => { setDataSelecionada(d.date); setHoraSelecionada(null); }}
            >
              <span className="day-name">{d.dia}</span>
              <span className="day-num">{d.num}</span>
            </div>
          ))}
        </div>

        <div className="pwa-times-grid">
          {HORARIOS.map(hora => (
            <div 
              key={hora}
              className={`pwa-time-btn ${horaSelecionada === hora ? 'selected' : ''}`}
              onClick={() => setHoraSelecionada(hora)}
            >
              {hora}
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderStep4 = () => {
    if (!otpSent) {
      return (
        <div className="pwa-step-transition">
          <h2 className="pwa-step-title">Quase lá!</h2>
          <p className="pwa-step-subtitle mb-6">Como podemos te chamar?</p>
          
          <div className="pwa-input-group">
            <label className="pwa-label">Seu Nome</label>
            <input 
              type="text" 
              className="pwa-input" 
              placeholder="Ex: João Silva" 
              value={nome}
              onChange={(e) => setNome(e.target.value)}
            />
          </div>

          <div className="pwa-input-group">
            <label className="pwa-label">Seu WhatsApp</label>
            <input 
              type="tel" 
              className="pwa-input" 
              placeholder="(00) 00000-0000" 
              value={telefone}
              onChange={handleTelefoneChange}
            />
          </div>
        </div>
      );
    }

    const isOtpComplete = otpCode.join('').length === 4;

    // OTP View
    return (
      <div className="pwa-step-transition flex flex-col items-center pt-8">
        <h2 className="pwa-step-title text-center">Código de Confirmação</h2>
        <p className="pwa-step-subtitle text-center mb-2">
          Enviamos um código para o WhatsApp<br/>
          <strong className="text-white">{telefone}</strong>
        </p>
        
        <div className="pwa-otp-container">
          {otpCode.map((digit, idx) => (
            <input
              key={idx}
              ref={otpRefs[idx]}
              type="tel"
              className="pwa-otp-input"
              value={digit}
              onChange={(e) => handleOtpChange(idx, e.target.value)}
              onKeyDown={(e) => handleOtpKeyDown(idx, e)}
              disabled={isOtpComplete}
            />
          ))}
        </div>

        {isBlocked ? (
          <div className="pwa-error-msg">
            Limite de tentativas excedido.<br/>{formatTimeRemaining(timeRemaining)}
          </div>
        ) : !isOtpComplete ? (
          timeRemaining > 0 ? (
            <div className="pwa-timer-msg">
              Reenviar código em <strong>{formatTimeRemaining(timeRemaining)}</strong>
            </div>
          ) : (
            <button 
              className="text-[var(--pwa-primary)] font-bold mt-4 p-2 text-sm"
              onClick={requestOTP}
            >
              Reenviar Código
            </button>
          )
        ) : null}

        {/* Seleção de Perfil após OTP completo */}
        {isOtpComplete && (
          <div className="w-full mt-6 pwa-step-transition">
            <h3 className="font-bold text-center mb-4">Para quem é este agendamento?</h3>
            <div className="pwa-radio-group">
              <div 
                className={`pwa-radio-btn ${perfilAgendamento === 'mim' ? 'selected' : ''}`}
                onClick={() => setPerfilAgendamento('mim')}
              >
                <div className="pwa-radio-circle"></div>
                Para mim
              </div>
              <div 
                className={`pwa-radio-btn ${perfilAgendamento === 'outra' ? 'selected' : ''}`}
                onClick={() => setPerfilAgendamento('outra')}
              >
                <div className="pwa-radio-circle"></div>
                Para outra pessoa
              </div>
            </div>

            {perfilAgendamento === 'outra' && (
              <div className="pwa-input-group mt-6 pwa-step-transition">
                <label className="pwa-label">Nome da pessoa que será atendida</label>
                <input 
                  type="text" 
                  className="pwa-input" 
                  placeholder="Ex: Pedro Silva" 
                  value={nomeDependente}
                  onChange={(e) => setNomeDependente(e.target.value)}
                  autoFocus
                />
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  const isNextDisabled = () => {
    if (step === 1) return !servicoSelecionado;
    if (step === 2) return !profissionalSelecionado;
    if (step === 3) return !horaSelecionada;
    if (step === 4 && !otpSent) return nome.trim().length < 3 || telefone.length < 14;
    if (step === 4 && otpSent) {
      if (otpCode.join('').length < 4) return true;
      if (!perfilAgendamento) return true;
      if (perfilAgendamento === 'outra' && nomeDependente.trim().length < 3) return true;
    }
    return false;
  };

  return (
    <div className="pwa-container">
      {/* Header com Voltar */}
      <div className="pwa-header flex items-center justify-between">
        {step > 1 ? (
          <button onClick={handlePrevStep} className="text-[var(--pwa-primary)] font-bold p-2 -ml-2">
            ← Voltar
          </button>
        ) : (
          <div className="w-16"></div> // Spacer
        )}
        <div className="font-bold text-lg">Agendamento</div>
        <div className="w-16 text-right text-xs font-bold text-[var(--pwa-text-secondary)]">
          {step}/4
        </div>
      </div>

      <div className="pwa-content-area">
        {step === 1 && renderStep1()}
        {step === 2 && renderStep2()}
        {step === 3 && renderStep3()}
        {step === 4 && renderStep4()}
      </div>

      {/* Bottom Actions */}
      <div className="pwa-bottom-bar">
        {step < 4 ? (
          <button 
            className="pwa-btn pwa-btn-primary" 
            disabled={isNextDisabled()} 
            onClick={handleNextStep}
          >
            Continuar
          </button>
        ) : !otpSent ? (
          <button 
            className="pwa-btn pwa-btn-primary" 
            disabled={isNextDisabled() || isBlocked} 
            onClick={requestOTP}
          >
            Receber Código
          </button>
        ) : (
          <button 
            className="pwa-btn pwa-btn-primary" 
            disabled={isNextDisabled()} 
            onClick={() => {
              const payload = {
                whatsappLogado: telefone,
                nomePaciente: perfilAgendamento === 'mim' ? nome : nomeDependente,
                donoAgendamento: nome,
                perfilSelecionado: perfilAgendamento,
                servico: servicoSelecionado,
                profissional: profissionalSelecionado,
                data: dataSelecionada,
                hora: horaSelecionada
              };
              console.log('--- Payload Final de Agendamento ---', payload);
              alert('Agendamento Confirmado! Veja o console.log com o payload.');
            }}
          >
            Confirmar Agendamento
          </button>
        )}
      </div>
    </div>
  );
}
