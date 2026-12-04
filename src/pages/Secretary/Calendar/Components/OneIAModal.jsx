import React, { useCallback, useEffect, useState } from 'react';
import { FiArrowLeft, FiBookmark, FiExternalLink, FiSearch, FiX } from 'react-icons/fi';
import { toast } from 'sonner';
import { pesquisarEvidencias } from '../../../../services/ia';
import { saudeApi } from '../../../../services/saude';
import { mensagemDeErro } from '../../../../services/aluno';
import '../styles/OneIAModal.scss';

const MAX_REFINAMENTOS = 3;

const MENSAGEM_POR_STATUS = {
  SEM_RESULTADOS: 'info',
  SEM_TERMO_CLINICO: 'info',
  URGENCIA: 'alerta',
};

/** Card de um estudo devolvido pela base de evidências. */
export function EstudoCard({ estudo, onSalvar, salvo, salvando }) {
  const titulo = estudo.tituloArtigo || estudo.tituloEstudo;
  return (
    <li className="evidencia-card">
      <div className="evidencia-card-topo">
        <span className="evidencia-numero">{estudo.indice}</span>
        <div className="evidencia-titulo">
          <strong>{titulo}</strong>
          <span className="evidencia-meta">
            {estudo.tipoReferencia}
            {estudo.ano ? ` · ${estudo.ano}` : ''}
          </span>
        </div>
      </div>
      {estudo.resumo && <p className="evidencia-resumo">{estudo.resumo}</p>}
      <div className="evidencia-acoes">
        <a href={estudo.link} target="_blank" rel="noopener noreferrer">
          <FiExternalLink size={14} /> Abrir estudo
        </a>
        {onSalvar && (
          <button type="button" onClick={() => onSalvar(estudo)} disabled={salvo || salvando}>
            <FiBookmark size={14} /> {salvo ? 'Salvo no perfil' : 'Salvar no perfil'}
          </button>
        )}
      </div>
    </li>
  );
}

/** Sugestão de exercício, marcada como apoiada em estudo ou como sugestão geral da IA. */
export function SugestaoCard({ sugestao }) {
  const apoiada = sugestao.estudoApoio !== null && sugestao.estudoApoio !== undefined;
  return (
    <li className="sugestao-card">
      <div className="sugestao-topo">
        <strong>{sugestao.nome}</strong>
        <span className={`sugestao-selo ${apoiada ? 'apoiada' : 'geral'}`}>
          {apoiada ? `Apoiado no estudo ${sugestao.estudoApoio}` : 'Sugestão da IA'}
        </span>
      </div>
      {sugestao.descricao && <p>{sugestao.descricao}</p>}
      {sugestao.cuidados && (
        <p className="sugestao-cuidados">
          <em>Cuidados:</em> {sugestao.cuidados}
        </p>
      )}
    </li>
  );
}

/**
 * Painel "Pesquisar evidências": busca até 5 estudos da PubMed sobre o diagnóstico do aluno
 * (mais a observação da aula) e mostra o resumo e as sugestões de exercícios da IA.
 */
