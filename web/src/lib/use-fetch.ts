import { useCallback, useEffect, useState } from 'react';
import { apiGet } from './api';

type Result<T> = { key: string; data: T | null; error: string | null };

/**
 * Busca dados da API e controla os estados de "carregando" e "erro".
 * Sempre que `path` muda (ex.: trocou o mês), busca de novo.
 * `reload()` força uma nova busca (ex.: depois de salvar algo).
 */
export function useFetch<T>(path: string) {
  const [version, setVersion] = useState(0);
  const [result, setResult] = useState<Result<T>>({ key: '', data: null, error: null });

  // Cada busca tem uma "chave". Enquanto a resposta guardada for de outra chave,
  // estamos carregando. Assim não precisamos de um estado "loading" separado.
  const key = `${path}#${version}`;

  useEffect(() => {
    // Se o path mudar antes da resposta chegar, ignoramos a resposta antiga
    let ignore = false;

    apiGet<T>(path)
      .then((data) => {
        if (!ignore) setResult({ key, data, error: null });
      })
      .catch((err: Error) => {
        // Mantém os dados anteriores na tela e mostra o erro
        if (!ignore) setResult((prev) => ({ key, data: prev.data, error: err.message }));
      });

    return () => {
      ignore = true;
    };
  }, [path, key]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);

  return {
    // Durante uma nova busca, os dados antigos continuam visíveis (evita a tela "piscar")
    data: result.data,
    error: result.key === key ? result.error : null,
    loading: result.key !== key,
    reload,
  };
}
