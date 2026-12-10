import { useEffect, useRef, useState } from 'react';
import { useAuth } from './auth-context';

// O "Client ID" do app no Google Cloud. Não é segredo: ele aparece no site de qualquer forma.
const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined;

// Tipos mínimos da biblioteca do Google que usamos (ela é carregada por <script>, sem npm)
type GoogleIdentity = {
  accounts: {
    id: {
      initialize: (options: {
        client_id: string;
        callback: (response: { credential: string }) => void;
      }) => void;
      renderButton: (element: HTMLElement, options: Record<string, unknown>) => void;
    };
  };
};

declare global {
  interface Window {
    google?: GoogleIdentity;
  }
}

const SCRIPT_URL = 'https://accounts.google.com/gsi/client';
let scriptPromise: Promise<GoogleIdentity> | null = null;

/** Carrega o script do Google uma única vez, mesmo que o botão apareça em várias telas. */
function loadGoogleScript(): Promise<GoogleIdentity> {
  scriptPromise ??= new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = SCRIPT_URL;
    script.async = true;
    script.onload = () => (window.google ? resolve(window.google) : reject(new Error()));
    script.onerror = () => {
      scriptPromise = null; // permite tentar de novo depois
      reject(new Error());
    };
    document.head.appendChild(script);
  });
  return scriptPromise;
}

/**
 * Botão "Continuar com o Google". Se o VITE_GOOGLE_CLIENT_ID não estiver configurado,
 * não mostra nada: o login por e-mail e senha continua funcionando normalmente.
 */
export function GoogleButton({ onError }: { onError: (message: string) => void }) {
  const { loginWithGoogle } = useAuth();
  const containerRef = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  // Guardamos as funções mais recentes num ref, para o callback do Google sempre usá-las
  const handlers = useRef({ loginWithGoogle, onError });
  useEffect(() => {
    handlers.current = { loginWithGoogle, onError };
  });

  useEffect(() => {
    if (!clientId) return;
    let cancelled = false;

    loadGoogleScript()
      .then((google) => {
        if (cancelled || !containerRef.current) return;
        google.accounts.id.initialize({
          client_id: clientId,
          // O Google chama esta função com o token depois que a pessoa escolhe a conta
          callback: ({ credential }) => {
            handlers.current
              .loginWithGoogle(credential)
              .catch((err: Error) => handlers.current.onError(err.message));
          },
        });
        google.accounts.id.renderButton(containerRef.current, {
          theme: 'outline',
          size: 'large',
          text: 'continue_with',
          shape: 'rectangular',
          locale: 'pt-BR',
          width: containerRef.current.offsetWidth,
        });
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  if (!clientId) return null;

  return (
    <div>
      <div className="my-5 flex items-center gap-3 text-xs text-slate-500">
        <span className="h-px flex-1 bg-slate-200" />
        ou
        <span className="h-px flex-1 bg-slate-200" />
      </div>
      {failed ? (
        <p className="text-center text-sm text-slate-500">
          Não foi possível carregar o login com Google. Verifique sua conexão.
        </p>
      ) : (
        // O Google desenha o botão oficial dentro desta div
        <div ref={containerRef} className="flex min-h-10 justify-center" />
      )}
    </div>
  );
}
