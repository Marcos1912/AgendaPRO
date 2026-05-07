// src/pages/SuperAdmin/SuperAdmin.jsx
// Tela exclusiva para role SUPER_ADMIN — Gestão de Infraestrutura do SaaS
import React, { useState, useCallback } from 'react'
import './SuperAdmin.css'

// ── Barbearias mock para o seletor no header ──
const BARBEARIAS_MOCK = [
  { id: 'b1', nome: 'Barbearia AgendaPro (Demo)', plano: 'Pro' },
  { id: 'b2', nome: 'Barber King — Centro',       plano: 'Starter' },
  { id: 'b3', nome: 'Studio Hair & Beard',         plano: 'Pro' },
]

// ── QR Code SVG placeholder gerado dinamicamente ──
function QRCodePlaceholder({ seed }) {
  // Gera um grid 7×7 pseudo-aleatório baseado no seed
  const cells = Array.from({ length: 49 }, (_, i) => {
    const v = (seed * 31 + i * 97 + i * i * 7) % 100
    return v < 52
  })
  return (
    <svg
      viewBox="0 0 70 70"
      width="140"
      height="140"
      className="qr-svg"
      aria-label="QR Code de conexão WhatsApp"
    >
      <rect width="70" height="70" fill="#0d0d14" rx="4" />
      {cells.map((on, i) => {
        const row = Math.floor(i / 7)
        const col = i % 7
        return on ? (
          <rect
            key={i}
            x={col * 10}
            y={row * 10}
            width="9"
            height="9"
            rx="1.5"
            fill={on ? '#a78bfa' : 'transparent'}
            opacity={on ? 0.9 : 0}
          />
        ) : null
      })}
      {/* Finder patterns nos cantos */}
      {[[0,0],[50,0],[0,50]].map(([x,y], k) => (
        <g key={k}>
          <rect x={x} y={y} width="19" height="19" rx="3" fill="none" stroke="#8b5cf6" strokeWidth="2" />
          <rect x={x+5} y={y+5} width="9" height="9" rx="1.5" fill="#8b5cf6" />
        </g>
      ))}
    </svg>
  )
}

// ── Sub-componente: Campo com máscara de senha ──
function SecretInput({ id, label, placeholder, value, onChange, hint }) {
  const [visible, setVisible] = useState(false)
  return (
    <div className="sa-input-group">
      <label htmlFor={id} className="sa-label">{label}</label>
      <div className="sa-secret-wrap">
        <input
          id={id}
          className="input sa-input"
          type={visible ? 'text' : 'password'}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          autoComplete="off"
          spellCheck={false}
        />
        <button
          type="button"
          className="sa-eye-btn"
          onClick={() => setVisible(v => !v)}
          aria-label={visible ? 'Ocultar' : 'Mostrar'}
          title={visible ? 'Ocultar' : 'Mostrar'}
        >
          {visible ? '🙈' : '👁️'}
        </button>
      </div>
      {hint && <span className="sa-hint">{hint}</span>}
    </div>
  )
}

