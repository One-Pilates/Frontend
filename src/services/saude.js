import api from './api';

/**
 * Dados de saúde do aluno, usados pela gestão e pelos professores:
 * diagnósticos estruturados e evidências (estudos) salvas no perfil.
 */
export const saudeApi = {
  diagnosticos: (alunoId) => api.get(`/api/alunos/${alunoId}/diagnosticos`).then((r) => r.data),

  criarDiagnostico: (alunoId, dados) =>
    api.post(`/api/alunos/${alunoId}/diagnosticos`, dados).then((r) => r.data),

  atualizarDiagnostico: (alunoId, id, dados) =>
    api.patch(`/api/alunos/${alunoId}/diagnosticos/${id}`, dados).then((r) => r.data),

  excluirDiagnostico: (alunoId, id) => api.delete(`/api/alunos/${alunoId}/diagnosticos/${id}`),

  evidencias: (alunoId) => api.get(`/api/alunos/${alunoId}/evidencias`).then((r) => r.data),

  salvarEvidencia: (alunoId, estudo, nota) =>
    api
      .post(`/api/alunos/${alunoId}/evidencias`, {
        titulo: estudo.tituloArtigo || estudo.tituloEstudo || estudo.titulo,
        link: estudo.link,
        tipoReferencia: estudo.tipoReferencia,
        ano: estudo.ano,
        nota: nota || null,
      })
      .then((r) => r.data),

  removerEvidencia: (alunoId, id) => api.delete(`/api/alunos/${alunoId}/evidencias/${id}`),
};

export const REGIOES_CORPORAIS = [
  ['COLUNA_CERVICAL', 'Coluna cervical'],
  ['COLUNA_TORACICA', 'Coluna torácica'],
  ['COLUNA_LOMBAR', 'Coluna lombar'],
  ['OMBRO', 'Ombro'],
  ['COTOVELO', 'Cotovelo'],
  ['PUNHO_MAO', 'Punho e mão'],
  ['QUADRIL', 'Quadril'],
  ['JOELHO', 'Joelho'],
  ['TORNOZELO_PE', 'Tornozelo e pé'],
  ['OUTRA', 'Outra'],
];

export const ORIGENS_DIAGNOSTICO = [
  ['AUTODECLARADO', 'Autodeclarado'],
  ['LAUDO_MEDICO', 'Laudo médico'],
  ['AVALIACAO_FISIOTERAPEUTICA', 'Avaliação fisioterapêutica'],
];

export function nomeRegiao(valor) {
  return REGIOES_CORPORAIS.find(([v]) => v === valor)?.[1] ?? '';
}

export function nomeOrigem(valor) {
  return ORIGENS_DIAGNOSTICO.find(([v]) => v === valor)?.[1] ?? '';
}
