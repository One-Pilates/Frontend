import { useCallback, useEffect, useState } from 'react';
import { FiActivity, FiBookmark, FiExternalLink, FiTrash2 } from 'react-icons/fi';
import { toast } from 'sonner';
import {
  nomeOrigem,
  nomeRegiao,
  ORIGENS_DIAGNOSTICO,
  REGIOES_CORPORAIS,
  saudeApi,
} from '../../services/saude';
import { mensagemDeErro } from '../../services/aluno';

const FORM_VAZIO = { condicao: '', regiaoCorporal: '', origem: 'AUTODECLARADO', descricao: '' };

/** Lista e cadastro dos diagnósticos estruturados do aluno (dado sensível, LGPD). */
export function Diagnosticos({ alunoId }) {
  const [itens, setItens] = useState([]);
  const [form, setForm] = useState(FORM_VAZIO);
  const [salvando, setSalvando] = useState(false);

  const carregar = useCallback(() => {
    saudeApi
      .diagnosticos(alunoId)
      .then(setItens)
      .catch((e) => toast.error(mensagemDeErro(e, 'Não foi possível carregar os diagnósticos.')));
  }, [alunoId]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const enviar = async (e) => {
    e.preventDefault();
    if (!form.condicao.trim()) return;
    setSalvando(true);
    try {
      await saudeApi.criarDiagnostico(alunoId, {
        condicao: form.condicao.trim(),
        regiaoCorporal: form.regiaoCorporal || null,
        origem: form.origem || null,
        descricao: form.descricao.trim() || null,
      });
      setForm(FORM_VAZIO);
      toast.success('Diagnóstico cadastrado.');
      carregar();
    } catch (err) {
      toast.error(mensagemDeErro(err, 'Não foi possível cadastrar o diagnóstico.'));
    } finally {
      setSalvando(false);
    }
  };

  const alternarAtivo = async (d) => {
    try {
      await saudeApi.atualizarDiagnostico(alunoId, d.id, { condicao: d.condicao, ativo: !d.ativo });
      carregar();
    } catch (err) {
      toast.error(mensagemDeErro(err, 'Não foi possível atualizar o diagnóstico.'));
    }
  };

  const excluir = async (d) => {
    if (!window.confirm(`Excluir o diagnóstico "${d.condicao}"?`)) return;
    try {
      await saudeApi.excluirDiagnostico(alunoId, d.id);
      carregar();
    } catch (err) {
      toast.error(mensagemDeErro(err, 'Não foi possível excluir o diagnóstico.'));
    }
  };

  return (
    <section aria-label="Diagnósticos">
      {itens.length === 0 ? (
        <p className="text-sm text-(--text-cinza) mb-3">Nenhum diagnóstico cadastrado.</p>
      ) : (
        <ul className="flex flex-col gap-2 mb-4">
          {itens.map((d) => (
            <li
              key={d.id}
              className={`p-3 rounded-xl bg-(--bg-claro) ${d.ativo ? '' : 'opacity-60'}`}
            >
              <div className="flex justify-between gap-2">
                <div>
                  <p className="font-semibold text-(--text-escuro)">
                    {d.condicao}
                    {!d.ativo && <span className="text-xs font-normal"> (inativo)</span>}
                  </p>
                  <p className="text-xs text-(--text-cinza)">
                    {[nomeRegiao(d.regiaoCorporal), nomeOrigem(d.origem)]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                  {d.descricao && <p className="text-sm mt-1">{d.descricao}</p>}
                </div>
                <div className="flex gap-2 items-start">
                  <button
                    type="button"
                    className="text-xs text-(--laranja-principal)"
                    onClick={() => alternarAtivo(d)}
                  >
                    {d.ativo ? 'Desativar' : 'Reativar'}
                  </button>
                  <button
                    type="button"
                    title="Excluir diagnóstico"
                    aria-label={`Excluir ${d.condicao}`}
                    onClick={() => excluir(d)}
                  >
                    <FiTrash2 size={14} />
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <form onSubmit={enviar} className="grid gap-2 sm:grid-cols-2">
        <input
          aria-label="Condição"
          placeholder="Condição (ex.: hérnia de disco L4-L5)"
          value={form.condicao}
          maxLength={200}
          onChange={(e) => setForm({ ...form, condicao: e.target.value })}
          className="p-2 rounded-lg border border-(--borda-input)"
        />
        <select
          aria-label="Região do corpo"
          value={form.regiaoCorporal}
          onChange={(e) => setForm({ ...form, regiaoCorporal: e.target.value })}
          className="p-2 rounded-lg border border-(--borda-input)"
        >
          <option value="">Região do corpo</option>
          {REGIOES_CORPORAIS.map(([v, r]) => (
            <option key={v} value={v}>
              {r}
            </option>
          ))}
        </select>
        <select
          aria-label="Origem"
          value={form.origem}
          onChange={(e) => setForm({ ...form, origem: e.target.value })}
          className="p-2 rounded-lg border border-(--borda-input)"
        >
          {ORIGENS_DIAGNOSTICO.map(([v, r]) => (
            <option key={v} value={v}>
              {r}
            </option>
          ))}
        </select>
        <input
          aria-label="Descrição"
          placeholder="Descrição (opcional)"
          value={form.descricao}
          onChange={(e) => setForm({ ...form, descricao: e.target.value })}
          className="p-2 rounded-lg border border-(--borda-input)"
        />
        <button
          type="submit"
          disabled={salvando || !form.condicao.trim()}
          className="sm:col-span-2 p-2 rounded-lg bg-(--laranja-principal) text-white font-semibold disabled:opacity-50"
        >
          Cadastrar diagnóstico
        </button>
      </form>
    </section>
  );
}

/** Estudos salvos no perfil a partir do painel de evidências. */
export function EvidenciasSalvas({ alunoId }) {
  const [itens, setItens] = useState([]);

  const carregar = useCallback(() => {
    saudeApi
      .evidencias(alunoId)
      .then(setItens)
      .catch((e) => toast.error(mensagemDeErro(e, 'Não foi possível carregar as evidências.')));
  }, [alunoId]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const remover = async (ev) => {
    try {
      await saudeApi.removerEvidencia(alunoId, ev.id);
      carregar();
    } catch (err) {
      toast.error(mensagemDeErro(err, 'Não foi possível remover o estudo.'));
    }
  };

  if (itens.length === 0) {
    return (
      <p className="text-sm text-(--text-cinza)">
        Nenhum estudo salvo. Salve estudos pelo painel “Pesquisar evidências”, na agenda.
      </p>
    );
  }
  return (
    <ul className="flex flex-col gap-2">
      {itens.map((ev) => (
        <li key={ev.id} className="p-3 rounded-xl bg-(--bg-claro) flex justify-between gap-2">
          <div>
            <p className="font-semibold text-(--text-escuro)">{ev.titulo}</p>
            <p className="text-xs text-(--text-cinza)">
              {[ev.tipoReferencia, ev.ano].filter(Boolean).join(' · ')}
            </p>
            {ev.nota && <p className="text-sm mt-1">{ev.nota}</p>}
          </div>
          <div className="flex gap-3 items-start">
            <a href={ev.link} target="_blank" rel="noopener noreferrer" title="Abrir estudo">
              <FiExternalLink size={14} />
            </a>
            <button
              type="button"
              title="Remover estudo"
              aria-label={`Remover ${ev.titulo}`}
              onClick={() => remover(ev)}
            >
              <FiTrash2 size={14} />
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}

/**
 * Bloco de saúde do perfil do aluno. Secretaria vê só os diagnósticos; administrador e professor
 * veem também as evidências salvas.
 */
export default function SaudeAluno({ alunoId, role }) {
  const [aba, setAba] = useState('diagnosticos');
  const veEvidencias = role === 'ADMINISTRADOR' || role === 'PROFESSOR';
  return (
    <div className="bg-white rounded-2xl shadow-md p-5 sm:p-6 mb-4">
      <div className="flex gap-4 mb-4" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={aba === 'diagnosticos'}
          onClick={() => setAba('diagnosticos')}
          className={`flex items-center gap-2 font-bold ${aba === 'diagnosticos' ? 'text-(--laranja-principal)' : 'text-(--text-cinza)'}`}
        >
          <FiActivity /> Diagnósticos
        </button>
        {veEvidencias && (
          <button
            type="button"
            role="tab"
            aria-selected={aba === 'evidencias'}
            onClick={() => setAba('evidencias')}
            className={`flex items-center gap-2 font-bold ${aba === 'evidencias' ? 'text-(--laranja-principal)' : 'text-(--text-cinza)'}`}
          >
            <FiBookmark /> Evidências salvas
          </button>
        )}
      </div>
      {aba === 'evidencias' && veEvidencias ? (
        <EvidenciasSalvas alunoId={alunoId} />
      ) : (
        <Diagnosticos alunoId={alunoId} />
      )}
    </div>
  );
}
