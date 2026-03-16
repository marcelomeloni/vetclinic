import api from './apiService';

// ── Clientes ──────────────────────────────────────────────────
export const getClientes = async (nome = '') => {
  const params = nome ? { nome } : {};
  const { data } = await api.get('/secretaria/clientes', { params });
  return data.clientes;
};

export const getClienteById = async (id) => {
  const { data } = await api.get(`/secretaria/clientes/${id}`);
  return data; // { cliente, pets }
};

export const cadastrarCliente = async (payload) => {
  // payload: { nom_cli, end_cli, tel_cli, dep_cli, email_cli, username, senha }
  const { data } = await api.post('/secretaria/clientes', payload);
  return data;
};

export const atualizarCliente = async (id, payload) => {
  // payload: { nom_cli, end_cli, tel_cli, dep_cli, email_cli }
  const { data } = await api.put(`/secretaria/clientes/${id}`, payload);
  return data;
};

export const inativarCliente = async (id) => {
  const { data } = await api.delete(`/secretaria/clientes/${id}`);
  return data;
};

// ── Animais ───────────────────────────────────────────────────
export const getAnimais = async (filtros = {}) => {
  // filtros: { cliente_id, especie_id, nome }
  const { data } = await api.get('/secretaria/animais', { params: filtros });
  return data.animais;
};

export const getAnimalById = async (id) => {
  const { data } = await api.get(`/secretaria/animais/${id}`);
  return data; // { animal, tratamentos }
};

export const cadastrarAnimal = async (payload) => {
  // payload: { nome_animal, idade_animal, sexo_animal, especie_id, cliente_id }
  const { data } = await api.post('/secretaria/animais', payload);
  return data;
};

export const atualizarAnimal = async (id, payload) => {
  const { data } = await api.put(`/secretaria/animais/${id}`, payload);
  return data;
};

export const inativarAnimal = async (id) => {
  const { data } = await api.delete(`/secretaria/animais/${id}`);
  return data;
};

// ── Veterinários ──────────────────────────────────────────────
export const getVeterinarios = async (nome = '') => {
  const params = nome ? { nome } : {};
  const { data } = await api.get('/secretaria/veterinarios', { params });
  return data.veterinarios;
};

export const getVeterinarioById = async (id) => {
  const { data } = await api.get(`/secretaria/veterinarios/${id}`);
  return data; // { veterinario, proximas_consultas }
};

export const cadastrarVeterinario = async (payload) => {
  // payload: { nom_vet, end_vet, tel_vet, crmv, username, senha }
  const { data } = await api.post('/secretaria/veterinarios', payload);
  return data;
};

export const atualizarVeterinario = async (id, payload) => {
  const { data } = await api.put(`/secretaria/veterinarios/${id}`, payload);
  return data;
};

export const inativarVeterinario = async (id) => {
  const { data } = await api.delete(`/secretaria/veterinarios/${id}`);
  return data;
};

// ── Espécies ──────────────────────────────────────────────────
export const getEspecies = async () => {
  const { data } = await api.get('/secretaria/especies');
  return data.especies;
};

export const cadastrarEspecie = async (nom_esp) => {
  const { data } = await api.post('/secretaria/especies', { nom_esp });
  return data;
};

export const atualizarEspecie = async (id, nom_esp) => {
  const { data } = await api.put(`/secretaria/especies/${id}`, { nom_esp });
  return data;
};

export const removerEspecie = async (id) => {
  const { data } = await api.delete(`/secretaria/especies/${id}`);
  return data;
};

// ── Consultas ─────────────────────────────────────────────────
export const getConsultas = async (filtros = {}) => {
  // filtros: { status, veterinario_id, data }
  const { data } = await api.get('/secretaria/consultas', { params: filtros });
  return data.consultas;
};

export const getAgendaDia = async (data = '') => {
  const params = data ? { data } : {};
  const { data: res } = await api.get('/secretaria/consultas/agenda', { params });
  return res; // { data, consultas }
};

export const getConsultaById = async (id) => {
  const { data } = await api.get(`/secretaria/consultas/${id}`);
  return data.consulta;
};

export const agendarConsulta = async (payload) => {
  // payload: { animal_id, dat_con, sintomas, veterinario_id }
  const { data } = await api.post('/secretaria/consultas', payload);
  return data;
};

export const reagendarConsulta = async (id, payload) => {
  // payload: { dat_con?, veterinario_id? }
  const { data } = await api.patch(`/secretaria/consultas/${id}`, payload);
  return data;
};

export const cancelarConsulta = async (id) => {
  const { data } = await api.patch(`/secretaria/consultas/${id}/cancelar`);
  return data;
};

// ── Tratamentos ───────────────────────────────────────────────
export const getTratamentos = async (animal_id) => {
  const { data } = await api.get(`/secretaria/tratamentos/${animal_id}`);
  return data.tratamentos;
};

export const abrirTratamento = async (animal_id) => {
  const { data } = await api.post('/secretaria/tratamentos', { animal_id });
  return data;
};

export const encerrarTratamento = async (id) => {
  const { data } = await api.patch(`/secretaria/tratamentos/${id}/encerrar`);
  return data;
};