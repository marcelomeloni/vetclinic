import { useState, useEffect } from 'react'
import { X, PawPrint, Tag, User, Hash, Activity } from 'lucide-react'
import { getEspecies, getClientes } from '../../../services/secretarioService'
import styles from './AnimalForm.module.css'

const initialState = { 
  nome_animal: '', 
  especie_id: '', 
  cliente_id: '', 
  sexo_animal: '', 
  idade_animal: '' 
}

function AnimalForm({ animalInicial, onSalvar, onCancelar }) {
  const [form, setForm] = useState(initialState)
  const [especies, setEspecies] = useState([])
  const [clientes, setClientes] = useState([])
  const [loadingData, setLoadingData] = useState(true)

  const editando = !!animalInicial?.id

  useEffect(() => {
    Promise.all([getEspecies(), getClientes()])
      .then(([listaEspecies, listaClientes]) => {
        setEspecies(Array.isArray(listaEspecies) ? listaEspecies : [])
        setClientes(Array.isArray(listaClientes) ? listaClientes : [])
      })
      .catch(console.error)
      .finally(() => setLoadingData(false))
  }, [])

  useEffect(() => {
    setForm(animalInicial ? {
      nome_animal:  animalInicial.nome_animal || '',
      especie_id:   String(animalInicial.especie?.id || ''),
      cliente_id:   String(animalInicial.cliente_id || ''),
      sexo_animal:  animalInicial.sexo_animal || '',
      idade_animal: animalInicial.idade_animal || '',
    } : initialState)
  }, [animalInicial])

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    
    if (!form.nome_animal.trim()) return alert('O nome do animal é obrigatório.')
    if (!form.especie_id) return alert('Selecione uma espécie.')
    if (!form.cliente_id) return alert('Selecione um tutor.')
    
    onSalvar({
      nome_animal:  form.nome_animal,
      especie_id:   Number(form.especie_id),
      cliente_id:   Number(form.cliente_id),
      sexo_animal:  form.sexo_animal || null,
      idade_animal: Number(form.idade_animal) || null,
    })
  }

  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <header className={styles.header}>
          <div className={styles.headerTitleGroup}>
            <div className={styles.headerIcon}>
              <PawPrint size={24} />
            </div>
            <div>
              <h2 className={styles.titulo}>
                {editando ? 'Editar Animal' : 'Novo Animal'}
              </h2>
              <p className={styles.subtitulo}>
                {editando ? 'Atualize as informações do pet' : 'Cadastre um novo pet no sistema'}
              </p>
            </div>
          </div>
          <button className={styles.btnFechar} onClick={onCancelar} type="button" aria-label="Fechar">
            <X size={20} />
          </button>
        </header>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.campo}>
            <label htmlFor="nome_animal">Nome do animal <span className={styles.req}>*</span></label>
            <input 
              id="nome_animal"
              name="nome_animal" 
              value={form.nome_animal} 
              onChange={handleChange} 
              placeholder="Ex: Rex, Mia..."
              autoFocus
            />
          </div>

          <div className={styles.campo}>
            <label htmlFor="especie_id"><Tag size={14} /> Espécie <span className={styles.req}>*</span></label>
            <select 
              id="especie_id"
              name="especie_id" 
              value={form.especie_id} 
              onChange={handleChange}
              disabled={loadingData}
            >
              <option value="">{loadingData ? 'Carregando...' : 'Selecione a espécie'}</option>
              {especies.map(e => <option key={e.id} value={e.id}>{e.nom_esp}</option>)}
            </select>
          </div>

          <div className={styles.campo}>
            <label htmlFor="cliente_id"><User size={14} /> Tutor responsável <span className={styles.req}>*</span></label>
            <select 
              id="cliente_id"
              name="cliente_id" 
              value={form.cliente_id} 
              onChange={handleChange}
              disabled={loadingData}
            >
              <option value="">{loadingData ? 'Carregando...' : 'Selecione o tutor'}</option>
              {clientes.map(c => <option key={c.id} value={c.id}>{c.nom_cli}</option>)}
            </select>
          </div>

          <div className={styles.linha}>
            <div className={styles.campo}>
              <label htmlFor="sexo_animal"><Activity size={14} /> Sexo</label>
              <select id="sexo_animal" name="sexo_animal" value={form.sexo_animal} onChange={handleChange}>
                <option value="">Não informado</option>
                <option value="M">Macho</option>
                <option value="F">Fêmea</option>
              </select>
            </div>

            <div className={styles.campo}>
              <label htmlFor="idade_animal"><Hash size={14} /> Idade (anos)</label>
              <input 
                id="idade_animal"
                name="idade_animal" 
                type="number" 
                min="0" 
                value={form.idade_animal} 
                onChange={handleChange} 
                placeholder="Ex: 3"
              />
            </div>
          </div>

          <footer className={styles.acoes}>
            <button type="button" className={styles.btnCancelar} onClick={onCancelar}>
              Cancelar
            </button>
            <button type="submit" className={styles.btnSalvar} disabled={loadingData}>
              {editando ? 'Salvar alterações' : 'Cadastrar animal'}
            </button>
          </footer>
        </form>
      </div>
    </div>
  )
}

export default AnimalForm