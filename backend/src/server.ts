import dotenv from 'dotenv';
import { createApp } from './app';
import { parseAllowedOrigins } from './config/cors';
import { log } from './utils/logger';

dotenv.config();

const DEFAULT_PORT = 4000;
const port = Number(process.env.PORT) || DEFAULT_PORT;
const allowedOrigins = parseAllowedOrigins(process.env.ALLOWED_ORIGINS);
const app = createApp(allowedOrigins);

app.listen(port, () => {
  log('info', 'CORS Practice Backend started', {
    port,
    allowedOrigins,
  });
});
