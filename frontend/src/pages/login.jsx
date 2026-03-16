import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { PawPrint, Eye, EyeOff, AlertCircle, Loader2 } from 'lucide-react'
import styles from './Login.module.css'

function Login() {
  const { login, loading, erro } = useAuth()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    if (!username.trim() || !password.trim() || loading) return
    
    await login(username.trim(), password)
  }

  const isFormValid = username.trim() && password.trim()

  return (
    <div className={styles.container}>
      <main className={styles.card}>
        <header className={styles.header}>
          <div className={styles.iconWrapper}>
            <PawPrint size={40} className={styles.logoIcon} />
          </div>
          <h1 className={styles.titulo}>VetClinic</h1>
          <p className={styles.subtitulo}>Sistema de Gestão Veterinária</p>
        </header>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.campo}>
            <label htmlFor="username" className={styles.label}>Usuário</label>
            <input
              id="username"
              className={styles.input}
              type="text"
              placeholder="Digite seu usuário"
              value={username}
              onChange={e => setUsername(e.target.value)}
              autoFocus
              disabled={loading}
              autoComplete="username"
            />
          </div>

          <div className={styles.campo}>
            <label htmlFor="password" className={styles.label}>Senha</label>
            <div className={styles.senhaWrapper}>
              <input
                id="password"
                className={`${styles.input} ${styles.inputSenha}`}
                type={showPass ? 'text' : 'password'}
                placeholder="Digite sua senha"
                value={password}
                onChange={e => setPassword(e.target.value)}
                disabled={loading}
                autoComplete="current-password"
              />
              <button
                type="button"
                className={styles.btnOlho}
                onClick={() => setShowPass(prev => !prev)}
                tabIndex={-1}
                aria-label={showPass ? 'Ocultar senha' : 'Mostrar senha'}
              >
                {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {erro && (
            <div className={styles.erro} role="alert">
              <AlertCircle size={16} />
              <span>{erro}</span>
            </div>
          )}

          <button
            type="submit"
            className={styles.btnEntrar}
            disabled={loading || !isFormValid}
          >
            {loading ? <Loader2 size={20} className={styles.spinner} /> : 'Entrar'}
          </button>
        </form>

        <footer className={styles.rodape}>
          © 2026 VetClinic — Todos os direitos reservados
        </footer>
      </main>
    </div>
  )
}

export default Login