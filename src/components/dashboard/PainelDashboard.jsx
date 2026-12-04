import { FiActivity, FiUserCheck, FiUsers, FiUserX } from 'react-icons/fi';
import KPICard from '../../pages/Secretary/Dashboard/components/KPICard';
import FrequenciaChart from '../../pages/Secretary/Dashboard/components/FrequenciaChart';
import PieChart from '../../pages/Secretary/Dashboard/components/PieChart';
import NoDataAlert from '../../pages/Secretary/Dashboard/components/NoDataAlert';

const ESTILO_KPI = {
  sessoes: { iconBgColor: '#d8b4fe', Icone: FiActivity },
  alunos: { iconBgColor: '#fdba74', Icone: FiUserX },
  dia: { iconBgColor: '#93c5fd', Icone: FiUserCheck },
  destaque: { iconBgColor: '#fef08a', Icone: FiUsers },
};

/** Layout único (somente leitura) usado por todos os dashboards: KPIs, frequência e pizza. */
export default function PainelDashboard({ painel, periodo, carregando, erro }) {
  if (erro) {
    return (
      <div className="dashboard-erro" role="alert">
        {erro}
      </div>
    );
  }
  if (!painel) {
    return carregando ? <p className="dashboard-carregando">Carregando…</p> : null;
  }
  return (
    <>
      {!painel.temDados && !carregando && <NoDataAlert selectedPeriod={periodo} />}
      <div className="kpi-grid">
        {painel.kpis.map((k) => {
          const { iconBgColor, Icone } = ESTILO_KPI[k.chave] ?? ESTILO_KPI.destaque;
          return (
            <KPICard
              key={k.chave}
              title={k.titulo}
              value={k.valor}
              iconBgColor={iconBgColor}
              icon={<Icone size={24} color="#fff" />}
            />
          );
        })}
      </div>
      <div className="charts-grid">
        <FrequenciaChart
          title="Frequência por Dia da Semana"
          data={painel.frequencia}
          period={periodo}
        />
        <PieChart title={painel.tituloPie} data={painel.pie} />
      </div>
    </>
  );
}
