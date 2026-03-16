import { useState, useEffect } from 'react'
import { 
  Plus, Calendar, Clock, PawPrint, Stethoscope, 
  FileText, CheckCircle2, XCircle, AlertTriangle, X 
} from 'lucide-react'
import {
  getMeusPets,
  getMinhasConsultas,
  agendarConsulta,
  cancelarConsulta,
  getVeterinariosDisponiveis,
} from '../../../services/clientService'
import styles from './MeusAgendamentosPage.module.css'

const statusConfig = {
  agendada:  { label: 'Agendado',  theme: 'emerald', Icon: Clock },
  realizada: { label: 'Concluído', theme: 'slate',   Icon: CheckCircle2 },
  cancelada: { label: 'Cancelado', theme: 'rose',    Icon: XCircle }
}

const initialState = { animal_id: '', dat_con: '', hora: '', sintomas: '', veterinario_id: '' }

function MeusAgendamentosPage() {
  const [consultas, setConsultas] = useState([])
  const [pets, setPets] = useState([])
  const [vets, setVets] = useState([])
  const [loading, setLoading] = useState(true)
  const [formAberto, setFormAberto] = useState(false)
  const [form, setForm] = useState(initialState)
  const [loadingVets, setLoadingVets] = useState(false)
  const [confirmarCancelamento, setConfirmarCancelamento] = useState(null)

  const carregar = async () => {
    setLoading(true)
    try {
      const [consultasData, petsData] = await Promise.all([
        getMinhasConsultas(),
        getMeusPets(),
      ])
      setConsultas(Array.isArray(consultasData) ? consultasData : [])
      setPets(Array.isArray(petsData) ? petsData : [])
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    carregar()
  }, [])

  // Efeito para buscar veterinários disponíveis quando data/hora mudarem
  useEffect(() => {
    if (!form.dat_con || !form.hora) {
      setVets([])
      return
    }
    
    const datHora = `${form.dat_con}T${form.hora}:00`
    setLoadingVets(true)
    getVeterinariosDisponiveis(datHora)
      .then(data => setVets(Array.isArray(data) ? data : []))
      .catch(() => setVets([]))
      .finally(() => setLoadingVets(false))
  }, [form.dat_con, form.hora])

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSolicitar = async (e) => {
    e.preventDefault()
    
    if (!form.animal_id || !form.dat_con || !form.hora || !form.veterinario_id) {
      return alert('Por favor, preencha todos os campos obrigatórios (*).')
    }

    try {
      await agendarConsulta({
        animal_id: Number(form.animal_id),
        dat_con: `${form.dat_con}T${form.hora}:00`,
        sintomas: form.sintomas || null,
        veterinario_id: Number(form.veterinario_id),
      })
      setForm(initialState)
      setFormAberto(false)
      carregar()
    } catch (err) {
      alert(err?.error || 'Erro ao solicitar agendamento.')
    }
  }

  const handleCancelar = async (id) => {
    try {
      await cancelarConsulta(id)
      setConfirmarCancelamento(null)
      carregar()
    } catch (err) {
      alert(err?.error || 'Erro ao cancelar a consulta.')
    }
  }

  return (
    <div className={styles.container}>
      <header className={styles.topo}>
        <div>
          <h1 className={styles.tituloPagina}>Meus Agendamentos</h1>
          <p className={styles.subtituloPagina}>Acompanhe e solicite consultas para seus pets</p>
        </div>
        <button className={styles.btnNovo} onClick={() => setFormAberto(true)}>
          <Plus size={18} />
          Solicitar Agendamento
        </button>
      </header>

      {loading ? (
        <div className={styles.estadoCentral}>
          <div className={styles.spinner}></div>
          <p>Carregando sua agenda...</p>
        </div>
      ) : consultas.length === 0 ? (
        <div className={styles.estadoCentral}>
          <div className={styles.emptyIconWrapper}>
            <Calendar size={48} className={styles.emptyIcon} />
          </div>
          <h3>Nenhum agendamento encontrado</h3>
          <p>Você não possui histórico ou consultas futuras. Clique em "Solicitar Agendamento" para marcar um horário.</p>
        </div>
      ) : (
        <div className={styles.lista}>
          {consultas.map(c => {
            const animal = c.tratamento?.animal
            const vet = c.veterinario
            const dt = new Date(c.dat_con)
            const horaFormatada = dt.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
            
            const config = statusConfig[c.status] || { label: c.status, theme: 'slate', Icon: Clock }
            const StatusIcon = config.Icon

            return (
              <div key={c.id} className={styles.card}>
                <div className={styles.cardData}>
                  <span className={styles.cardMes}>
                    {dt.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '')}
                  </span>
                  <span className={styles.cardDia}>
                    {String(dt.getDate()).padStart(2, '0')}
                  </span>
                </div>

                <div className={styles.cardConteudo}>
                  <div className={styles.cardInfoPrincipal}>
                    <strong className={styles.cardAnimal}>{animal?.nome_animal || 'Animal não identificado'}</strong>
                    <div className={styles.cardDetalhesRow}>
                      <span className={styles.detalheItem}>
                        <Clock size={14} /> {horaFormatada}
                      </span>
                      <span className={styles.detalheItem}>
                        <Stethoscope size={14} /> {vet?.nom_vet || 'Aguardando confirmação'}
                      </span>
                    </div>
                    {c.sintomas && (
                      <p className={styles.obs}>
                        <FileText size={14} /> "{c.sintomas}"
                      </p>
                    )}
                  </div>

                  <div className={styles.cardAcoes}>
                    <span className={`${styles.badge} ${styles[`badge_${config.theme}`]}`}>
                      <StatusIcon size={14} />
                      {config.label}
                    </span>
                    
                    {c.status === 'agendada' && (
                      <button 
                        className={styles.btnCancelarConsulta} 
                        onClick={() => setConfirmarCancelamento(c.id)}
                      >
                        Cancelar
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* ── Modal de Formulário ── */}
      {formAberto && (
        <div className={styles.overlay}>
          <div className={styles.modal}>
            <header className={styles.modalHeader}>
              <div className={styles.modalTitleGroup}>
                <div className={styles.modalIcon}>
                  <Calendar size={24} />
                </div>
                <div>
                  <h2 className={styles.modalTitulo}>Solicitar Agendamento</h2>
                  <p className={styles.modalSubtitulo}>Escolha o melhor horário para o seu pet</p>
                </div>
              </div>
              <button type="button" className={styles.btnClose} onClick={() => setFormAberto(false)}>
                <X size={20} />
              </button>
            </header>

            <form onSubmit={handleSolicitar} className={styles.form}>
              <div className={styles.campo}>
                <label htmlFor="animal_id"><PawPrint size={14} /> Animal <span className={styles.req}>*</span></label>
                <select id="animal_id" name="animal_id" value={form.animal_id} onChange={handleChange}>
                  <option value="">Selecione o pet...</option>
                  {pets.map(a => (
                    <option key={a.id} value={a.id}>{a.nome_animal} — {a.especie?.nom_esp}</option>
                  ))}
                </select>
                {pets.length === 0 && (
                  <span className={styles.aviso}>Nenhum animal cadastrado no seu perfil.</span>
                )}
              </div>

              <div className={styles.linha}>
                <div className={styles.campo}>
                  <label htmlFor="dat_con"><Calendar size={14} /> Data <span className={styles.req}>*</span></label>
                  <input
                    id="dat_con"
                    type="date"
                    name="dat_con"
                    value={form.dat_con}
                    onChange={handleChange}
                    min={new Date().toISOString().split('T')[0]}
                  />
                </div>
                <div className={styles.campo}>
                  <label htmlFor="hora"><Clock size={14} /> Horário <span className={styles.req}>*</span></label>
                  <input 
                    id="hora" 
                    type="time" 
                    name="hora" 
                    value={form.hora} 
                    onChange={handleChange} 
                  />
                </div>
              </div>

              <div className={styles.campo}>
                <label htmlFor="veterinario_id"><Stethoscope size={14} /> Veterinário <span className={styles.req}>*</span></label>
                <select 
                  id="veterinario_id" 
                  name="veterinario_id" 
                  value={form.veterinario_id} 
                  onChange={handleChange} 
                  disabled={loadingVets || !form.dat_con || !form.hora}
                >
                  <option value="">
                    {loadingVets ? 'Buscando disponibilidade...' 
                      : (!form.dat_con || !form.hora) ? 'Informe data e hora primeiro' 
                      : 'Selecione o profissional...'}
                  </option>
                  {vets.map(v => (
                    <option key={v.id} value={v.id}>Dr(a). {v.nom_vet} {v.crmv ? `(${v.crmv})` : ''}</option>
                  ))}
                </select>
              </div>

              <div className={styles.campo}>
                <label htmlFor="sintomas"><FileText size={14} /> Sintomas / Observações</label>
                <textarea
                  id="sintomas"
                  name="sintomas"
                  value={form.sintomas}
                  onChange={handleChange}
                  placeholder="Descreva brevemente o motivo da consulta ou os sintomas que o pet apresenta..."
                  rows={3}
                />
              </div>

              <footer className={styles.modalAcoes}>
                <button type="button" className={styles.btnCancelarModal} onClick={() => setFormAberto(false)}>
                  Cancelar
                </button>
                <button type="submit" className={styles.btnSalvar}>
                  Confirmar Agendamento
                </button>
              </footer>
            </form>
          </div>
        </div>
      )}

      {/* ── Modal de Confirmação de Cancelamento ── */}
      {confirmarCancelamento && (
        <div className={styles.overlay}>
          <div className={styles.confirmBox}>
            <header className={styles.confirmHeader}>
              <div className={styles.warningIconWrapper}>
                <AlertTriangle size={24} className={styles.warningIcon} />
              </div>
              <button className={styles.btnClose} onClick={() => setConfirmarCancelamento(null)}>
                <X size={20} />
              </button>
            </header>
            <h3 className={styles.confirmTitle}>Cancelar Consulta</h3>
            <p className={styles.confirmText}>
              Tem certeza que deseja cancelar este agendamento? Esta ação não pode ser desfeita.
            </p>
            <footer className={styles.confirmAcoes}>
              <button className={styles.btnCancelarModal} onClick={() => setConfirmarCancelamento(null)}>
                Voltar
              </button>
              <button className={styles.btnConfirmarDanger} onClick={() => handleCancelar(confirmarCancelamento)}>
                Sim, cancelar
              </button>
            </footer>
          </div>
        </div>
      )}
    </div>
  )
}

export default MeusAgendamentosPage