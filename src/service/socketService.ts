import { Server as SocketIOServer } from 'socket.io';
import { Server as HTTPServer } from 'http';
import jwt from 'jsonwebtoken';

interface ConnectedUser {
  userId: string;
  socketId: string;
  email: string;
}

export default class SocketService {
  private io: SocketIOServer;
  private connectedUsers: Map<string, ConnectedUser> = new Map();

  constructor(server: HTTPServer) {
    this.io = new SocketIOServer(server, {
      cors: {
        origin: "*",
        methods: ["GET", "POST"]
      }
    });

    this.setupSocketHandlers();
  }

  private setupSocketHandlers() {
    this.io.use(async (socket, next) => {
      try {
        const token = socket.handshake.auth.token;
        if (!token) {
          return next(new Error('Authentication error'));
        }

        const secret = process.env.JWT_SECRET;
        if (!secret) {
          return next(new Error('JWT secret not configured'));
        }

        const decoded = jwt.verify(token, secret) as any;
        socket.data.userId = decoded.id;
        socket.data.email = decoded.email;
        next();
      } catch (error) {
        next(new Error('Authentication error'));
      }
    });

    this.io.on('connection', (socket) => {
      console.log(`[+] Socket: User connected: ${socket.data.userId}`);

      // Store connected user
      this.connectedUsers.set(socket.data.userId, {
        userId: socket.data.userId,
        socketId: socket.id,
        email: socket.data.email
      });

      // Join user to their personal room
      socket.join(`user_${socket.data.userId}`);

      socket.on('disconnect', () => {
        console.log(`[+] Socket: User disconnected: ${socket.data.userId}`);
        this.connectedUsers.delete(socket.data.userId);
      });

      socket.on('join_conversation', (conversationId: string) => {
        socket.join(`conversation_${conversationId}`);
        console.log(`[+] Socket: User ${socket.data.userId} joined conversation ${conversationId}`);
      });

      socket.on('leave_conversation', (conversationId: string) => {
        socket.leave(`conversation_${conversationId}`);
        console.log(`[+] Socket: User ${socket.data.userId} left conversation ${conversationId}`);
      });
    });
  }

  // Send message to specific user
  public sendMessageToUser(userId: string, messageData: any) {
    const user = this.connectedUsers.get(userId);
    if (user) {
      this.io.to(`user_${userId}`).emit('new_message', messageData);
      console.log(`[+] Socket: Message sent to user ${userId}`);
    }
  }

  // Send message to conversation
  public sendMessageToConversation(conversationId: string, messageData: any) {
    this.io.to(`conversation_${conversationId}`).emit('new_message', messageData);
    console.log(`[+] Socket: Message sent to conversation ${conversationId}`);
  }

  // Send notification to user
  public sendNotificationToUser(userId: string, notificationData: any) {
    const user = this.connectedUsers.get(userId);
    if (user) {
      this.io.to(`user_${userId}`).emit('new_notification', notificationData);
      console.log(`[+] Socket: Notification sent to user ${userId}`);
    }
  }

  // Check if user is online
  public isUserOnline(userId: string): boolean {
    return this.connectedUsers.has(userId);
  }

  // Get all online users
  public getOnlineUsers(): string[] {
    return Array.from(this.connectedUsers.keys());
  }
}
