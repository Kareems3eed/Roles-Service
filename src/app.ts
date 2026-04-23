import express from 'express';
import cors from 'cors';
import swaggerUi from 'swagger-ui-express';
import { rolesRouter } from './routes/roles.routes';
import { swaggerSpec } from './config/swagger';
import { errorHandler } from './middlewares/errorHandler';

const app = express();

/**
 * @description Middlewares setup
 */
app.use(cors());
app.use(express.json());

/**
 * @description Swagger Documentation
 * ! Alert: Swagger must be mounted BEFORE the dynamic roles routes to prevent path swallowing.
 */
app.use('/api/roles/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

/**
 * @description Main API Routes
 */
app.use('/api/roles', rolesRouter);

/**
 * @description Global Error Handling
 */
app.use(errorHandler);

export default app;
