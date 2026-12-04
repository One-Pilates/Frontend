import api from './api';
import { intervaloUltimosDias } from '../utils/dashboard';

/** Dashboards por perfil (NF-03). Ninguém edita layout: só troca a visão e o usuário filtrado. */
export const dashboardApi = {
  geral: (dias) => api.get('/api/dashboard/geral', { params: { dias } }).then((r) => r.data),

  professor: (professorId, dias) =>
    api.get(`/api/dashboard/professor/${professorId}`, { params: { dias } }).then((r) => r.data),

  aluno: (alunoId, de, ate) =>
    api.get(`/api/dashboard/aluno/${alunoId}`, { params: { de, ate } }).then((r) => r.data),
};

export const VISOES = {
  GERAL: 'geral',
  PROFESSOR: 'professor',
  ALUNO: 'aluno',
  EVIDENCIAS: 'evidencias',
};

/** Lê `visao` e `id` da URL, aceitando só valores conhecidos. */
export function lerVisaoDaUrl(searchParams, permitidas = Object.values(VISOES)) {
  const visao = searchParams.get('visao');
  const id = Number(searchParams.get('id'));
  return {
    visao: permitidas.includes(visao) ? visao : permitidas[0],
    id: Number.isInteger(id) && id > 0 ? id : null,
  };
}

/** Escolhe o carregador da visão atual; null quando falta escolher o usuário. */
export function carregadorDaVisao(visao, id, dias) {
  if (visao === VISOES.GERAL) return () => dashboardApi.geral(dias);
  if (visao === VISOES.PROFESSOR && id) return () => dashboardApi.professor(id, dias);
  if (visao === VISOES.ALUNO && id) {
    const { de, ate } = intervaloUltimosDias(dias);
    return () => dashboardApi.aluno(id, de, ate);
  }
  return null;
}
