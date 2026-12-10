import { OAuth2Client } from 'google-auth-library';
import { env } from '../env.js';

const client = new OAuth2Client();

export type GoogleProfile = {
  googleId: string;
  email: string;
  emailVerified: boolean;
  name: string;
};

/**
 * Confere com o Google se o token (a "credential" que o botão do Google entrega ao site)
 * é verdadeiro: assinatura válida, não expirado e emitido para o NOSSO app (audience).
 * Devolve null se qualquer coisa estiver errada.
 */
export async function verifyGoogleToken(credential: string): Promise<GoogleProfile | null> {
  if (!env.GOOGLE_CLIENT_ID) return null;

  try {
    const ticket = await client.verifyIdToken({
      idToken: credential,
      audience: env.GOOGLE_CLIENT_ID,
    });
    const payload = ticket.getPayload();
    if (!payload?.sub || !payload.email) return null;

    return {
      googleId: payload.sub,
      email: payload.email.toLowerCase(),
      emailVerified: payload.email_verified === true,
      name: payload.name ?? payload.email.split('@')[0],
    };
  } catch {
    return null;
  }
}
