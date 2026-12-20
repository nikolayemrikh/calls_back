import { IRoomMemberParams } from '../types';

export type TLeaveRoomParams = IRoomMemberParams;

export interface ILeaveRoomLeftResponse {
  status: 'left';
}

export interface ILeaveRoomNotFoundResponse {
  status: 'not-found';
}

export type TLeaveRoomResponse = ILeaveRoomLeftResponse | ILeaveRoomNotFoundResponse;
