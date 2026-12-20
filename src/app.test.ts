import { describe, expect, test } from 'vitest';

import { z } from 'zod';

import { createApp } from './app';

const ORIGIN = 'https://calls.example';

const createResponseSchema = z.object({ result: z.object({ roomId: z.string() }) });

const callMethod = (method: string, params: unknown[]) =>
  createApp(ORIGIN).request('/call', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: ORIGIN },
    body: JSON.stringify({ method, params }),
  });

describe('app', () => {
  describe('when a room method is called over http', () => {
    test('creates a room and joins it', async () => {
      const createResponse = await callMethod('room.create', []);
      const { result } = createResponseSchema.parse(await createResponse.json());

      const joinResponse = await callMethod('room.join', [{ roomId: result.roomId, username: 'alice' }]);

      expect(createResponse.status).toBe(200);
      expect(await joinResponse.json()).toEqual({ result: { status: 'joined', members: ['alice'] } });
    });

    test('allows the configured origin', async () => {
      const response = await callMethod('room.create', []);

      expect(response.headers.get('Access-Control-Allow-Origin')).toBe(ORIGIN);
    });
  });

  describe('when the call is invalid', () => {
    test('invalid params return 400 with an error', async () => {
      const response = await callMethod('room.join', [{ roomId: 'nope', username: 'alice' }]);

      expect(response.status).toBe(400);
      expect(await response.json()).toHaveProperty('error');
    });

    test('an unknown method returns 404', async () => {
      const response = await callMethod('room.destroy', []);

      expect(response.status).toBe(404);
    });
  });

  describe('when the browser sends a preflight request', () => {
    test('allows posting JSON from the configured origin', async () => {
      const response = await createApp(ORIGIN).request('/call', {
        method: 'OPTIONS',
        headers: {
          Origin: ORIGIN,
          'Access-Control-Request-Method': 'POST',
          'Access-Control-Request-Headers': 'content-type',
        },
      });

      expect(response.status).toBe(204);
      expect(response.headers.get('Access-Control-Allow-Origin')).toBe(ORIGIN);
      expect(response.headers.get('Access-Control-Allow-Headers')).toContain('Content-Type');
    });
  });

  describe('when the frontend asks for the rpc types', () => {
    test('returns a zip archive', async () => {
      const response = await createApp(ORIGIN).request('/types');

      expect(response.status).toBe(200);
      expect(response.headers.get('Content-Type')).toBe('application/zip');
      expect((await response.arrayBuffer()).byteLength).toBeGreaterThan(0);
    }, 30_000);
  });
});
