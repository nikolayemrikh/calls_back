import { create } from './room/create';
import { join } from './room/join';
import { leave } from './room/leave';

export const rpcMethods = {
  room: {
    create,
    join,
    leave,
  },
};

export type RpcMethods = typeof rpcMethods;
