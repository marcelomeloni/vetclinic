import { useState, useEffect } from 'react'
import { Plus, Edit2, Trash2, AlertCircle, X, PawPrint } from 'lucide-react'
import { getMeusPets, cadastrarPet, atualizarPet, inativarPet } from '../../../services/clientService'
import { getEspecies } from '../../../services/secretarioService'
import styles from './MeusAnimaisPage.module.css'

const initialState = { nome_animal: '', especie_id: '', idade_animal: '', sexo_animal: '' }

function MeusAnimaisPage() {
  const [pets, setPets] = useState([])
  const [especies, setEspecies] = useState([])
  const [loading, setLoading] = useState(true)
  const [formAberto, setFormAberto] = useState(false)
  const [animalEditando, setAnimalEditando] = useState(null)
  const [form, setForm] = useState(initialState)
  const [confirmarExclusao, setConfirmarExclusao] = useState(null)

  const carregar = async () => {
    setLoading(true)
    try {
      const [petsData, especiesData] = await Promise.all([getMeusPets(), getEspecies()])
      setPets(petsData)
      setEspecies(especiesData)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    carregar()
  }, [])

  const handleAbrir = (animal = null) => {
    setAnimalEditando(animal)
    setForm(animal ? {
      nome_animal: animal.nome_animal,
      especie_id: String(animal.especie?.id || ''),
      idade_animal: animal.idade_animal || '',
      sexo_animal: animal.sexo_animal || '',
    } : initialState)
    setFormAberto(true)
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm(prev => ({ ...prev, [name]: value }))
  }

  const handleSalvar = async (e) => {
    e.preventDefault()
    
    if (!form.nome_animal.trim() || !form.especie_id) {
      return alert('Nome e Espécie são campos obrigatórios.')
    }

    try {
      const payload = {
        nome_animal: form.nome_animal,
        especie_id: Number(form.especie_id),
        idade_animal: Number(form.idade_animal) || null,
        sexo_animal: form.sexo_animal || null,
      }

      if (animalEditando?.id) {
        await atualizarPet(animalEditando.id, payload)
      } else {
        await cadastrarPet(payload)
      }
      
      setFormAberto(false)
      setAnimalEditando(null)
      carregar()
    } catch (err) {
      alert(err?.error || 'Erro ao salvar as informações do animal.')
    }
  }

  const handleExcluir = async (id) => {
    try {
      await inativarPet(id)
      setConfirmarExclusao(null)
      carregar()
    } catch (err) {
      alert(err?.error || 'Erro ao inativar o registro do animal.')
    }
  }

  if (loading) {
    return (
      <div className={styles.loadingContainer}>
        <div className={styles.spinner}></div>
        <p>Carregando seus animais...</p>
      </div>
    )
  }

  return (
    <div className={styles.container}>
      <header className={styles.topo}>
        <button className={styles.btnNovo} onClick={() => handleAbrir()}>
          <Plus size={18} />
          Novo Animal
        </button>
      </header>

      {pets.length === 0 ? (
        <div className={styles.vazioState}>
          <PawPrint size={48} className={styles.vazioIcone} />
          <h3>Nenhum animal cadastrado</h3>
          <p>Você ainda não registrou nenhum pet. Clique em "Novo Animal" para começar.</p>
        </div>
      ) : (
        <div className={styles.lista}>
          {pets.map(animal => (
            <article key={animal.id} className={styles.card}>
              <div className={styles.cardAvatar}>
                <PawPrint size={24} />
              </div>
              <div className={styles.cardInfo}>
                <strong className={styles.cardNome}>{animal.nome_animal}</strong>
                <span className={styles.cardDetalhes}>
                  {animal.especie?.nom_esp || 'Espécie não informada'}
                  {(animal.sexo_animal || animal.idade_animal) && ' • '}
                  {animal.sexo_animal === 'M' ? 'Macho' : animal.sexo_animal === 'F' ? 'Fêmea' : ''}
                  {animal.sexo_animal && animal.idade_animal && ', '}
                  {animal.idade_animal ? `${animal.idade_animal} anos` : ''}
                </span>
              </div>
              <div className={styles.cardAcoes}>
                <button 
                  className={styles.btnAcao} 
                  title="Editar" 
                  onClick={() => handleAbrir(animal)}
                >
                  <Edit2 size={16} />
                </button>
                <button 
                  className={`${styles.btnAcao} ${styles.btnDanger}`} 
                  title="Excluir" 
                  onClick={() => setConfirmarExclusao(animal.id)}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {formAberto && (
        <div className={styles.overlay}>
          <div className={styles.modal}>
            <div className={styles.modalHeader}>
              <h2 className={styles.modalTitulo}>
                {animalEditando ? 'Editar Animal' : 'Novo Animal'}
              </h2>
              <button type="button" className={styles.btnClose} onClick={() => setFormAberto(false)}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSalvar} className={styles.form}>
              <div className={styles.campo}>
                <label htmlFor="nome_animal">Nome *</label>
                <input 
                  id="nome_animal"
                  name="nome_animal" 
                  value={form.nome_animal} 
                  onChange={handleChange} 
                  placeholder="Ex: Rex" 
                  autoFocus
                />
              </div>

              <div className={styles.campo}>
                <label htmlFor="especie_id">Espécie *</label>
                <select id="especie_id" name="especie_id" value={form.especie_id} onChange={handleChange}>
                  <option value="">Selecione a espécie...</option>
                  {especies.map(e => <option key={e.id} value={e.id}>{e.nom_esp}</option>)}
                </select>
              </div>

              <div className={styles.linha}>
                <div className={styles.campo}>
                  <label htmlFor="sexo_animal">Sexo</label>
                  <select id="sexo_animal" name="sexo_animal" value={form.sexo_animal} onChange={handleChange}>
                    <option value="">Não informado</option>
                    <option value="M">Macho</option>
                    <option value="F">Fêmea</option>
                  </select>
                </div>

                <div className={styles.campo}>
                  <label htmlFor="idade_animal">Idade (anos)</label>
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

              <footer className={styles.modalAcoes}>
                <button type="button" className={styles.btnCancelar} onClick={() => setFormAberto(false)}>
                  Cancelar
                </button>
                <button type="submit" className={styles.btnSalvar}>
                  Salvar Dados
                </button>
              </footer>
            </form>
          </div>
        </div>
      )}

      {confirmarExclusao && (
        <div className={styles.overlay}>
          <div className={styles.confirmBox}>
            <div className={styles.confirmHeader}>
              <div className={styles.warningIcon}>
                <AlertCircle size={24} />
              </div>
              <h3>Excluir Animal</h3>
            </div>
            <p>Tem certeza que deseja inativar o registro deste animal? Esta ação pode ser irreversível dependendo das regras de negócio.</p>
            <div className={styles.confirmAcoes}>
              <button className={styles.btnCancelar} onClick={() => setConfirmarExclusao(null)}>
                Cancelar
              </button>
              <button className={styles.btnConfirmar} onClick={() => handleExcluir(confirmarExclusao)}>
                Sim, Excluir
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default MeusAnimaisPage