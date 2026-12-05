import { createApp } from './app';

const port = Number(process.env.PORT ?? 8787);
const app = createApp();

const server = app.listen(port, () => {
  console.log(`NeuroFont API listening on http://localhost:${port}`);
  console.log(`OpenAPI docs: http://localhost:${port}/docs`);
});

function shutdown(signal: string) {
  console.log(`\n${signal} received — closing server.`);
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(1), 5_000).unref();
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
