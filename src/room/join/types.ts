import { IRoomMemberParams } from '../types';

export type TJoinRoomParams = IRoomMemberParams;

export interface IJoinRoomJoinedResponse {
  status: 'joined';
  members: string[];
}

export interface IJoinRoomNotFoundResponse {
  status: 'not-found';
}

export type TJoinRoomResponse = IJoinRoomJoinedResponse | IJoinRoomNotFoundResponse;
