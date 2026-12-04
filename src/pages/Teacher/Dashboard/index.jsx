import { useState } from 'react';
import { useAuth } from '../../../hooks/useAuth';
import { dashboardApi } from '../../../services/dashboard';
import { mapearProfessor } from '../../../utils/dashboard';
import { useDashboard } from '../../../components/dashboard/useDashboard';
import PainelDashboard from '../../../components/dashboard/PainelDashboard';
import PainelEvidencias from '../../../components/dashboard/PainelEvidencias';
import Filter from '../../Secretary/Dashboard/components/Filter';
import '../../Secretary/Dashboard/style.scss';

const ABAS = { MEU: 'meu', EVIDENCIAS: 'evidencias' };

/** Dashboard do professor: só o próprio dashboard e a base de evidências. */
const Dashboard = () => {
  const { user } = useAuth() ?? {};
  const [periodo, setPeriodo] = useState(30);
  const [aba, setAba] = useState(ABAS.MEU);

  const { painel, carregando, erro } = useDashboard(
    user?.id && aba === ABAS.MEU ? () => dashboardApi.professor(user.id, periodo) : null,
    mapearProfessor,
    [user?.id, periodo, aba],
  );

  return (
    <div className="overview-teacher px-3 sm:px-4 md:px-6 lg:px-8 py-2">
      <div className="overview-header flex-col sm:flex-row items-start sm:items-center">
        <h1 className="text-xl sm:text-2xl font-bold" style={{ color: 'var(--text-escuro)' }}>
          Visão Geral
        </h1>
        {aba === ABAS.MEU && <Filter value={periodo} onChange={setPeriodo} />}
      </div>

      <div className="dashboard-visoes" role="tablist" aria-label="Visão do dashboard">
        <button
          type="button"
          role="tab"
          aria-selected={aba === ABAS.MEU}
          className={aba === ABAS.MEU ? 'ativo' : ''}
          onClick={() => setAba(ABAS.MEU)}
        >
          Meu dashboard
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={aba === ABAS.EVIDENCIAS}
          className={aba === ABAS.EVIDENCIAS ? 'ativo' : ''}
          onClick={() => setAba(ABAS.EVIDENCIAS)}
        >
          Base de evidências
        </button>
      </div>

      {aba === ABAS.EVIDENCIAS ? (
        <PainelEvidencias />
      ) : (
        <PainelDashboard painel={painel} periodo={periodo} carregando={carregando} erro={erro} />
      )}
    </div>
  );
};

export default Dashboard;
