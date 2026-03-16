import { useState, useEffect } from 'react'
import { User, Edit2, X, Eye, EyeOff } from 'lucide-react'
import styles from './ClienteForm.module.css'

const initialState = {
  nom_cli: '', tel_cli: '', email_cli: '', dep_cli: '', end_cli: '',
  username: '', senha: '',
}

function ClienteForm({ clienteInicial, onSalvar, onCancelar }) {
  const [form, setForm] = useState(initialState)
  const [mostrarSenha, setMostrarSenha] = useState(false)
  
  const editando = !!clienteInicial?.id

  useEffect(() => {
    setForm(clienteInicial ? {
      nom_cli:   clienteInicial.nom_cli   || '',
      tel_cli:   clienteInicial.tel_cli   || '',
      email_cli: clienteInicial.email_cli || '',
      dep_cli:   clienteInicial.dep_cli   || '',
      end_cli:   clienteInicial.end_cli   || '',
      username:  clienteInicial.users?.username || '',
      senha:     '',
    } : initialState)
  }, [clienteInicial])

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    
    if (!form.nom_cli.trim()) return alert('Nome é obrigatório.')
    if (!editando && !form.username.trim()) return alert('Username é obrigatório.')
    if (!editando && !form.senha.trim()) return alert('Senha é obrigatória.')
    
    onSalvar(form)
  }

  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <header className={styles.header}>
          <div className={styles.headerTitleGroup}>
            <div className={styles.headerIcon}>
              {editando ? <Edit2 size={24} /> : <User size={24} />}
            </div>
            <div>
              <h2 className={styles.titulo}>
                {editando ? 'Editar Cliente' : 'Novo Cliente'}
              </h2>
              <p className={styles.subtitulo}>
                {editando ? 'Atualize os dados do cliente' : 'Preencha os dados para cadastrar'}
              </p>
            </div>
          </div>
          <button className={styles.btnFechar} onClick={onCancelar} type="button" aria-label="Fechar">
            <X size={20} />
          </button>
        </header>

        <form onSubmit={handleSubmit} className={styles.form}>
          <fieldset className={styles.secao}>
            <legend className={styles.secaoLabel}>Dados pessoais</legend>
            <div className={styles.grid2}>
              <div className={`${styles.campo} ${styles.full}`}>
                <label htmlFor="nom_cli">Nome completo <span className={styles.req}>*</span></label>
                <input 
                  id="nom_cli"
                  name="nom_cli" 
                  value={form.nom_cli} 
                  onChange={handleChange} 
                  placeholder="Ex: João da Silva" 
                  autoFocus 
                />
              </div>
              <div className={styles.campo}>
                <label htmlFor="dep_cli">CPF</label>
                <input 
                  id="dep_cli"
                  name="dep_cli" 
                  value={form.dep_cli} 
                  onChange={handleChange} 
                  placeholder="000.000.000-00" 
                />
              </div>
              <div className={styles.campo}>
                <label htmlFor="tel_cli">Telefone</label>
                <input 
                  id="tel_cli"
                  name="tel_cli" 
                  value={form.tel_cli} 
                  onChange={handleChange} 
                  placeholder="(00) 00000-0000" 
                />
              </div>
              <div className={`${styles.campo} ${styles.full}`}>
                <label htmlFor="email_cli">E-mail</label>
                <input 
                  id="email_cli"
                  name="email_cli" 
                  type="email" 
                  value={form.email_cli} 
                  onChange={handleChange} 
                  placeholder="email@exemplo.com" 
                />
              </div>
              <div className={`${styles.campo} ${styles.full}`}>
                <label htmlFor="end_cli">Endereço</label>
                <input 
                  id="end_cli"
                  name="end_cli" 
                  value={form.end_cli} 
                  onChange={handleChange} 
                  placeholder="Rua, número, bairro, cidade" 
                />
              </div>
            </div>
          </fieldset>

          {!editando && (
            <fieldset className={styles.secao}>
              <legend className={styles.secaoLabel}>Acesso ao sistema</legend>
              <div className={styles.grid2}>
                <div className={styles.campo}>
                  <label htmlFor="username">Username <span className={styles.req}>*</span></label>
                  <input 
                    id="username"
                    name="username" 
                    value={form.username} 
                    onChange={handleChange} 
                    placeholder="nome.sobrenome" 
                    autoComplete="off" 
                  />
                </div>
                <div className={styles.campo}>
                  <label htmlFor="senha">Senha <span className={styles.req}>*</span></label>
                  <div className={styles.senhaWrapper}>
                    <input
                      id="senha"
                      name="senha"
                      type={mostrarSenha ? 'text' : 'password'}
                      value={form.senha}
                      onChange={handleChange}
                      placeholder="Mínimo 6 caracteres"
                      autoComplete="new-password"
                    />
                    <button 
                      type="button" 
                      className={styles.btnOlho} 
                      onClick={() => setMostrarSenha(p => !p)}
                      aria-label={mostrarSenha ? "Ocultar senha" : "Mostrar senha"}
                    >
                      {mostrarSenha ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>
              </div>
            </fieldset>
          )}

          <footer className={styles.acoes}>
            <button type="button" className={styles.btnCancelar} onClick={onCancelar}>
              Cancelar
            </button>
            <button type="submit" className={styles.btnSalvar}>
              {editando ? 'Salvar alterações' : 'Cadastrar cliente'}
            </button>
          </footer>
        </form>
      </div>
    </div>
  )
}

export default ClienteForm