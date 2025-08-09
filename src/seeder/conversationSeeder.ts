import { v4 as uuidv4 } from 'uuid';

interface ConversationData {
  id: string;
  requestId: string;
  user1Id: string;
  user1Name: string;
  user1PhotoLink?: string;
  user2Id: string;
  user2Name: string;
  user2PhotoLink?: string;
  status: 'active' | 'archived' | 'blocked';
  lastMessageAt?: Date;
  unreadCount: number;
  createdAt: Date;
  updatedAt: Date;
}

class ConversationSeeder {
  private database: any;

  constructor(database: any) {
    this.database = database;
  }

  async seed() {
    try {
      // Check if conversations already exist
      const existingConversations = await this.database.conversation.count();
      if (existingConversations > 0) {
        console.log('⚠️  Conversations already exist, skipping conversation seeding');
        return;
      }

      // Get accepted and completed requests
      const requests = await this.database.request.findAll({
        where: {
          status: ['accepted', 'completed']
        }
      });

      if (requests.length === 0) {
        console.log('⚠️  No accepted/completed requests found, skipping conversation seeding');
        return;
      }

      const conversations: ConversationData[] = [];

      for (const request of requests) {
        const status: 'active' | 'archived' | 'blocked' = request.status === 'completed' ? 'archived' : 'active';
        const lastMessageAt = new Date(request.createdAt.getTime() + Math.random() * 7 * 24 * 60 * 60 * 1000);
        const unreadCount = Math.floor(Math.random() * 5); // 0-4 unread messages

        const conversation: ConversationData = {
          id: uuidv4(),
          requestId: request.id,
          user1Id: request.requesterId,
          user1Name: request.requesterName,
          user1PhotoLink: request.requesterPhotoLink,
          user2Id: request.helperId,
          user2Name: request.helperName,
          user2PhotoLink: request.helperPhotoLink,
          status,
          lastMessageAt,
          unreadCount,
          createdAt: request.createdAt,
          updatedAt: request.updatedAt
        };

        conversations.push(conversation);
      }

      // Insert conversations
      for (const conversation of conversations) {
        await this.database.conversation.create(conversation);
      }

      console.log(`✅ Created ${conversations.length} conversations`);
    } catch (error) {
      console.error('❌ Error seeding conversations:', error);
      throw error;
    }
  }
}

export default ConversationSeeder;
