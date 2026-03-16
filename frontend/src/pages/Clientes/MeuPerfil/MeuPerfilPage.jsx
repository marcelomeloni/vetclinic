import { useState, useEffect } from 'react'
import { 
  User, Mail, Phone, MapPin, CreditCard, 
  Lock, CheckCircle2, AlertTriangle, Loader2 
} from 'lucide-react'
import { getPerfil, atualizarPerfil } from '../../../services/clientService'
import { useAuth } from '../../../context/AuthContext'
import styles from './MeuPerfilPage.module.css'

function MeuPerfilPage() {
  const { user } = useAuth()
  const [perfil, setPerfil] = useState(null)
  const [form, setForm] = useState({})
  
  const [loading, setLoading] = useState(true)
  const [salvando, setSalvando] = useState(false)
  const [salvou, setSalvou] = useState(false)
  const [erro, setErro] = useState('')

  useEffect(() => {
    getPerfil()
      .then(data => { 
        setPerfil(data)
        setForm(data) 
      })
      .catch(err => setErro(err?.error || 'Não foi possível carregar os dados do perfil.'))
      .finally(() => setLoading(false))
  }, [])

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm(prev => ({ ...prev, [name]: value }))
    setSalvou(false) // Remove a mensagem de sucesso se o usuário voltar a digitar
  }

  const handleSalvar = async (e) => {
    e.preventDefault()
    
    if (!form.nom_cli?.trim()) {
      return alert('O nome completo é obrigatório.')
    }

    setSalvando(true)
    setErro('')
    
    try {
      await atualizarPerfil({
        nom_cli:   form.nom_cli,
        end_cli:   form.end_cli,
        tel_cli:   form.tel_cli,
        email_cli: form.email_cli,
      })
      
      // Atualiza o estado local do perfil para refletir no Header/Avatar
      setPerfil(prev => ({ ...prev, ...form }))
      
      setSalvou(true)
      setTimeout(() => setSalvou(false), 3000)
    } catch (err) {
      alert(err?.error || 'Erro ao salvar as alterações do perfil.')
    } finally {
      setSalvando(false)
    }
  }

  if (loading) {
    return (
      <div className={styles.estadoCentral}>
        <div className={styles.spinner}></div>
        <p>Carregando seu perfil...</p>
      </div>
    )
  }

  if (erro) {
    return (
      <div className={styles.estadoCentral}>
        <AlertTriangle size={48} className={styles.erroIcon} />
        <p className={styles.erroTexto}>{erro}</p>
      </div>
    )
  }

  return (
    <div className={styles.container}>
      <header className={styles.pageHeader}>
        <div>
          <h1 className={styles.tituloPagina}>Meu Perfil</h1>
          <p className={styles.subtituloPagina}>Gerencie suas informações pessoais e de contato</p>
        </div>
      </header>

      <div className={styles.content}>
        {/* ── Card de Resumo do Perfil ── */}
        <aside className={styles.profileCard}>
          <div className={styles.avatarWrapper}>
            <div className={styles.avatar}>
              {perfil?.nom_cli?.charAt(0).toUpperCase() || 'U'}
            </div>
          </div>
          <div className={styles.profileInfo}>
            <h2 className={styles.profileName}>{perfil?.nom_cli}</h2>
            <span className={styles.profileUsername}>@{user?.username}</span>
            <span className={styles.profileRole}>Cliente VetClinic</span>
          </div>
        </aside>

        {/* ── Formulário de Edição ── */}
        <form onSubmit={handleSalvar} className={styles.formCard}>
          <fieldset className={styles.secao}>
            <legend className={styles.secaoLabel}>Informações Pessoais</legend>
            <div className={styles.grid2}>
              <div className={`${styles.campo} ${styles.full}`}>
                <label htmlFor="nom_cli"><User size={14} /> Nome completo <span className={styles.req}>*</span></label>
                <input 
                  id="nom_cli"
                  name="nom_cli" 
                  value={form.nom_cli || ''} 
                  onChange={handleChange} 
                  placeholder="Seu nome completo" 
                />
              </div>
              
              <div className={styles.campo}>
                <label htmlFor="dep_cli" className={styles.labelDisabled}>
                  <CreditCard size={14} /> CPF <Lock size={12} className={styles.lockIcon} />
                </label>
                <input 
                  id="dep_cli"
                  name="dep_cli" 
                  value={form.dep_cli || ''} 
                  onChange={handleChange} 
                  placeholder="000.000.000-00" 
                  disabled 
                  title="O CPF não pode ser alterado após o cadastro"
                />
              </div>

              <div className={styles.campo}>
                <label htmlFor="tel_cli"><Phone size={14} /> Telefone</label>
                <input 
                  id="tel_cli"
                  name="tel_cli" 
                  value={form.tel_cli || ''} 
                  onChange={handleChange} 
                  placeholder="(00) 00000-0000" 
                />
              </div>
            </div>
          </fieldset>

          <fieldset className={styles.secao}>
            <legend className={styles.secaoLabel}>Contato e Endereço</legend>
            <div className={styles.grid1}>
              <div className={styles.campo}>
                <label htmlFor="email_cli"><Mail size={14} /> E-mail</label>
                <input 
                  id="email_cli"
                  name="email_cli" 
                  type="email"
                  value={form.email_cli || ''} 
                  onChange={handleChange} 
                  placeholder="seu.email@exemplo.com" 
                />
              </div>
              
              <div className={styles.campo}>
                <label htmlFor="end_cli"><MapPin size={14} /> Endereço completo</label>
                <input 
                  id="end_cli"
                  name="end_cli" 
                  value={form.end_cli || ''} 
                  onChange={handleChange} 
                  placeholder="Rua, número, bairro, cidade - UF" 
                />
              </div>
            </div>
          </fieldset>

          <footer className={styles.acoes}>
            {salvou && (
              <span className={styles.feedbackSalvo}>
                <CheckCircle2 size={16} />
                Perfil atualizado com sucesso!
              </span>
            )}
            
            <button 
              type="submit" 
              className={`${styles.btnSalvar} ${salvou ? styles.btnSalvo : ''}`}
              disabled={salvando}
            >
              {salvando ? (
                <><Loader2 size={16} className={styles.spinnerIcon} /> Salvando...</>
              ) : salvou ? (
                <><CheckCircle2 size={16} /> Salvo</>
              ) : (
                'Salvar alterações'
              )}
            </button>
          </footer>
        </form>
      </div>
    </div>
  )
}

export default MeuPerfilPage