const OneIAModal = ({ isOpen, onClose, onBack, alunoId, nomeAluno, observacao }) => {
  const [resultado, setResultado] = useState(null);
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);
  const [complemento, setComplemento] = useState('');
  const [refinamentos, setRefinamentos] = useState(0);
  const [salvos, setSalvos] = useState({});
  const [salvando, setSalvando] = useState(null);

  const pesquisar = useCallback(
    async (textoComplemento) => {
      setCarregando(true);
      setErro('');
      try {
        const dados = await pesquisarEvidencias({
          alunoId: alunoId ?? null,
          tema: observacao || null,
          complemento: textoComplemento || null,
          limite: 5,
        });
        setResultado(dados);
      } catch (e) {
        setResultado(null);
        setErro(e.message);
      } finally {
        setCarregando(false);
      }
    },
    [alunoId, observacao],
  );

  useEffect(() => {
    if (isOpen) {
      setResultado(null);
      setComplemento('');
      setRefinamentos(0);
      setSalvos({});
      pesquisar(null);
    }
  }, [isOpen, pesquisar]);

  if (!isOpen) return null;

  const refinar = () => {
    const texto = complemento.trim();
    if (!texto || refinamentos >= MAX_REFINAMENTOS || carregando) return;
    setRefinamentos((n) => n + 1);
    pesquisar(texto);
  };

  const salvar = async (estudo) => {
    if (!alunoId) return;
    setSalvando(estudo.link);
    try {
      await saudeApi.salvarEvidencia(alunoId, estudo);
      setSalvos((s) => ({ ...s, [estudo.link]: true }));
      toast.success('Estudo salvo no perfil do aluno.');
    } catch (e) {
      if (e?.response?.status === 400) setSalvos((s) => ({ ...s, [estudo.link]: true }));
      toast.error(mensagemDeErro(e, 'Não foi possível salvar o estudo.'));
    } finally {
      setSalvando(null);
    }
  };

  const tipoMensagem = resultado ? MENSAGEM_POR_STATUS[resultado.status] : null;

  return (
    <div className="oneia-modal-overlay" onClick={onBack}>
      <div
        className="oneia-modal-content"
        role="dialog"
        aria-label="Pesquisar evidências"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="oneia-modal-header">
          <button className="oneia-back-btn" onClick={onBack} title="Voltar para a aula">
            <FiArrowLeft size={18} />
          </button>
          <div className="oneia-header-info">
            <span className="oneia-header-badge">✨ Pesquisar evidências</span>
            <span className="oneia-header-subtitle">
              Estudos para <strong>{nomeAluno}</strong>
            </span>
          </div>
          <button className="oneia-close-top-btn" onClick={onClose} title="Fechar">
            <FiX size={18} />
          </button>
        </div>

        <div className="oneia-chat-body evidencias-corpo">
          {carregando && (
            <div className="evidencias-carregando" role="status">
              Pesquisando na base de evidências…
            </div>
          )}

          {!carregando && erro && (
            <div className="evidencias-mensagem erro" role="alert">
              {erro}
            </div>
          )}

          {!carregando && resultado && (
            <>
              <div className={`evidencias-mensagem ${tipoMensagem || 'ok'}`}>
                {resultado.mensagem}
                {resultado.termosUsados && (
                  <span className="evidencias-termos">
                    {' '}
                    Termos usados: {resultado.termosUsados}
                  </span>
                )}
              </div>

              {resultado.resumoIA && (
                <section>
                  <h4>Resumo</h4>
                  <p className="evidencias-resumo-ia">{resultado.resumoIA}</p>
                </section>
              )}

              {resultado.estudos?.length > 0 && (
                <section>
                  <h4>Estudos ({resultado.estudos.length})</h4>
                  <ul className="evidencias-lista">
                    {resultado.estudos.map((e) => (
                      <EstudoCard
                        key={e.link}
                        estudo={e}
                        onSalvar={alunoId ? salvar : null}
                        salvo={!!salvos[e.link]}
                        salvando={salvando === e.link}
                      />
                    ))}
                  </ul>
                </section>
              )}

              {resultado.sugestoesExercicios?.length > 0 && (
                <section>
                  <h4>Sugestões de exercícios</h4>
                  <ul className="evidencias-lista">
                    {resultado.sugestoesExercicios.map((s, i) => (
                      <SugestaoCard key={`${s.nome}-${i}`} sugestao={s} />
                    ))}
                  </ul>
                </section>
              )}

              {resultado.aviso && <p className="evidencias-aviso">{resultado.aviso}</p>}
            </>
          )}
        </div>

        <div className="oneia-chat-footer">
          {refinamentos >= MAX_REFINAMENTOS ? (
            <div className="oneia-limit-msg">
              Limite de {MAX_REFINAMENTOS} refinamentos atingido para esta consulta.
            </div>
          ) : (
            <div className="oneia-input-wrapper">
              <textarea
                className="oneia-input"
                placeholder="Refine a pesquisa (ex.: foco em fortalecimento do core)"
                value={complemento}
                onChange={(e) => setComplemento(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    refinar();
                  }
                }}
                disabled={carregando}
                rows={1}
              />
              <button
                className="oneia-send-btn"
                onClick={refinar}
                disabled={!complemento.trim() || carregando}
                title="Pesquisar de novo"
              >
                <FiSearch size={16} />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default OneIAModal;
