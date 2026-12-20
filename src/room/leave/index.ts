import { roomStore } from '../../services/roomStore';
import { roomMemberSchema } from '../schema';
import { TLeaveRoomParams, TLeaveRoomResponse } from './types';

export const leave = async (params: TLeaveRoomParams): Promise<TLeaveRoomResponse> => {
  const { roomId, username } = await roomMemberSchema.parseAsync(params);
  return roomStore.leave(roomId, username) ? { status: 'left' } : { status: 'not-found' };
};
