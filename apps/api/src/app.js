import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { corsOptions } from './config/cors.js';
import { API_PREFIX } from './config/constants.js';
import { env } from './config/env.js';
import { errorHandler } from './middlewares/errorHandler.js';
import { notFound } from './middlewares/notFound.js';
import { requestLogger } from './middlewares/requestLogger.js';
import routes from './routes/index.js';

// Hanya menyusun aplikasi Express (tanpa listen) supaya mudah diuji.
const app = express();

app.disable('x-powered-by');
if (env.TRUST_PROXY > 0) app.set('trust proxy', env.TRUST_PROXY);

app.use(requestLogger);
// Gambar upload dimuat dari origin frontend yang berbeda saat dev, jadi izinkan cross-origin
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors(corsOptions));
app.use(express.json({ limit: '100kb' }));
app.use(cookieParser());

// File upload (gambar menu/banner)
app.use('/uploads', express.static(env.uploadDir, { fallthrough: false, index: false }));

app.use(API_PREFIX, routes);

app.use(notFound);
app.use(errorHandler);

export default app;
