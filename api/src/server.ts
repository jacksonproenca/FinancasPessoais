import { app } from './app.js';
import { env } from './env.js';
import { prisma } from './lib/prisma.js';

const server = app.listen(env.PORT, () => {
  console.log(`API rodando em http://localhost:${env.PORT}`);
});

// Encerramento limpo: ao receber Ctrl+C (SIGINT) ou um pedido de parada (SIGTERM),
// para de aceitar novas requisições, termina as que estão em andamento
// e fecha a conexão com o banco antes de sair.
function shutdown(signal: string) {
  console.log(`${signal} recebido, encerrando a API...`);
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
