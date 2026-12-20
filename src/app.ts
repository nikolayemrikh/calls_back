import { resolve } from 'node:path';
import { createRPCServer } from '@nikolayemrikh/rpc-ts-server';
import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { rpcMethods } from './rpc';

export const createApp = (allowedOrigin: string): Hono => {
  const app = new Hono();

  app.use(
    '*',
    cors({
      origin: allowedOrigin,
      allowMethods: ['GET', 'POST', 'OPTIONS'],
      allowHeaders: ['Content-Type'],
      maxAge: 600,
    })
  );

  app.get('/health', (c) => c.json({ status: 'ok' }));

  const rootDir = resolve(__dirname, '..');
  createRPCServer(resolve(rootDir, 'tsconfig.json'), rootDir, resolve(rootDir, 'src/rpc.ts'), app, rpcMethods);

  return app;
};
