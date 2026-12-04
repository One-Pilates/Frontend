import { FiBookOpen } from 'react-icons/fi';

/**
 * Aba "Base de evidências". Os KPIs e gráficos do ETL entram numa fase futura, guiados pelo
 * Prompt CLEAR (NF-02). Por enquanto a aba explica o que virá e como pesquisar estudos hoje.
 */
export default function PainelEvidencias() {
  return (
    <div className="painel-evidencias">
      <FiBookOpen size={32} aria-hidden="true" />
      <h2>Base de evidências</h2>
      <p>
        Os indicadores e gráficos da base de estudos (ETL) chegam numa próxima fase. Enquanto isso,
        pesquise estudos pelo ✨ ao lado da observação do aluno, na agenda.
      </p>
    </div>
  );
}
