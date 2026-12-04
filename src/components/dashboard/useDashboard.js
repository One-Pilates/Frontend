import { useEffect, useState } from 'react';
import { mensagemDeErro } from '../../services/aluno';

/**
 * Carrega um dashboard: `carregar()` devolve a resposta do backend e `mapear` a converte.
 * Ignora respostas antigas quando a visão ou o filtro mudam antes de a anterior terminar.
 */
export function useDashboard(carregar, mapear, dependencias) {
  const [painel, setPainel] = useState(null);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState('');

  useEffect(() => {
    if (!carregar) {
      setPainel(null);
      setErro('');
      return undefined;
    }
    let ativo = true;
    setCarregando(true);
    setErro('');
    carregar()
      .then((data) => ativo && setPainel(mapear(data)))
      .catch((e) => {
        if (!ativo) return;
        setPainel(null);
        setErro(
          e?.response?.status === 403
            ? 'Você não tem permissão para ver este dashboard.'
            : mensagemDeErro(e, 'Não foi possível carregar o dashboard.'),
        );
      })
      .finally(() => ativo && setCarregando(false));
    return () => {
      ativo = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, dependencias);

  return { painel, carregando, erro };
}
