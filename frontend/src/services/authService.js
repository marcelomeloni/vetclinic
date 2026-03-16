import api from './apiService';

// ── Login ─────────────────────────────────────────────────────
export const login = async (username, password) => {
  const { data } = await api.post('/auth/login', { username, password });

  // Persiste token e dados do user no localStorage
  localStorage.setItem('token', data.token);
  localStorage.setItem('user', JSON.stringify(data.user));

  return data; // { token, user: { id, username, role } }
};

// ── Logout ────────────────────────────────────────────────────
export const logout = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  window.location.href = '/login';
};

// ── Helpers ───────────────────────────────────────────────────
export const getToken = () => localStorage.getItem('token');

export const getUser = () => {
  const user = localStorage.getItem('user');
  return user ? JSON.parse(user) : null;
};

export const isAuthenticated = () => !!getToken();

export const getRole = () => getUser()?.role || null;

export const isCliente     = () => getRole() === 'cliente';
export const isSecretaria  = () => getRole() === 'secretaria';
export const isVeterinario = () => getRole() === 'veterinario';
export const isAdmin       = () => getRole() === 'admin';