// ── Componente principal ──
export default function SuperAdmin() {
  const [barbeariaSel, setBarbeariaSel] = useState(BARBEARIAS_MOCK[0].id)

  // ── Card n8n ──
  const [webhookUrl,    setWebhookUrl]    = useState('https://n8n.meusaas.com/webhook/agendamento')
  const [bearerToken,   setBearerToken]   = useState('')
  const [savingN8n,     setSavingN8n]     = useState(false)
  const [savedN8n,      setSavedN8n]      = useState(false)

  // ── Card WhatsApp ──
  const [instancia,     setInstancia]     = useState('barbearia_agendapro')
  const [apiKey,        setApiKey]        = useState('')
  const [qrSeed,        setQrSeed]        = useState(42)
  const [qrLoading,     setQrLoading]     = useState(false)
  const [qrStatus,      setQrStatus]      = useState('disconnected') // connected | disconnected | scanning
  const [savingWa,      setSavingWa]      = useState(false)
  const [savedWa,       setSavedWa]       = useState(false)

  const barbearia = BARBEARIAS_MOCK.find(b => b.id === barbeariaSel)

  // ── Handlers ──
  async function handleSalvarN8n(e) {
    e.preventDefault()
    setSavingN8n(true)
    await new Promise(r => setTimeout(r, 900))
    setSavingN8n(false)
    setSavedN8n(true)
    setTimeout(() => setSavedN8n(false), 3000)
  }

  async function handleSalvarWa(e) {
    e.preventDefault()
    setSavingWa(true)
    await new Promise(r => setTimeout(r, 900))
    setSavingWa(false)
    setSavedWa(true)
    setTimeout(() => setSavedWa(false), 3000)
  }

  async function handleGerarQR() {
    setQrLoading(true)
    setQrStatus('scanning')
    await new Promise(r => setTimeout(r, 1800))
    setQrSeed(s => (s * 13 + 7) % 997 || 1)
    setQrLoading(false)
    // Simula conexão após 4s
    setTimeout(() => setQrStatus('connected'), 4000)
  }

  const statusQR = {
    connected:    { label: 'Conectado',      color: '#10b981', icon: '✅' },
    disconnected: { label: 'Desconectado',   color: '#ef4444', icon: '🔴' },
    scanning:     { label: 'Aguardando scan',color: '#f59e0b', icon: '⏳' },
  }[qrStatus]

  return (
    <div className="sa-page">

      {/* ════════════════════════════════════════
          HEADER
      ════════════════════════════════════════ */}
      <div className="sa-header">
        <div className="sa-header__left">
          <div className="sa-header__badge">
            <span className="sa-header__badge-icon">🛡️</span>
            Super Admin
          </div>
          <div>
            <h1 className="sa-header__title">Gestão de Infraestrutura</h1>
            <p className="sa-header__sub">
              Webhooks e APIs da barbearia selecionada abaixo
            </p>
          </div>
        </div>

        {/* Seletor de barbearia */}
        <div className="sa-barbshop-selector">
          <label htmlFor="sa-select-barb" className="sa-label">Barbearia Ativa</label>
          <div className="sa-select-wrap">
            <span className="sa-select-icon">🏪</span>
            <select
              id="sa-select-barb"
              className="input sa-select"
              value={barbeariaSel}
              onChange={e => setBarbeariaSel(e.target.value)}
            >
              {BARBEARIAS_MOCK.map(b => (
                <option key={b.id} value={b.id}>
                  {b.nome} — {b.plano}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* ── Alerta de contexto ── */}
      <div className="sa-context-bar">
        <span className="sa-context-dot" />
        Editando configurações de: <strong>{barbearia?.nome}</strong>
        <span className={`sa-plan-badge sa-plan-badge--${barbearia?.plano.toLowerCase()}`}>
          {barbearia?.plano}
        </span>
      </div>

      {/* ════════════════════════════════════════
          GRID DE CARDS
      ════════════════════════════════════════ */}
      <div className="sa-grid">

        {/* ────────────────────────────────
            CARD 1 — n8n Orquestração
        ──────────────────────────────── */}
        <form className="sa-card" onSubmit={handleSalvarN8n}>
          <div className="sa-card__header">
            <div className="sa-card__icon sa-card__icon--n8n">
              <svg viewBox="0 0 24 24" fill="none" width="22" height="22">
                <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.5"/>
                <path d="M8 12h8M12 8v8" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                <circle cx="7" cy="12" r="1.5" fill="currentColor"/>
                <circle cx="17" cy="12" r="1.5" fill="currentColor"/>
                <circle cx="12" cy="7" r="1.5" fill="currentColor"/>
                <circle cx="12" cy="17" r="1.5" fill="currentColor"/>
              </svg>
            </div>
            <div>
              <h2 className="sa-card__title">n8n — Orquestração</h2>
              <p className="sa-card__desc">Automatizações e workflows de agendamento</p>
            </div>
            <div className="sa-card__status-pill sa-card__status-pill--ok">
              <span />Ativo
            </div>
          </div>

          <div className="sa-divider" />

          <div className="sa-card__body">
            {/* URL do Webhook */}
            <div className="sa-input-group">
              <label htmlFor="n8n-webhook-url" className="sa-label">
                🔗 URL do Webhook Principal
              </label>
              <input
                id="n8n-webhook-url"
                className="input sa-input sa-input--mono"
                type="url"
                placeholder="https://n8n.meusaas.com/webhook/agendamento"
                value={webhookUrl}
                onChange={e => setWebhookUrl(e.target.value)}
                spellCheck={false}
              />
              <span className="sa-hint">
                Endpoint que recebe eventos de agendamento, cancelamento e conclusão
              </span>
            </div>

            {/* Bearer Token */}
            <SecretInput
              id="n8n-bearer"
              label="🔐 Bearer Token de Segurança"
              placeholder="sk-••••••••••••••••••••"
              value={bearerToken}
              onChange={e => setBearerToken(e.target.value)}
              hint="Token enviado no header Authorization: Bearer <token>"
            />

            {/* Testar conexão */}
            <div className="sa-action-row">
              <button
                type="button"
                className="btn sa-btn-test"
                onClick={() => window.open(webhookUrl, '_blank')}
                disabled={!webhookUrl}
              >
                🧪 Testar Endpoint
              </button>
              <button
                type="submit"
                className={`btn btn-primary sa-btn-save ${savingN8n ? 'sa-btn-save--loading' : ''}`}
                disabled={savingN8n}
              >
                {savingN8n
                  ? <><span className="sa-spinner" /> Salvando...</>
                  : savedN8n
                    ? '✅ Salvo!'
                    : '💾 Salvar n8n'}
              </button>
            </div>
          </div>
        </form>

        {/* ────────────────────────────────
            CARD 2 — WhatsApp (Evolution / Z-API)
        ──────────────────────────────── */}
        <form className="sa-card" onSubmit={handleSalvarWa}>
          <div className="sa-card__header">
            <div className="sa-card__icon sa-card__icon--wa">
              <svg viewBox="0 0 24 24" fill="currentColor" width="22" height="22">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.886 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
              </svg>
            </div>
            <div>
              <h2 className="sa-card__title">WhatsApp — Evolution API</h2>
              <p className="sa-card__desc">Instância de mensagens automatizadas</p>
            </div>
            <div className={`sa-card__status-pill ${qrStatus === 'connected' ? 'sa-card__status-pill--ok' : qrStatus === 'scanning' ? 'sa-card__status-pill--warn' : 'sa-card__status-pill--err'}`}>
              <span />{statusQR.label}
            </div>
          </div>

          <div className="sa-divider" />

          <div className="sa-card__body">
            <div className="sa-wa-layout">
              {/* Coluna esquerda: inputs */}
              <div className="sa-wa-inputs">
                <div className="sa-input-group">
                  <label htmlFor="wa-instancia" className="sa-label">
                    📱 Nome da Instância
                  </label>
                  <input
                    id="wa-instancia"
                    className="input sa-input sa-input--mono"
                    type="text"
                    placeholder="barbearia_agendapro"
                    value={instancia}
                    onChange={e => setInstancia(e.target.value.replace(/\s/g, '_').toLowerCase())}
                    spellCheck={false}
                  />
                  <span className="sa-hint">Identificador único da instância (sem espaços)</span>
                </div>

                <SecretInput
                  id="wa-apikey"
                  label="🗝️ Global API Key"
                  placeholder="evo-••••••••••••••••••••••"
                  value={apiKey}
                  onChange={e => setApiKey(e.target.value)}
                  hint="Chave mestre da Evolution API ou Z-API"
                />

                <div className="sa-action-row">
                  <button
                    type="submit"
                    className={`btn btn-primary sa-btn-save ${savingWa ? 'sa-btn-save--loading' : ''}`}
                    disabled={savingWa}
                    style={{ flex: 1 }}
                  >
                    {savingWa
                      ? <><span className="sa-spinner" /> Salvando...</>
                      : savedWa
                        ? '✅ Salvo!'
                        : '💾 Salvar API'}
                  </button>
                </div>
              </div>

              {/* Coluna direita: QR Code */}
              <div className="sa-qr-panel">
                <div className="sa-qr-label">QR Code de Conexão</div>

                <div className={`sa-qr-box ${qrLoading ? 'sa-qr-box--loading' : ''} ${qrStatus === 'connected' ? 'sa-qr-box--connected' : ''}`}>
                  {qrLoading ? (
                    <div className="sa-qr-spinner-wrap">
                      <div className="sa-qr-spinner" />
                      <span>Gerando QR...</span>
                    </div>
                  ) : (
                    <QRCodePlaceholder seed={qrSeed} />
                  )}

                  {/* Overlay de "conectado" */}
                  {qrStatus === 'connected' && !qrLoading && (
                    <div className="sa-qr-connected-overlay">
                      <span className="sa-qr-connected-icon">✅</span>
                      <span>Conectado</span>
                    </div>
                  )}
                </div>

                <div className="sa-qr-status" style={{ color: statusQR.color }}>
                  {statusQR.icon} {statusQR.label}
                </div>

                <button
                  type="button"
                  id="btn-gerar-qr"
                  className="btn sa-btn-qr"
                  onClick={handleGerarQR}
                  disabled={qrLoading}
                >
                  {qrLoading ? '⏳ Gerando...' : '🔄 Gerar novo QR Code'}
                </button>

                <p className="sa-qr-tip">
                  Escaneie com o WhatsApp do número da barbearia para conectar a instância.
                </p>
              </div>
            </div>
          </div>
        </form>

      </div>{/* /sa-grid */}

      {/* ── Footer técnico ── */}
      <div className="sa-tech-footer">
        <span>🔒 Painel de infraestrutura protegido por autenticação de 2 fatores</span>
        <span className="sa-tech-footer__sep">·</span>
        <span>Última alteração salva às {new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</span>
      </div>
    </div>
  )
}
