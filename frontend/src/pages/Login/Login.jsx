// src/pages/Login/Login.jsx
import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import './Login.css'

export default function Login() {
  const { login, recuperarSenha } = useAuth()
  const navigate = useNavigate()

  const [modo, setModo] = useState('login') // 'login' | 'esqueci'
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [carregando, setCarregando] = useState(false)
  const [erro, setErro] = useState('')
  const [sucesso, setSucesso] = useState('')

  async function handleLogin(e) {
    e.preventDefault()
    setErro('')
    setCarregando(true)
    try {
      await login(email, senha)
      navigate('/dashboard')
    } catch (err) {
      const msgs = {
        'auth/user-not-found': 'Usuário não encontrado.',
        'auth/wrong-password': 'Senha incorreta.',
        'auth/invalid-credential': 'Email ou senha inválidos.',
        'auth/too-many-requests': 'Muitas tentativas. Aguarde um momento.',
      }
      setErro(msgs[err.code] || 'Erro ao fazer login. Tente novamente.')
    } finally {
      setCarregando(false)
    }
  }

  async function handleEsqueciSenha(e) {
    e.preventDefault()
    if (!email) { setErro('Informe seu e-mail.'); return }
    setErro('')
    setCarregando(true)
    try {
      await recuperarSenha(email)
      setSucesso('E-mail de recuperação enviado! Verifique sua caixa de entrada.')
    } catch {
      setErro('Erro ao enviar e-mail. Verifique se o endereço está correto.')
    } finally {
      setCarregando(false)
    }
  }

  return (
    <div className="login-page">
      {/* Orbs decorativos */}
      <div className="login-bg-orb login-bg-orb-1" />
      <div className="login-bg-orb login-bg-orb-2" />

      <div className="login-card">
        {/* Logo */}
        <div className="login-logo">
          <div className="login-logo-icon">📅</div>
          <h1>AgendaPro</h1>
          <p>Sistema de agendamento inteligente</p>
        </div>

        {/* Mensagens */}
        {erro && <div className="login-error">{erro}</div>}
        {sucesso && <div className="login-success">{sucesso}</div>}

        {modo === 'login' ? (
          <form className="login-form" onSubmit={handleLogin}>
            <div className="input-group">
              <label htmlFor="email">E-mail</label>
              <input
                id="email"
                className="input"
                type="email"
                placeholder="seu@email.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </div>

            <div className="input-group">
              <label htmlFor="senha">Senha</label>
              <input
                id="senha"
                className="input"
                type="password"
                placeholder="••••••••"
                value={senha}
                onChange={e => setSenha(e.target.value)}
                required
                autoComplete="current-password"
              />
            </div>

            <button
              id="btn-login"
              className="btn btn-primary w-full"
              type="submit"
              disabled={carregando}
              style={{ justifyContent: 'center', marginTop: 8 }}
            >
              {carregando ? 'Entrando...' : 'Entrar'}
            </button>

            <div className="login-divider">
              <button type="button" onClick={() => { setModo('esqueci'); setErro(''); setSucesso('') }}>
                Esqueci minha senha
              </button>
            </div>
          </form>
        ) : (
          <form className="login-form" onSubmit={handleEsqueciSenha}>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
              Informe seu e-mail e enviaremos um link para redefinir a senha.
            </p>
            <div className="input-group">
              <label htmlFor="email-recupera">E-mail</label>
              <input
                id="email-recupera"
                className="input"
                type="email"
                placeholder="seu@email.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
              />
            </div>
            <button
              className="btn btn-primary w-full"
              type="submit"
              disabled={carregando}
              style={{ justifyContent: 'center', marginTop: 8 }}
            >
              {carregando ? 'Enviando...' : 'Enviar link de recuperação'}
            </button>
            <div className="login-divider">
              <button type="button" onClick={() => { setModo('login'); setErro(''); setSucesso('') }}>
                ← Voltar para o login
              </button>
            </div>
          </form>
        )}

        <div className="login-footer">
          AgendaPro © {new Date().getFullYear()} — Todos os direitos reservados
        </div>
      </div>
    </div>
  )
}
