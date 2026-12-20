import { describe, expect, test } from 'vitest';

import { create } from './create';
import { join } from './join';
import { leave } from './leave';

describe('room rpc methods', () => {
  describe('when a room is created and joined', () => {
    test('join returns the members of the room', async () => {
      const { roomId } = await create();

      await join({ roomId, username: 'alice' });

      expect(await join({ roomId, username: 'bob' })).toEqual({ status: 'joined', members: ['alice', 'bob'] });
    });

    test('leave removes the member', async () => {
      const { roomId } = await create();
      await join({ roomId, username: 'alice' });
      await join({ roomId, username: 'bob' });

      expect(await leave({ roomId, username: 'alice' })).toEqual({ status: 'left' });
      expect(await join({ roomId, username: 'bob' })).toEqual({ status: 'joined', members: ['bob'] });
    });

    test('the username is trimmed', async () => {
      const { roomId } = await create();

      expect(await join({ roomId, username: '  alice ' })).toEqual({ status: 'joined', members: ['alice'] });
    });
  });

  describe('when the room was never created', () => {
    test('join and leave report not-found', async () => {
      const roomId = '00000000-0000-4000-8000-000000000000';

      expect(await join({ roomId, username: 'alice' })).toEqual({ status: 'not-found' });
      expect(await leave({ roomId, username: 'alice' })).toEqual({ status: 'not-found' });
    });
  });

  describe('when the params are invalid', () => {
    test.each([
      { roomId: 'not-a-uuid', username: 'alice' },
      { roomId: '00000000-0000-4000-8000-000000000000', username: '   ' },
      { roomId: '00000000-0000-4000-8000-000000000000', username: 'a'.repeat(129) },
    ])('join rejects %o', async (params) => {
      await expect(join(params)).rejects.toThrow();
    });
  });
});
