import { z } from 'zod';
import { IRoomMemberParams } from './types';

export const roomMemberSchema: z.ZodType<IRoomMemberParams, z.ZodTypeDef, IRoomMemberParams> = z.object({
  roomId: z.string().uuid(),
  username: z.string().trim().min(1).max(128),
});
