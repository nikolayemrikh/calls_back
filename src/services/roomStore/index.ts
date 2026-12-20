import { v4 as uuid } from 'uuid';
import { EMPTY_ROOM_TTL_MS, MEMBER_TTL_MS } from './constants';

interface IRoom {
  lastActiveAt: number;
  memberLastSeenAt: Map<string, number>;
}

interface IRoomStoreOptions {
  now?: () => number;
  memberTtlMs?: number;
  emptyRoomTtlMs?: number;
}

export class RoomStore {
  private readonly rooms = new Map<string, IRoom>();
  private readonly now: () => number;
  private readonly memberTtlMs: number;
  private readonly emptyRoomTtlMs: number;

  constructor({
    now = Date.now,
    memberTtlMs = MEMBER_TTL_MS,
    emptyRoomTtlMs = EMPTY_ROOM_TTL_MS,
  }: IRoomStoreOptions = {}) {
    this.now = now;
    this.memberTtlMs = memberTtlMs;
    this.emptyRoomTtlMs = emptyRoomTtlMs;
  }

  createRoom(): string {
    this.pruneRooms();
    const roomId = uuid();
    this.rooms.set(roomId, { lastActiveAt: this.now(), memberLastSeenAt: new Map() });
    return roomId;
  }

  join(roomId: string, username: string): string[] | null {
    const room = this.getActiveRoom(roomId);
    if (!room) return null;
    const now = this.now();
    room.memberLastSeenAt.set(username, now);
    room.lastActiveAt = now;
    return [...room.memberLastSeenAt.keys()];
  }

  leave(roomId: string, username: string): boolean {
    const room = this.getActiveRoom(roomId);
    if (!room) return false;
    room.memberLastSeenAt.delete(username);
    room.lastActiveAt = this.now();
    return true;
  }

  members(roomId: string): string[] | null {
    const room = this.getActiveRoom(roomId);
    return room ? [...room.memberLastSeenAt.keys()] : null;
  }

  get roomCount(): number {
    this.pruneRooms();
    return this.rooms.size;
  }

  private getActiveRoom(roomId: string): IRoom | null {
    const room = this.rooms.get(roomId);
    if (!room) return null;
    this.pruneMembers(room);
    if (this.isExpired(room)) {
      this.rooms.delete(roomId);
      return null;
    }
    return room;
  }

  private pruneMembers(room: IRoom) {
    const now = this.now();
    for (const [username, lastSeenAt] of room.memberLastSeenAt) {
      if (now - lastSeenAt >= this.memberTtlMs) room.memberLastSeenAt.delete(username);
    }
  }

  private isExpired(room: IRoom): boolean {
    return room.memberLastSeenAt.size === 0 && this.now() - room.lastActiveAt >= this.emptyRoomTtlMs;
  }

  private pruneRooms() {
    for (const [roomId, room] of this.rooms) {
      this.pruneMembers(room);
      if (this.isExpired(room)) this.rooms.delete(roomId);
    }
  }
}

export const roomStore = new RoomStore();
