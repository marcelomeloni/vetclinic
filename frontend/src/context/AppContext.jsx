import { createContext, useContext, useState } from 'react'

const mockClientes = [
  { id: 1, nome: 'Ana Paula Silva', telefone: '(19) 99801-2345', email: 'ana@email.com', cpf: '123.456.789-00' },
  { id: 2, nome: 'Carlos Mendes', telefone: '(19) 99712-3456', email: 'carlos@email.com', cpf: '987.654.321-00' },
  { id: 3, nome: 'Fernanda Lopes', telefone: '(19) 98823-4567', email: 'fernanda@email.com', cpf: '456.789.123-00' },
]

const mockEspecies = [
  { id: 1, nome: 'Cão' },
  { id: 2, nome: 'Gato' },
  { id: 3, nome: 'Pássaro' },
]

const mockAnimais = [
  { id: 1, nome: 'Rex', especieId: 1, clienteId: 1, raca: 'Labrador', idade: 3, peso: 28 },
  { id: 2, nome: 'Mimi', especieId: 2, clienteId: 1, raca: 'Persa', idade: 5, peso: 4 },
  { id: 3, nome: 'Thor', especieId: 1, clienteId: 2, raca: 'Golden Retriever', idade: 2, peso: 30 },
  { id: 4, nome: 'Mel', especieId: 2, clienteId: 3, raca: 'Siamês', idade: 4, peso: 3.5 },
]

const mockVeterinarios = [
  { id: 1, nome: 'Dr. Ricardo Alves', crmv: 'CRMV-SP 12345', especialidade: 'Clínica Geral', telefone: '(19) 3201-0001' },
  { id: 2, nome: 'Dra. Camila Torres', crmv: 'CRMV-SP 67890', especialidade: 'Dermatologia', telefone: '(19) 3201-0002' },
]

const hoje = new Date().toISOString().split('T')[0]

const mockAgendamentos = [
  { id: 1, clienteId: 1, animalId: 1, veterinarioId: 1, data: hoje, hora: '09:00', status: 'agendado' },
  { id: 2, clienteId: 2, animalId: 3, veterinarioId: 2, data: hoje, hora: '10:30', status: 'em_andamento' },
  { id: 3, clienteId: 3, animalId: 4, veterinarioId: 1, data: hoje, hora: '14:00', status: 'agendado' },
  { id: 4, clienteId: 1, animalId: 2, veterinarioId: 2, data: '2025-08-10', hora: '11:00', status: 'agendado' },
]

const mockConsultas = [
  { id: 1, agendamentoId: 1, sintomas: 'Tosse persistente, falta de apetite', status: 'em_andamento' },
  { id: 2, agendamentoId: 2, sintomas: 'Coceira intensa, manchas na pele', status: 'em_andamento' },
]

const AppContext = createContext(null)

export function AppProvider({ children }) {
  const [perfil, setPerfil] = useState(null)
  const [clienteLogado, setClienteLogado] = useState(mockClientes[0])

  const [clientes, setClientes] = useState(mockClientes)
  const [animais, setAnimais] = useState(mockAnimais)
  const [veterinarios, setVeterinarios] = useState(mockVeterinarios)
  const [especies, setEspecies] = useState(mockEspecies)
  const [agendamentos, setAgendamentos] = useState(mockAgendamentos)
  const [consultas, setConsultas] = useState(mockConsultas)

  return (
    <AppContext.Provider value={{
      perfil, setPerfil,
      clienteLogado, setClienteLogado,
      clientes, setClientes,
      animais, setAnimais,
      veterinarios, setVeterinarios,
      especies, setEspecies,
      agendamentos, setAgendamentos,
      consultas, setConsultas,
    }}>
      {children}
    </AppContext.Provider>
  )
}

export function useAppContext() {
  return useContext(AppContext)
}
