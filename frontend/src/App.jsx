import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import PrivateRoute from './components/PrivateRoute'

import Login       from './pages/login'
import Admin       from './pages/admin'
import Secretaria  from './pages/secretaria'
import Veterinario from './pages/veterinario'
import Cliente     from './pages/cliente'

import ClientesPage     from './pages/Clientes/ClientesPage'
import EspeciesPage     from './pages/Especies/EspeciesPage'
import AnimaisPage      from './pages/Animais/AnimaisPage'
import VeterinariosPage from './pages/Veterinarios/VeterinariosPage'
import AgendamentosPage from './pages/Agendamentos/AgendamentosPage'

import ConsultasPage   from './pages/Consultas/ConsultasPage'
import ConsultaDetalhe from './pages/Consultas/ConsultaDetalhe'

import MeusAnimaisPage      from './pages/Clientes/MeusAnimais/MeusAnimaisPage'
import MeusAgendamentosPage from './pages/Clientes/MeusAgendamentos/MeusAgendamentosPage'
import MeuPerfilPage        from './pages/Clientes/MeuPerfil/MeuPerfilPage'

import Layout from './components/layout/Layout/Layout'

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>

          {/* ── Pública ───────────────────────────────────── */}
          <Route path="/login" element={<Login />} />

          {/* ── Admin ─────────────────────────────────────── */}
          <Route path="/admin" element={
            <PrivateRoute roles={['admin']}>
              <Layout><Admin /></Layout>
            </PrivateRoute>
          } />

          {/* ── Secretaria ────────────────────────────────── */}
          <Route path="/secretaria" element={
            <PrivateRoute roles={['secretaria', 'admin']}>
              <Layout><Secretaria /></Layout>
            </PrivateRoute>
          } />
          <Route path="/secretaria/clientes" element={
            <PrivateRoute roles={['secretaria', 'admin']}>
              <Layout><ClientesPage /></Layout>
            </PrivateRoute>
          } />
          <Route path="/secretaria/especies" element={
            <PrivateRoute roles={['secretaria', 'admin']}>
              <Layout><EspeciesPage /></Layout>
            </PrivateRoute>
          } />
          <Route path="/secretaria/animais" element={
            <PrivateRoute roles={['secretaria', 'admin']}>
              <Layout><AnimaisPage /></Layout>
            </PrivateRoute>
          } />
          <Route path="/secretaria/veterinarios" element={
            <PrivateRoute roles={['secretaria', 'admin']}>
              <Layout><VeterinariosPage /></Layout>
            </PrivateRoute>
          } />
          <Route path="/secretaria/agendamentos" element={
            <PrivateRoute roles={['secretaria', 'admin']}>
              <Layout><AgendamentosPage /></Layout>
            </PrivateRoute>
          } />

          {/* ── Veterinário ───────────────────────────────── */}
          <Route path="/veterinario" element={
            <PrivateRoute roles={['veterinario', 'admin']}>
              <Layout><Veterinario /></Layout>
            </PrivateRoute>
          } />
          <Route path="/veterinario/consultas" element={
            <PrivateRoute roles={['veterinario', 'admin']}>
              <Layout><ConsultasPage /></Layout>
            </PrivateRoute>
          } />
          <Route path="/veterinario/consultas/:id" element={
            <PrivateRoute roles={['veterinario', 'admin']}>
              <Layout><ConsultaDetalhe /></Layout>
            </PrivateRoute>
          } />

          {/* ── Cliente ───────────────────────────────────── */}
          <Route path="/cliente" element={
            <PrivateRoute roles={['cliente']}>
              <Layout><Cliente /></Layout>
            </PrivateRoute>
          } />
          <Route path="/cliente/meus-animais" element={
            <PrivateRoute roles={['cliente']}>
              <Layout><MeusAnimaisPage /></Layout>
            </PrivateRoute>
          } />
          <Route path="/cliente/meus-agendamentos" element={
            <PrivateRoute roles={['cliente']}>
              <Layout><MeusAgendamentosPage /></Layout>
            </PrivateRoute>
          } />
          <Route path="/cliente/meu-perfil" element={
            <PrivateRoute roles={['cliente']}>
              <Layout><MeuPerfilPage /></Layout>
            </PrivateRoute>
          } />

          {/* ── Fallback ──────────────────────────────────── */}
          <Route path="*" element={<Navigate to="/login" replace />} />

        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App