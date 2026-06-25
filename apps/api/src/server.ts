import 'dotenv/config';
import { app } from './app.js';

const port = Number(process.env.PORT ?? 3000);

const server = app.listen(port, () => {
  console.log(`API running on port ${port}`);
});

// Capturar rechazos no manejados para no tumbar el proceso por fallos de Prisma/DB.
process.on('unhandledRejection', (reason) => {
  console.error('unhandledRejection:', reason);
});

process.on('uncaughtException', (error) => {
  console.error('uncaughtException:', error);
  // Cierre limpio para que el orquestador (Docker, PM2) pueda reiniciar.
  server.close(() => process.exit(1));
});

// Apagado limpio en señales de terminación.
const shutdown = (signal: NodeJS.Signals) => {
  console.log(`Recibida señal ${signal}, cerrando...`);
  server.close(() => process.exit(0));
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
