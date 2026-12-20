if (!process.env.ALLOWED_ORIGIN) throw new Error('ALLOWED_ORIGIN is not defined');
export const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN;
export const PORT = Number(process.env.PORT ?? 3000);
export const HOSTNAME = process.env.HOSTNAME;
