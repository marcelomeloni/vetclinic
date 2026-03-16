import { useState, useEffect } from 'react'
import { Calendar, Clock, User, PawPrint, MessageSquare, X } from 'lucide-react'
import { getAnimais, getVeterinarios } from '../../../services/secretarioService'
import styles from './AgendamentoForm.module.css'

const initialFormState = { 
  animal_id: '', 
  dat_con: '', 
  hora: '', 
  veterinario_id: '', 
  sintomas: '' 
}

function AgendamentoForm({ agendamentoInicial, onSalvar, onCancelar }) {
  const [form, setForm] = useState(initialFormState)
  const [animais, setAnimais] = useState([])
  const [vets, setVets] = useState([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    async function loadData() {
      try {
        const [listaAnimais, listaVets] = await Promise.all([getAnimais(), getVeterinarios()])
        setAnimais(listaAnimais)
        setVets(listaVets)
      } finally {
        setIsLoading(false)
      }
    }
    loadData()
  }, [])

  useEffect(() => {
    if (agendamentoInicial) {
      const dt = new Date(agendamentoInicial.dat_con)
      setForm({
        animal_id: agendamentoInicial.tratamento?.animal?.id || '',
        dat_con: dt.toISOString().split('T')[0],
        hora: dt.toTimeString().slice(0, 5),
        veterinario_id: agendamentoInicial.veterinario?.id || '',
        sintomas: agendamentoInicial.sintomas || '',
      })
    } else {
      setForm(initialFormState)
    }
  }, [agendamentoInicial])

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    
    // Validação simples mas necessária
    if (!form.animal_id || !form.dat_con || !form.hora || !form.veterinario_id) {
      return alert('Por favor, preencha todos os campos obrigatórios (*)')
    }

    onSalvar({
      animal_id: Number(form.animal_id),
      dat_con: `${form.dat_con}T${form.hora}:00`,
      veterinario_id: Number(form.veterinario_id),
      sintomas: form.sintomas || null,
    })
  }

  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <header className={styles.header}>
          <h2 className={styles.titulo}>
            {agendamentoInicial?.id ? 'Editar Agendamento' : 'Novo Agendamento'}
          </h2>
          <button className={styles.closeBtn} onClick={onCancelar}>
            <X size={20} />
          </button>
        </header>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.campo}>
            <label><PawPrint size={14} /> Animal *</label>
            <select name="animal_id" value={form.animal_id} onChange={handleChange} disabled={isLoading}>
              <option value="">{isLoading ? 'Carregando...' : 'Selecione o animal'}</option>
              {animais.map(a => (
                <option key={a.id} value={a.id}>
                  {a.nome_animal} ({a.cliente?.nom_cli})
                </option>
              ))}
            </select>
          </div>

          <div className={styles.row}>
            <div className={styles.campo}>
              <label><Calendar size={14} /> Data *</label>
              <input 
                type="date" 
                name="dat_con" 
                value={form.dat_con} 
                onChange={handleChange} 
                min={new Date().toISOString().split('T')[0]} 
              />
            </div>
            <div className={styles.campo}>
              <label><Clock size={14} /> Horário *</label>
              <input type="time" name="hora" value={form.hora} onChange={handleChange} />
            </div>
          </div>

          <div className={styles.campo}>
            <label><User size={14} /> Veterinário *</label>
            <select name="veterinario_id" value={form.veterinario_id} onChange={handleChange} disabled={isLoading}>
              <option value="">{isLoading ? 'Carregando...' : 'Selecione o profissional'}</option>
              {vets.map(v => (
                <option key={v.id} value={v.id}>
                  {v.nom_vet} {v.crmv ? `— CRMV: ${v.crmv}` : ''}
                </option>
              ))}
            </select>
          </div>

          <div className={styles.campo}>
            <label><MessageSquare size={14} /> Sintomas / Observações</label>
            <textarea 
              name="sintomas" 
              value={form.sintomas} 
              onChange={handleChange} 
              rows={3} 
              placeholder="Descreva brevemente o motivo da consulta..."
            />
          </div>

          <div className={styles.acoes}>
            <button type="button" className={styles.btnCancelar} onClick={onCancelar}>
              Cancelar
            </button>
            <button type="submit" className={styles.btnSalvar}>
              {agendamentoInicial?.id ? 'Atualizar' : 'Agendar Consulta'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default AgendamentoForm