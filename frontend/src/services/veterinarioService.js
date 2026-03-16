import api from './apiService';

// ── Perfil ────────────────────────────────────────────────────
export const getPerfil = async () => {
  const { data } = await api.get('/veterinario/perfil');
  return data.perfil;
};

export const atualizarPerfil = async (payload) => {
  // payload: { nom_vet, end_vet, tel_vet }
  const { data } = await api.patch('/veterinario/perfil', payload);
  return data;
};

// ── Agenda ────────────────────────────────────────────────────
export const getAgendaDia = async (data = '') => {
  const params = data ? { data } : {};
  const { data: res } = await api.get('/veterinario/agenda', { params });
  return res; // { data, consultas }
};

export const getProximasConsultas = async () => {
  const { data } = await api.get('/veterinario/agenda/proximas');
  return data.consultas;
};

// ── Consultas ─────────────────────────────────────────────────
export const getConsultas = async (status = '') => {
  const params = status ? { status } : {};
  const { data } = await api.get('/veterinario/consultas', { params });
  return data.consultas;
};

export const getConsultaById = async (id) => {
  const { data } = await api.get(`/veterinario/consultas/${id}`);
  return data; // { consulta, historico_anterior }
};

export const realizarConsulta = async (id, payload) => {
  // payload: { historico, receituario }
  const { data } = await api.patch(`/veterinario/consultas/${id}/realizar`, payload);
  return data;
};

// ── Exames ────────────────────────────────────────────────────
export const getExames = async (consultaId) => {
  const { data } = await api.get(`/veterinario/consultas/${consultaId}/exames`);
  return data.exames;
};

export const solicitarExame = async (consultaId, des_exame) => {
  const { data } = await api.post(`/veterinario/consultas/${consultaId}/exames`, {
    des_exame,
  });
  return data;
};

export const registrarResultado = async (exameId, resultado) => {
  const { data } = await api.patch(`/veterinario/exames/${exameId}/resultado`, {
    resultado,
  });
  return data;
};

export const removerExame = async (exameId) => {
  const { data } = await api.delete(`/veterinario/exames/${exameId}`);
  return data;
};