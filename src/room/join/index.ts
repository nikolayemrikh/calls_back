import { roomStore } from '../../services/roomStore';
import { roomMemberSchema } from '../schema';
import { TJoinRoomParams, TJoinRoomResponse } from './types';

export const join = async (params: TJoinRoomParams): Promise<TJoinRoomResponse> => {
  const { roomId, username } = await roomMemberSchema.parseAsync(params);
  const members = roomStore.join(roomId, username);
  return members ? { status: 'joined', members } : { status: 'not-found' };
};
