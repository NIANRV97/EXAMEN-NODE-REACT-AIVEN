import cors from 'cors';
import express from 'express';
import { activityRoutes } from './presentation/routes/activity.routes.js';
import { openApiDocument, swaggerHtml } from './presentation/docs/openapi.js';
import { errorHandler } from './presentation/middlewares/errorHandler.js';

export const app = express();

app.use(cors({ origin: process.env.CORS_ORIGIN ?? '*' }));
app.use(express.json());

app.get('/health', (_request, response) => {
  response.json({ status: 'ok' });
});

app.get('/api-docs.json', (_request, response) => {
  response.json(openApiDocument);
});

app.get('/api-docs', (_request, response) => {
  response.type('html').send(swaggerHtml);
});

app.use('/api/activities', activityRoutes);
app.use(errorHandler);
