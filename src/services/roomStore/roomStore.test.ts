import { describe, expect, test } from 'vitest';

import { RoomStore } from '.';

const MEMBER_TTL_MS = 10_000;
const EMPTY_ROOM_TTL_MS = 60_000;

const createStore = () => {
  let currentTime = 0;
  const store = new RoomStore({
    now: () => currentTime,
    memberTtlMs: MEMBER_TTL_MS,
    emptyRoomTtlMs: EMPTY_ROOM_TTL_MS,
  });
  const advance = (ms: number) => {
    currentTime += ms;
  };
  return { store, advance };
};

describe('RoomStore', () => {
  describe('when a room is created', () => {
    test('returns a unique id for every room', () => {
      const { store } = createStore();

      expect(store.createRoom()).not.toBe(store.createRoom());
    });

    test('the room starts empty', () => {
      const { store } = createStore();

      expect(store.members(store.createRoom())).toEqual([]);
    });
  });

  describe('when members join', () => {
    test('lists everyone who joined', () => {
      const { store } = createStore();
      const roomId = store.createRoom();

      store.join(roomId, 'alice');

      expect(store.join(roomId, 'bob')).toEqual(['alice', 'bob']);
    });

    test('joining again does not duplicate the member', () => {
      const { store } = createStore();
      const roomId = store.createRoom();

      store.join(roomId, 'alice');

      expect(store.join(roomId, 'alice')).toEqual(['alice']);
    });

    test('members of different rooms do not see each other', () => {
      const { store } = createStore();
      const firstRoomId = store.createRoom();
      const secondRoomId = store.createRoom();

      store.join(firstRoomId, 'alice');

      expect(store.join(secondRoomId, 'bob')).toEqual(['bob']);
    });
  });

  describe('when the room does not exist', () => {
    test('join, leave and members report it as missing', () => {
      const { store } = createStore();
      const missingRoomId = '00000000-0000-4000-8000-000000000000';

      expect(store.join(missingRoomId, 'alice')).toBeNull();
      expect(store.leave(missingRoomId, 'alice')).toBe(false);
      expect(store.members(missingRoomId)).toBeNull();
    });
  });

  describe('when a member stops sending heartbeats', () => {
    test('they are removed once the member ttl passes', () => {
      const { store, advance } = createStore();
      const roomId = store.createRoom();
      store.join(roomId, 'alice');
      store.join(roomId, 'bob');

      advance(MEMBER_TTL_MS - 1);
      store.join(roomId, 'bob');
      advance(1);

      expect(store.members(roomId)).toEqual(['bob']);
    });

    test('a member who keeps sending heartbeats stays', () => {
      const { store, advance } = createStore();
      const roomId = store.createRoom();

      for (let beat = 0; beat < 10; beat += 1) {
        store.join(roomId, 'alice');
        advance(MEMBER_TTL_MS / 2);
      }

      expect(store.members(roomId)).toEqual(['alice']);
    });
  });

  describe('when a member leaves', () => {
    test('they are removed at once', () => {
      const { store } = createStore();
      const roomId = store.createRoom();
      store.join(roomId, 'alice');
      store.join(roomId, 'bob');

      expect(store.leave(roomId, 'alice')).toBe(true);
      expect(store.members(roomId)).toEqual(['bob']);
    });

    test('leaving twice is harmless', () => {
      const { store } = createStore();
      const roomId = store.createRoom();
      store.join(roomId, 'alice');
      store.leave(roomId, 'alice');

      expect(store.leave(roomId, 'alice')).toBe(true);
      expect(store.members(roomId)).toEqual([]);
    });
  });

  describe('when a room stays empty', () => {
    test('it is deleted after the empty room ttl', () => {
      const { store, advance } = createStore();
      const roomId = store.createRoom();

      advance(EMPTY_ROOM_TTL_MS);

      expect(store.members(roomId)).toBeNull();
      expect(store.roomCount).toBe(0);
    });

    test('the ttl counts from the moment the last member left', () => {
      const { store, advance } = createStore();
      const roomId = store.createRoom();
      advance(EMPTY_ROOM_TTL_MS - 1);
      store.join(roomId, 'alice');
      store.leave(roomId, 'alice');

      advance(EMPTY_ROOM_TTL_MS - 1);

      expect(store.members(roomId)).toEqual([]);
    });

    test('a room with members is never deleted', () => {
      const { store, advance } = createStore();
      const roomId = store.createRoom();

      for (let beat = 0; beat < 30; beat += 1) {
        store.join(roomId, 'alice');
        advance(EMPTY_ROOM_TTL_MS / 10);
      }

      expect(store.members(roomId)).toEqual(['alice']);
    });
  });
});
