import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { 
  ArrowLeft, Save, CheckCircle2, PawPrint, User, 
  Clock, Calendar, FileText,Stethoscope, Activity, TestTube, Plus, Trash2, AlertTriangle, Loader2 
} from 'lucide-react'
import { 
  getConsultaById, 
  realizarConsulta, 
  solicitarExame, 
  registrarResultado, 
  removerExame 
} from '../../services/veterinarioService'
import styles from './ConsultaDetalhe.module.css'

function ConsultaDetalhe() {
  const { id } = useParams()
  const navigate = useNavigate()
  
  const [consulta, setConsulta] = useState(null)
  const [historico, setHistorico] = useState([])
  const [loading, setLoading] = useState(true)
  const [salvando, setSalvando] = useState(false)
  const [erro, setErro] = useState('')
  const [salvou, setSalvou] = useState(false)

  // Campos do Prontuário
  const [sintomas, setSintomas] = useState('')
  const [observacoes, setObservacoes] = useState('')
  const [exames, setExames] = useState([])
  
  // Novo Exame Local
  const [novoExame, setNovoExame] = useState({ tipo: '', resultado: '' })

  const carregarConsulta = async () => {
    setLoading(true)
    try {
      const data = await getConsultaById(id)
      const c = data.consulta
      
      setConsulta(c)
      setHistorico(data.historico_anterior || [])
      setSintomas(c.sintomas || '')
      setObservacoes(c.receituario || '') // Usando 'receituario' da API como observacoes/tratamento
      setExames(c.exames || [])
    } catch (err) {
      setErro(err?.error || 'Não foi possível carregar os dados da consulta.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    carregarConsulta()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  const handleSalvarProgresso = async () => {
    setSalvando(true)
    try {
      await realizarConsulta(id, { 
        historico: sintomas, 
        receituario: observacoes 
      })
      setSalvou(true)
      setTimeout(() => setSalvou(false), 3000)
    } catch (err) {
      alert(err?.error || 'Erro ao salvar o progresso.')
    } finally {
      setSalvando(false)
    }
  }

  const handleConcluir = async () => {
    if (!window.confirm("Deseja realmente encerrar esta consulta? Não será possível alterá-la depois.")) return
    
    setSalvando(true)
    try {
      // Aqui idealmente sua API deveria ter um status: 'realizada' no payload
      await realizarConsulta(id, { 
        historico: sintomas, 
        receituario: observacoes,
        status: 'realizada' 
      })
      navigate('/veterinario/consultas')
    } catch (err) {
      alert(err?.error || 'Erro ao concluir a consulta.')
      setSalvando(false)
    }
  }

  const handleAdicionarExame = async () => {
    if (!novoExame.tipo.trim()) return alert('Informe o tipo do exame.')
    
    try {
      const result = await solicitarExame(id, novoExame.tipo)
      // Se houver resultado preenchido junto com a criação
      if (novoExame.resultado.trim() && result.exame?.id) {
        await registrarResultado(result.exame.id, novoExame.resultado)
      }
      
      setNovoExame({ tipo: '', resultado: '' })
      carregarConsulta() // Recarrega para pegar o ID real do banco e dados atualizados
    } catch (err) {
      alert(err?.error || 'Erro ao solicitar exame.')
    }
  }

  const handleAtualizarExameLocal = (exameId, campo, valor) => {
    setExames(prev => prev.map(e => e.id === exameId ? { ...e, [campo]: valor } : e))
  }

  const handleSalvarResultadoExame = async (exameId) => {
    const exame = exames.find(e => e.id === exameId)
    try {
      await registrarResultado(exameId, exame.resultado)
      alert("Resultado salvo com sucesso.")
    } catch (err) {
      alert(err?.error || 'Erro ao salvar resultado do exame.')
    }
  }

  const handleRemoverExame = async (exameId) => {
    if (!window.confirm("Remover este exame?")) return
    try {
      await removerExame(exameId)
      setExames(prev => prev.filter(e => e.id !== exameId))
    } catch (err) {
      alert(err?.error || 'Erro ao remover exame.')
    }
  }

  if (loading) {
    return (
      <div className={styles.estadoCentral}>
        <div className={styles.spinner}></div>
        <p>Carregando prontuário eletrônico...</p>
      </div>
    )
  }

  if (erro || !consulta) {
    return (
      <div className={styles.estadoCentral}>
        <AlertTriangle size={48} className={styles.erroIcon} />
        <p className={styles.erroTexto}>{erro || 'Consulta não encontrada.'}</p>
        <button className={styles.btnVoltarErro} onClick={() => navigate('/veterinario/consultas')}>
          <ArrowLeft size={16} /> Voltar para a agenda
        </button>
      </div>
    )
  }

  const isConcluida = consulta.status === 'realizada'
  const animal = consulta.tratamento?.animal
  const tutor = animal?.cliente
  const dt = new Date(consulta.dat_con)

  return (
    <div className={styles.container}>
      <header className={styles.pageHeader}>
        <button className={styles.btnVoltar} onClick={() => navigate('/veterinario/consultas')}>
          <ArrowLeft size={18} /> Voltar à Agenda
        </button>
        {isConcluida && (
          <div className={styles.badgeConcluida}>
            <CheckCircle2 size={16} /> Consulta Encerrada
          </div>
        )}
      </header>

      {/* ── DADOS DO PACIENTE (HEADER) ── */}
      <section className={styles.pacienteCard}>
        <div className={styles.pacienteHeader}>
          <div className={styles.avatarGiga}>
            <PawPrint size={32} />
          </div>
          <div className={styles.pacienteInfo}>
            <h1 className={styles.pacienteNome}>{animal?.nome_animal}</h1>
            <span className={styles.pacienteEspecie}>{animal?.especie?.nom_esp || 'Espécie não registrada'}</span>
          </div>
        </div>

        <div className={styles.dadosGrid}>
          <div className={styles.dadoBloco}>
            <span className={styles.dadoLabel}><User size={14} /> Tutor</span>
            <span className={styles.dadoValor}>{tutor?.nom_cli || '—'}</span>
          </div>
          <div className={styles.dadoBloco}>
            <span className={styles.dadoLabel}><Activity size={14} /> Sexo / Idade</span>
            <span className={styles.dadoValor}>
              {animal?.sexo_animal === 'M' ? 'Macho' : animal?.sexo_animal === 'F' ? 'Fêmea' : 'N/I'} 
              {animal?.idade_animal ? ` • ${animal.idade_animal} anos` : ''}
            </span>
          </div>
          <div className={styles.dadoBloco}>
            <span className={styles.dadoLabel}><Calendar size={14} /> Data da Consulta</span>
            <span className={styles.dadoValor}>{dt.toLocaleDateString('pt-BR')}</span>
          </div>
          <div className={styles.dadoBloco}>
            <span className={styles.dadoLabel}><Clock size={14} /> Horário</span>
            <span className={styles.dadoValor}>{dt.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</span>
          </div>
        </div>
      </section>

      {/* ── ANAMNESE E OBSERVAÇÕES ── */}
      <div className={styles.duasColunas}>
        <section className={styles.secao}>
          <header className={styles.secaoHeader}>
            <FileText size={18} />
            <h2 className={styles.secaoTitulo}>Anamnese e Sintomas</h2>
          </header>
          <textarea
            className={styles.textarea}
            placeholder="Descreva o que o tutor relatou e os sintomas apresentados pelo animal..."
            value={sintomas}
            onChange={e => setSintomas(e.target.value)}
            rows={5}
            disabled={isConcluida || salvando}
          />
        </section>

        <section className={styles.secao}>
          <header className={styles.secaoHeader}>
            <Stethoscope size={18} />
            <h2 className={styles.secaoTitulo}>Evolução e Receituário</h2>
          </header>
          <textarea
            className={styles.textarea}
            placeholder="Diagnóstico clínico, evolução do quadro, medicações prescritas..."
            value={observacoes}
            onChange={e => setObservacoes(e.target.value)}
            rows={5}
            disabled={isConcluida || salvando}
          />
        </section>
      </div>

      {/* ── EXAMES ── */}
      <section className={styles.secao}>
        <header className={styles.secaoHeader}>
          <TestTube size={18} />
          <h2 className={styles.secaoTitulo}>Exames e Procedimentos</h2>
        </header>

        {exames.length > 0 && (
          <div className={styles.examesLista}>
            {exames.map(exame => (
              <div key={exame.id} className={styles.exameCard}>
                <div className={styles.exameGrid}>
                  <div className={styles.campoExame}>
                    <label>Exame Solicitado</label>
                    <input
                      value={exame.des_exame || exame.tipo || ''}
                      disabled // O tipo não deve ser editado após criado, apenas o resultado
                      className={styles.inputBloqueado}
                    />
                  </div>
                  <div className={styles.campoExame}>
                    <label>Resultado / Laudo</label>
                    <input
                      value={exame.resultado || ''}
                      onChange={e => handleAtualizarExameLocal(exame.id, 'resultado', e.target.value)}
                      onBlur={() => handleSalvarResultadoExame(exame.id)}
                      placeholder="Aguardando resultado..."
                      disabled={isConcluida || salvando}
                      title="Clique fora do campo para salvar o resultado automaticamente"
                    />
                  </div>
                </div>
                {!isConcluida && (
                  <button
                    className={styles.btnRemoverExame}
                    onClick={() => handleRemoverExame(exame.id)}
                    title="Remover exame"
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            ))}
          </div>
        )}

        {!isConcluida && (
          <div className={styles.novoExameBox}>
            <div className={styles.novoExameGrid}>
              <input
                className={styles.inputPadrao}
                placeholder="Qual exame você deseja solicitar?"
                value={novoExame.tipo}
                onChange={e => setNovoExame(prev => ({ ...prev, tipo: e.target.value }))}
                disabled={salvando}
              />
              <input
                className={styles.inputPadrao}
                placeholder="Resultado imediato (se houver)..."
                value={novoExame.resultado}
                onChange={e => setNovoExame(prev => ({ ...prev, resultado: e.target.value }))}
                disabled={salvando}
              />
              <button 
                className={styles.btnAddExame} 
                onClick={handleAdicionarExame}
                disabled={salvando || !novoExame.tipo.trim()}
              >
                <Plus size={16} /> Solicitar
              </button>
            </div>
          </div>
        )}
      </section>

      {/* ── AÇÕES GERAIS ── */}
      {!isConcluida && (
        <footer className={styles.rodapeAcoes}>
          <div className={styles.feedbackArea}>
            {salvou && (
              <span className={styles.msgSucesso}>
                <CheckCircle2 size={16} /> Progresso salvo!
              </span>
            )}
          </div>
          
          <div className={styles.botoesArea}>
            <button 
              className={styles.btnSalvarDraft} 
              onClick={handleSalvarProgresso}
              disabled={salvando}
            >
              {salvando ? <Loader2 size={16} className={styles.spin} /> : <Save size={16} />}
              Salvar Rascunho
            </button>
            
            <button 
              className={styles.btnConcluir} 
              onClick={handleConcluir}
              disabled={salvando}
            >
              <CheckCircle2 size={18} />
              Encerrar Consulta
            </button>
          </div>
        </footer>
      )}
    </div>
  )
}

export default ConsultaDetalhe