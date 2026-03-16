import { useState, useEffect } from 'react'
import { 
  Search, Plus, PawPrint, Tag, User, Activity, Edit2, 
  Trash2, AlertTriangle, X 
} from 'lucide-react'
import { getAnimais, cadastrarAnimal, atualizarAnimal, inativarAnimal } from '../../services/secretarioService'
import AnimalForm from './components/AnimalForm'
import styles from './AnimaisPage.module.css'

function AnimaisPage() {
  const [animais, setAnimais] = useState([])
  const [loading, setLoading] = useState(true)
  const [busca, setBusca] = useState('')
  const [erro, setErro] = useState('')
  const [formAberto, setFormAberto] = useState(false)
  const [animalEditando, setAnimalEditando] = useState(null)
  const [confirmarExclusao, setConfirmarExclusao] = useState(null)

  const carregar = async (nome = '') => {
    setLoading(true)
    setErro('')
    try {
      const data = await getAnimais(nome ? { nome } : {})
      setAnimais(Array.isArray(data) ? data : [])
    } catch (err) {
      setErro(err?.error || 'Erro ao carregar a lista de animais.')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    carregar()
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => carregar(busca), 400)
    return () => clearTimeout(timer)
  }, [busca])

  const handleSalvar = async (dados) => {
    try {
      if (animalEditando?.id) {
        await atualizarAnimal(animalEditando.id, dados)
      } else {
        await cadastrarAnimal(dados)
      }
      setFormAberto(false)
      setAnimalEditando(null)
      carregar()
    } catch (err) {
      alert(err?.error || 'Erro ao salvar os dados do animal.')
    }
  }

  const handleExcluir = async (id) => {
    try {
      await inativarAnimal(id)
      setConfirmarExclusao(null)
      carregar()
    } catch (err) {
      alert(err?.error || 'Erro ao excluir o registro do animal.')
    }
  }

  return (
    <div className={styles.container}>
      <header className={styles.topo}>
        <div className={styles.buscaWrapper}>
          <Search className={styles.buscaIcon} size={18} />
          <input 
            className={styles.buscaInput} 
            placeholder="Buscar por nome, tutor ou espécie..." 
            value={busca} 
            onChange={e => setBusca(e.target.value)} 
          />
        </div>
        <button className={styles.btnNovo} onClick={() => setFormAberto(true)}>
          <Plus size={18} />
          Novo Animal
        </button>
      </header>

      {loading ? (
        <div className={styles.estadoCentral}>
          <div className={styles.spinner}></div>
          <p>Carregando prontuários...</p>
        </div>
      ) : erro ? (
        <div className={styles.estadoCentral}>
          <AlertTriangle size={48} className={styles.erroIcon} />
          <p className={styles.erroTexto}>{erro}</p>
        </div>
      ) : animais.length === 0 ? (
        <div className={styles.estadoCentral}>
          <div className={styles.emptyIconWrapper}>
            <PawPrint size={48} className={styles.emptyIcon} />
          </div>
          <h3>Nenhum animal encontrado</h3>
          <p>{busca ? 'Tente buscar com outros termos.' : 'Ainda não há animais registrados no sistema.'}</p>
        </div>
      ) : (
        <div className={styles.tabelaContainer}>
          <div className={styles.tabelaHeader}>
            <div className={styles.th}><PawPrint size={14} /> Animal</div>
            <div className={styles.th}><Tag size={14} /> Espécie</div>
            <div className={styles.th}><User size={14} /> Tutor</div>
            <div className={styles.th}><Activity size={14} /> Dados Físicos</div>
            <div className={styles.thAcoes}>Ações</div>
          </div>
          
          <div className={styles.tabelaBody}>
            {animais.map(animal => (
              <div key={animal.id} className={styles.tabelaLinha}>
                <div className={styles.infoPrincipal}>
                  <div className={styles.avatar}>
                    <PawPrint size={18} />
                  </div>
                  <span className={styles.nome}>{animal.nome_animal}</span>
                </div>
                
                <div className={styles.tdDestaque}>
                  <span className={styles.badgeTheme}>
                    {animal.especie?.nom_esp || '—'}
                  </span>
                </div>
                
                <div className={styles.tdSub}>{animal.cliente?.nom_cli || '—'}</div>
                
                <div className={styles.dadosFisicos}>
                  {animal.sexo_animal === 'M' ? 'Macho' : animal.sexo_animal === 'F' ? 'Fêmea' : '—'}
                  {animal.idade_animal ? ` • ${animal.idade_animal} anos` : ''}
                </div>
                
                <div className={styles.acoes}>
                  <button 
                    className={styles.btnAcao} 
                    onClick={() => { setAnimalEditando(animal); setFormAberto(true) }}
                    title="Editar Animal"
                  >
                    <Edit2 size={16} />
                  </button>
                  <button 
                    className={`${styles.btnAcao} ${styles.btnDanger}`} 
                    onClick={() => setConfirmarExclusao(animal.id)}
                    title="Excluir Animal"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {formAberto && (
        <AnimalForm 
          animalInicial={animalEditando} 
          onSalvar={handleSalvar} 
          onCancelar={() => { setFormAberto(false); setAnimalEditando(null) }} 
        />
      )}

      {confirmarExclusao && (
        <div className={styles.overlay}>
          <div className={styles.confirmBox}>
            <header className={styles.confirmHeader}>
              <div className={styles.warningIconWrapper}>
                <AlertTriangle size={24} className={styles.warningIcon} />
              </div>
              <button className={styles.btnClose} onClick={() => setConfirmarExclusao(null)}>
                <X size={20} />
              </button>
            </header>
            <h3 className={styles.confirmTitle}>Excluir Animal</h3>
            <p className={styles.confirmText}>
              Tem certeza que deseja inativar o registro deste animal? Agendamentos e prontuários vinculados podem ser afetados.
            </p>
            <footer className={styles.confirmAcoes}>
              <button className={styles.btnCancelarConfirm} onClick={() => setConfirmarExclusao(null)}>
                Cancelar
              </button>
              <button className={styles.btnConfirmar} onClick={() => handleExcluir(confirmarExclusao)}>
                Sim, excluir
              </button>
            </footer>
          </div>
        </div>
      )}
    </div>
  )
}

export default AnimaisPage