import swaggerJsdoc from 'swagger-jsdoc';

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Helpy API',
      version: '1.0.0',
      description: 'API documentation for Helpy - A community help platform',
      contact: {
        name: 'Helpy Team',
        email: 'support@helpy.com'
      },
      license: {
        name: 'MIT',
        url: 'https://opensource.org/licenses/MIT'
      }
    },
    servers: [
      {
        url: 'http://localhost:3000/api/v1',
        description: 'Development server'
      }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT'
        }
      },
      schemas: {
        User: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            name: { type: 'string' },
            email: { type: 'string', format: 'email' },
            phone: { type: 'string' },
            helpWay: { type: 'string' },
            photoLink: { type: 'string' },
            timesHelped: { type: 'number' },
            timesGotHelped: { type: 'number' },
            latitude: { type: 'number' },
            longitude: { type: 'number' },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' }
          }
        },
        Reputation: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            userId: { type: 'string', format: 'uuid' },
            positive: { type: 'number' },
            negative: { type: 'number' },
            total: { type: 'number' },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' }
          }
        },
        Request: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            message: { type: 'string' },
            status: { 
              type: 'string', 
              enum: ['pending', 'accepted', 'rejected', 'completed', 'cancelled'] 
            },
            requesterId: { type: 'string', format: 'uuid' },
            requesterName: { type: 'string' },
            requesterPhotoLink: { type: 'string' },
            helperId: { type: 'string', format: 'uuid' },
            helperName: { type: 'string' },
            helperPhotoLink: { type: 'string' },
            latitude: { type: 'number' },
            longitude: { type: 'number' },
            locationAddress: { type: 'string' },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' }
          }
        },
        Conversation: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            requestId: { type: 'string', format: 'uuid' },
            user1Id: { type: 'string', format: 'uuid' },
            user1Name: { type: 'string' },
            user1PhotoLink: { type: 'string' },
            user2Id: { type: 'string', format: 'uuid' },
            user2Name: { type: 'string' },
            user2PhotoLink: { type: 'string' },
            status: { 
              type: 'string', 
              enum: ['active', 'archived', 'blocked'] 
            },
            lastMessageAt: { type: 'string', format: 'date-time' },
            unreadCount: { type: 'number' },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' }
          }
        },
        Message: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            conversationId: { type: 'string', format: 'uuid' },
            senderId: { type: 'string', format: 'uuid' },
            senderName: { type: 'string' },
            senderPhotoLink: { type: 'string' },
            type: { 
              type: 'string', 
              enum: ['text', 'image', 'location', 'system'] 
            },
            content: { type: 'string' },
            imageUrl: { type: 'string' },
            latitude: { type: 'number' },
            longitude: { type: 'number' },
            isRead: { type: 'boolean' },
            readAt: { type: 'string', format: 'date-time' },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' }
          }
        },
        Error: {
          type: 'object',
          properties: {
            message: { type: 'string' },
            status: { type: 'number' }
          }
        }
      }
    },
    security: [
      {
        bearerAuth: []
      }
    ]
  },
  apis: [
    './src/controllers/**/*.ts',
    './src/database/DTO/*.ts'
  ]
};

const specs = swaggerJsdoc(options);

export default specs;








