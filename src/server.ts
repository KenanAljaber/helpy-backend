import express from 'express';
import bodyParser from 'body-parser';
import dotenv from 'dotenv';
import swaggerUi from 'swagger-ui-express';
import cors from 'cors';
import routes from './controllers/index';
import models from './database';
import databaseMiddleware from './middleware/databaseMiddleware';
import swaggerSpecs from './config/swagger';

dotenv.config({path:".env"});

const app = express();
const router = express.Router();

// CORS configuration
app.use(cors());

// Body parser middleware
app.use(bodyParser.json({ limit: '10mb' }));
app.use(bodyParser.urlencoded({ extended: true, limit: '10mb' }));

// Swagger documentation route
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpecs, {
  customCss: '.swagger-ui .topbar { display: none }',
  customSiteTitle: 'Helpy API Documentation'
}));

app.use(databaseMiddleware);
routes(router);
models().then(async (res) => {
    // DATABASE CONNECTED
});

app.use('/api/v1', router);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`API Documentation available at: http://localhost:${PORT}/api-docs`);
});
