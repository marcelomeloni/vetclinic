import api from './apiService';

// ── Auth ──────────────────────────────────────────────────────
export const login = async (username, password) => {
  const { data } = await api.post('/auth/login', { username, password });
  return data; // { token, user: { id, username, role } }
};

// ── Perfil ────────────────────────────────────────────────────
export const getPerfil = async () => {
  const { data } = await api.get('/cliente/perfil');
  return data.perfil;
};

export const atualizarPerfil = async (payload) => {
  // payload: { nom_cli, end_cli, tel_cli, email_cli }
  const { data } = await api.patch('/cliente/perfil', payload);
  return data;
};

// ── Pets ──────────────────────────────────────────────────────
export const getMeusPets = async () => {
  const { data } = await api.get('/cliente/pets');
  return data.pets;
};

export const getPetById = async (id) => {
  const { data } = await api.get(`/cliente/pets/${id}`);
  return data; // { pet, tratamentos }
};

export const getHistoricoPet = async (id) => {
  const { data } = await api.get(`/cliente/pets/${id}/historico`);
  return data; // { pet, historico }
};

// ── Consultas ─────────────────────────────────────────────────
export const getMinhasConsultas = async (status = '') => {
  const params = status ? { status } : {};
  const { data } = await api.get('/cliente/consultas', { params });
  return data.consultas;
};

export const getConsultaById = async (id) => {
  const { data } = await api.get(`/cliente/consultas/${id}`);
  return data.consulta; // { ...consulta, exames }
};

export const agendarConsulta = async (payload) => {
  // payload: { animal_id, dat_con, sintomas, veterinario_id }
  const { data } = await api.post('/cliente/consultas', payload);
  return data;
};

export const cancelarConsulta = async (id) => {
  const { data } = await api.patch(`/cliente/consultas/${id}/cancelar`);
  return data;
};

export const getVeterinariosDisponiveis = async (dat_con) => {
  const { data } = await api.get('/cliente/consultas/veterinarios-disponiveis', {
    params: { dat_con },
  });
  return data.veterinarios;
};

export const cadastrarPet = async (payload) => {
  // payload: { nome_animal, especie_id, idade_animal, sexo_animal }
  const { data } = await api.post('/cliente/pets', payload);
  return data;
};

export const atualizarPet = async (id, payload) => {
  const { data } = await api.put(`/cliente/pets/${id}`, payload);
  return data;
};

export const inativarPet = async (id) => {
  const { data } = await api.delete(`/cliente/pets/${id}`);
  return data;
};