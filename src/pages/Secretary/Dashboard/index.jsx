import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../../../services/api';
import { carregadorDaVisao, lerVisaoDaUrl, VISOES } from '../../../services/dashboard';
import { mapearAluno, mapearGeral, mapearProfessor } from '../../../utils/dashboard';
import { useDashboard } from '../../../components/dashboard/useDashboard';
import PainelDashboard from '../../../components/dashboard/PainelDashboard';
import PainelEvidencias from '../../../components/dashboard/PainelEvidencias';
import Filter from './components/Filter';
import './style.scss';

const ROTULOS = {
  [VISOES.GERAL]: 'Geral',
  [VISOES.PROFESSOR]: 'Professor',
  [VISOES.ALUNO]: 'Aluno',
  [VISOES.EVIDENCIAS]: 'Base de evidências',
};

const MAPEADORES = {
  [VISOES.GERAL]: mapearGeral,
  [VISOES.PROFESSOR]: mapearProfessor,
  [VISOES.ALUNO]: mapearAluno,
};

/**
 * Dashboard de administração e secretaria: visão geral, qualquer professor ou aluno pelo filtro
 * de usuário e a base de evidências. O layout é o mesmo para todos e não pode ser editado.
 */
export default function DashboardSecretary() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { visao, id } = lerVisaoDaUrl(searchParams);
  const [periodo, setPeriodo] = useState(30);
  const [usuarios, setUsuarios] = useState({ professor: [], aluno: [] });

  useEffect(() => {
    if (visao !== VISOES.PROFESSOR && visao !== VISOES.ALUNO) return;
    if (usuarios[visao].length) return;
    const rota = visao === VISOES.PROFESSOR ? '/api/professores' : '/api/alunos';
    api
      .get(rota)
      .then(({ data }) => setUsuarios((u) => ({ ...u, [visao]: Array.isArray(data) ? data : [] })))
      .catch(() => setUsuarios((u) => ({ ...u, [visao]: [] })));
  }, [visao, usuarios]);

  const { painel, carregando, erro } = useDashboard(
    carregadorDaVisao(visao, id, periodo),
    MAPEADORES[visao] ?? mapearGeral,
    [visao, id, periodo],
  );

  const trocarVisao = useCallback(
    (nova) => setSearchParams(nova === VISOES.GERAL ? {} : { visao: nova }),
    [setSearchParams],
  );

  const trocarUsuario = (novoId) =>
    setSearchParams(novoId ? { visao, id: String(novoId) } : { visao });

  const lista = usuarios[visao] ?? [];
  const selecionado = lista.find((u) => u.id === id);
  const precisaUsuario = visao === VISOES.PROFESSOR || visao === VISOES.ALUNO;

  return (
    <div className="overview-teacher">
      <div className="overview-header">
        <h1 className="text-2xl md:text-3xl font-bold" style={{ color: 'var(--text-escuro)' }}>
          Visão Geral
        </h1>
        {visao !== VISOES.EVIDENCIAS && <Filter value={periodo} onChange={setPeriodo} />}
      </div>

      <div className="dashboard-visoes" role="tablist" aria-label="Visão do dashboard">
        {Object.values(VISOES).map((v) => (
          <button
            key={v}
            type="button"
            role="tab"
            aria-selected={visao === v}
            className={visao === v ? 'ativo' : ''}
            onClick={() => trocarVisao(v)}
          >
            {ROTULOS[v]}
          </button>
        ))}
      </div>

      {precisaUsuario && (
        <div className="dashboard-filtro-usuario">
          <label htmlFor="filtro-usuario">
            {visao === VISOES.PROFESSOR ? 'Professor' : 'Aluno'}
          </label>
          <select
            id="filtro-usuario"
            value={id ?? ''}
            onChange={(e) => trocarUsuario(Number(e.target.value) || null)}
          >
            <option value="">Selecione…</option>
            {lista.map((u) => (
              <option key={u.id} value={u.id}>
                {u.nome}
              </option>
            ))}
          </select>
        </div>
      )}

      {precisaUsuario && id && (
        <div className="dashboard-banner" role="note">
          Você está vendo o dashboard de <strong>{selecionado?.nome ?? `#${id}`}</strong>. Somente
          leitura.
        </div>
      )}

      {precisaUsuario && !id && (
        <p className="dashboard-dica">Escolha um usuário para ver o dashboard dele.</p>
      )}

      {visao === VISOES.EVIDENCIAS ? (
        <PainelEvidencias />
      ) : (
        <PainelDashboard painel={painel} periodo={periodo} carregando={carregando} erro={erro} />
      )}
    </div>
  );
}
