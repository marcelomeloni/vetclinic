import { useState, useEffect } from 'react'
import { Stethoscope, Edit2, X, Eye, EyeOff } from 'lucide-react'
import styles from './VeterinarioForm.module.css'

const initialState = { nom_vet: '', crmv: '', tel_vet: '', end_vet: '', username: '', senha: '' }

function VeterinarioForm({ veterinarioInicial, onSalvar, onCancelar }) {
  const [form, setForm] = useState(initialState)
  const [mostrarSenha, setMostrarSenha] = useState(false)
  
  const editando = !!veterinarioInicial?.id

  useEffect(() => {
    if (veterinarioInicial) {
      setForm({
        nom_vet:  veterinarioInicial.nom_vet  || '',
        crmv:     veterinarioInicial.crmv     || '',
        tel_vet:  veterinarioInicial.tel_vet  || '',
        end_vet:  veterinarioInicial.end_vet  || '',
        username: veterinarioInicial.users?.username || '',
        senha:    '',
      })
    } else {
      setForm(initialState)
    }
  }, [veterinarioInicial])

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    
    if (!form.nom_vet.trim()) return alert('O Nome é obrigatório.')
    if (!form.crmv.trim()) return alert('O CRMV é obrigatório.')
    if (!editando && !form.username.trim()) return alert('O Username é obrigatório.')
    if (!editando && !form.senha.trim()) return alert('A Senha é obrigatória.')
    
    onSalvar(form)
  }

  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <header className={styles.header}>
          <div className={styles.headerTitleGroup}>
            <div className={styles.headerIcon}>
              {editando ? <Edit2 size={24} /> : <Stethoscope size={24} />}
            </div>
            <div>
              <h2 className={styles.titulo}>
                {editando ? 'Editar Veterinário' : 'Novo Veterinário'}
              </h2>
              <p className={styles.subtitulo}>
                {editando ? 'Atualize os dados do profissional' : 'Cadastre um novo veterinário na clínica'}
              </p>
            </div>
          </div>
          <button className={styles.btnFechar} onClick={onCancelar} type="button" aria-label="Fechar">
            <X size={20} />
          </button>
        </header>

        <form onSubmit={handleSubmit} className={styles.form}>
          <fieldset className={styles.secao}>
            <legend className={styles.secaoLabel}>Dados profissionais</legend>
            <div className={styles.grid2}>
              <div className={`${styles.campo} ${styles.full}`}>
                <label htmlFor="nom_vet">Nome completo <span className={styles.req}>*</span></label>
                <input 
                  id="nom_vet"
                  name="nom_vet" 
                  value={form.nom_vet} 
                  onChange={handleChange} 
                  placeholder="Ex: Dr. Roberto Alves" 
                  autoFocus 
                />
              </div>

              <div className={styles.campo}>
                <label htmlFor="crmv">CRMV <span className={styles.req}>*</span></label>
                <input 
                  id="crmv"
                  name="crmv" 
                  value={form.crmv} 
                  onChange={handleChange} 
                  placeholder="CRMV-SP 12345" 
                  disabled={editando} 
                  title={editando ? "O CRMV não pode ser alterado após o cadastro" : ""}
                />
              </div>

              <div className={styles.campo}>
                <label htmlFor="tel_vet">Telefone</label>
                <input 
                  id="tel_vet"
                  name="tel_vet" 
                  value={form.tel_vet} 
                  onChange={handleChange} 
                  placeholder="(00) 00000-0000" 
                />
              </div>

              <div className={`${styles.campo} ${styles.full}`}>
                <label htmlFor="end_vet">Endereço</label>
                <input 
                  id="end_vet"
                  name="end_vet" 
                  value={form.end_vet} 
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
                  <label htmlFor="username">Username (Login) <span className={styles.req}>*</span></label>
                  <input 
                    id="username"
                    name="username" 
                    value={form.username} 
                    onChange={handleChange} 
                    placeholder="dr.roberto" 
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
              {editando ? 'Salvar alterações' : 'Cadastrar profissional'}
            </button>
          </footer>
        </form>
      </div>
    </div>
  )
}

export default VeterinarioForm