import api from './apiService';

// ── Users ─────────────────────────────────────
export const getUsers = async () => {
  const { data } = await api.get('/admin/users');
  return data.users;
};

export const criarUser = async (payload) => {
  // payload: { username, senha, role }
  const { data } = await api.post('/admin/users', payload);
  return data;
};

export const atualizarUser = async (id, payload) => {
  // payload: { role?, ativo?, senha? }
  const { data } = await api.patch(`/admin/users/${id}`, payload);
  return data;
};

export const deletarUser = async (id) => {
  const { data } = await api.delete(`/admin/users/${id}`);
  return data;
};

// ── Stats ─────────────────────────────────────
export const getStats = async () => {
  const { data } = await api.get('/admin/stats');
  return data.stats;
};

export const getAuditoria = async () => {
  const { data } = await api.get('/admin/auditoria');
  return data;
};