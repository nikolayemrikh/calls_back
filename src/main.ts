import 'dotenv/config';
import { serve } from '@hono/node-server';
import { createApp } from './app';
import { ALLOWED_ORIGIN, HOSTNAME, PORT } from './env';

serve({ fetch: createApp(ALLOWED_ORIGIN).fetch, hostname: HOSTNAME, port: PORT });
