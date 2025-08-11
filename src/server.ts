import express from 'express';
import bodyParser from 'body-parser';
import dotenv from 'dotenv';
import swaggerUi from 'swagger-ui-express';
import cors from 'cors';
import { createServer } from 'http';
import routes from './controllers/index';
import models from './database';
import databaseMiddleware from './middleware/databaseMiddleware';
import swaggerSpecs from './config/swagger';
import SocketService from './service/socketService';
// Add this import
import { dbDebugMiddleware, slowOperationTracker } from './middleware/dbDebugMiddleware';

dotenv.config({path:".env"});

const app = express();
const server = createServer(app);
const router = express.Router();

// CORS configuration
app.use(cors());

// Body parser middleware
app.use(bodyParser.json({ limit: '10mb' }));
app.use(bodyParser.urlencoded({ extended: true, limit: '10mb' }));

// Add debug middleware BEFORE your routes (only in development)
// if (process.env.NODE_ENV === 'development' || process.env.DEBUG_LEVEL === 'verbose') {
//   app.use(dbDebugMiddleware);
//   app.use(slowOperationTracker);
// }

// Swagger documentation route
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpecs, {
  customCss: '.swagger-ui .topbar { display: none }',
  customSiteTitle: 'Helpy API Documentation'
}));

app.use(databaseMiddleware);
routes(router);


app.use('/api/v1', router);

// Initialize WebSocket service
const socketService = new SocketService(server);

// Make socket service available globally
(global as any).socketService = socketService;

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`WebSocket server initialized`);
  console.log(`API Documentation available at: http://localhost:${PORT}/api-docs`);
  models().then(async (res) => {
    console.log("✅ DATABASE CONNECTED");
    
    // Log pool status every 30 seconds (only in debug mode)
    if (process.env.DEBUG_LEVEL === 'verbose') {
      const { logPoolStatus } = await import('./middleware/dbDebugMiddleware');
      setInterval(() => {
        logPoolStatus(res.sequelize);
      }, 30000);
    }
});

});