import express from 'express';
import cors from 'cors';
import swaggerUi from 'swagger-ui-express';
import apiRouter from './routes/api';
import { swaggerSpec } from './config/swagger';
import { errorHandler } from './middleware/errorHandler';

const app = express();

app.use(cors());
app.use(express.json());

// Swagger Documentation Route
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Base API route
app.use('/api', apiRouter);

// Health Check Endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK', timestamp: new Date() });
});

// Catch-all route 404
app.use((req, res, next) => {
  res.status(404).json({ status: 'error', message: `Route ${req.originalUrl} not found.` });
});

// Global Error Handler
app.use(errorHandler);

export default app;
