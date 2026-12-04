const API_BASE_URL_PADRAO = import.meta.env.DEV
  ? "http://localhost:8080"
  : "https://mindu-api.onrender.com";

export const BASE_URL = import.meta.env.VITE_API_BASE_URL || API_BASE_URL_PADRAO;

export function getToken() {
  return localStorage.getItem("mindu_token");
}

export function getUsuario() {
  const id = localStorage.getItem('mindu_user_id');
  const tipo = localStorage.getItem('mindu_tipo');
  if (!id || !tipo) return null;
  return {
    id,
    tipo,
    nome: localStorage.getItem('mindu_user_nome') || '',
    foto: localStorage.getItem('mindu_user_foto') || '',
  };
}

export function salvarSessao({ token, tipo, id, nome, foto }) {
  if (token) localStorage.setItem("mindu_token", token);
  if (tipo) localStorage.setItem("mindu_tipo", tipo);
  if (id) localStorage.setItem("mindu_user_id", id);
  if (nome) localStorage.setItem("mindu_user_nome", nome);
  if (foto) localStorage.setItem("mindu_user_foto", foto);

  window.dispatchEvent(new Event('usuario-mudou'));
}

export function limparSessao() {
  localStorage.removeItem("mindu_token");
  localStorage.removeItem("mindu_tipo");
  localStorage.removeItem("mindu_user_id");
  localStorage.removeItem("mindu_user_nome");
  localStorage.removeItem("mindu_user_foto");
  window.dispatchEvent(new Event('usuario-mudou'));
}

export async function api(path, { method = "GET", body, isFormData = false } = {}) {
  const headers = {};
  const token = getToken();
  if (token) headers["Authorization"] = `Bearer ${token}`;
  if (!isFormData) headers["Content-Type"] = "application/json";

  try {
    const res = await fetch(`${BASE_URL}${path}`, {
      method,
      headers,
      body: isFormData ? body : body ? JSON.stringify(body) : undefined,
    });

    if (!res.ok) {
      if (res.status === 401 && token) {
        limparSessao();
        window.dispatchEvent(new CustomEvent('sessao-expirada'));
      }

      const erro = await res.json().catch(() => ({}));
      throw new Error(erro.erro || erro.message || `Erro ${res.status}`);
    }
    return res.status === 204 ? null : res.json();
  } catch (error) {
    if (error.message === 'Failed to fetch') {
      throw new Error('O servidor pode estar iniciando (Cold Start). Aguarde 1 minuto e tente novamente.');
    }
    throw error;
  }
}

/** Busca uma imagem em rota protegida. */
export async function buscarImagem(path) {
  const token = getToken();
  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  const res = await fetch(`${BASE_URL}${path}`, { headers });
  if (!res.ok) {
    if (res.status === 401 && token) {
      limparSessao();
      window.dispatchEvent(new CustomEvent('sessao-expirada'));
    }
    throw new Error(`Não foi possível carregar a imagem (${res.status}).`);
  }
  return res.blob();
}

export function getIniciais(nome) {
  if (!nome) return 'U';
  const partes = nome.trim().split(' ').filter(Boolean);
  if (partes.length === 0) return 'U';
  if (partes.length === 1) return partes[0].substring(0, 2).toUpperCase();
  return (partes[0][0] + partes[partes.length - 1][0]).toUpperCase();
}

export function getFotoUrl(id, tipo) {
  if (!id) return null;
  if (tipo === 'PROFISSIONAL') return `${BASE_URL}/v1/profissionais/${id}/foto`;
  if (tipo === 'EMPRESA') return `${BASE_URL}/v1/empresas/${id}/foto`;
  return null;
}

export function getBannerUrl(id, tipo) {
  if (!id) return null;
  if (tipo === 'PROFISSIONAL') return `${BASE_URL}/v1/profissionais/${id}/banner`;
  if (tipo === 'EMPRESA') return `${BASE_URL}/v1/empresas/${id}/banner`;
  return null;
}
