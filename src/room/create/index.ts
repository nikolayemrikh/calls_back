import { roomStore } from '../../services/roomStore';
import { ICreateRoomResponse } from './types';

export const create = async (): Promise<ICreateRoomResponse> => ({
  status: 'created',
  roomId: roomStore.createRoom(),
});
