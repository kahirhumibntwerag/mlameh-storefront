import { loadEnv, type Plugin } from 'vite';
import { handleTryOn } from './tryOn.ts';

export function tryOnPlugin(): Plugin {
  return {
    name: 'mlameh-try-on',
    apply: 'serve',
    configureServer(server) {
      const { envDir, mode, publicDir, root } = server.config;
      const apiKey = (process.env.FASHN_API_KEY ?? loadEnv(mode, envDir, 'FASHN_API_KEY').FASHN_API_KEY)?.trim();
      server.middlewares.use((request, response, next) => {
        if (request.url?.split('?')[0] !== '/api/try-on') return next();
        void handleTryOn(request, response, { apiKey, publicDir, root, runtime: 'local' });
      });
    },
  };
}
