import { v4 as uuidv4 } from 'uuid';

interface MessageData {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  senderPhotoLink?: string;
  type: 'text' | 'image' | 'location' | 'system';
  content: string;
  imageUrl?: string;
  latitude?: number;
  longitude?: number;
  isRead: boolean;
  readAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

class MessageSeeder {
  private database: any;

  constructor(database: any) {
    this.database = database;
  }

  async seed() {
    try {
      // Check if messages already exist
      const existingMessages = await this.database.message.count();
      if (existingMessages > 0) {
        console.log('⚠️  Messages already exist, skipping message seeding');
        return;
      }

      // Get all conversations
      const conversations = await this.database.conversation.findAll();

      if (conversations.length === 0) {
        console.log('⚠️  No conversations found, skipping message seeding');
        return;
      }

      const textMessages = [
        "Hi! I saw your request and I'd be happy to help!",
        "Thanks for reaching out! When would you like to meet?",
        "I'm available this weekend if that works for you",
        "That sounds perfect! What time works best for you?",
        "I'll bring my tools with me",
        "Great! I'm looking forward to helping you",
        "Do you have any specific requirements or preferences?",
        "I can definitely help with that",
        "Let me know if you need any clarification",
        "I'm on my way, should be there in about 15 minutes",
        "Thanks so much for your help!",
        "You're welcome! It was my pleasure",
        "Everything worked out perfectly",
        "I'm glad I could help!",
        "Feel free to reach out if you need anything else",
        "I'll send you the details shortly",
        "That's exactly what I was looking for",
        "I appreciate your patience",
        "Let's meet at the location you mentioned",
        "I have some experience with this type of project"
      ];

      const systemMessages = [
        "Request accepted",
        "Request completed",
        "Meeting scheduled",
        "Location shared",
        "Payment completed"
      ];

      const messages: MessageData[] = [];

      for (const conversation of conversations) {
        // Generate 3-8 messages per conversation
        const messageCount = Math.floor(Math.random() * 6) + 3;
        const conversationStartTime = new Date(conversation.createdAt);
        
        for (let i = 0; i < messageCount; i++) {
          const isSystemMessage = i === 0; // First message is usually a system message
          const type: 'text' | 'image' | 'location' | 'system' = isSystemMessage ? 'system' : 'text';
          
          let content = '';
          if (isSystemMessage) {
            content = systemMessages[Math.floor(Math.random() * systemMessages.length)];
          } else {
            content = textMessages[Math.floor(Math.random() * textMessages.length)];
          }

          // Alternate between user1 and user2 (except for system messages)
          const senderId = isSystemMessage ? conversation.user1Id : 
            (i % 2 === 0 ? conversation.user1Id : conversation.user2Id);
          const senderName = isSystemMessage ? conversation.user1Name :
            (i % 2 === 0 ? conversation.user1Name : conversation.user2Name);
          const senderPhotoLink = isSystemMessage ? conversation.user1PhotoLink :
            (i % 2 === 0 ? conversation.user1PhotoLink : conversation.user2PhotoLink);

          const messageTime = new Date(conversationStartTime.getTime() + (i * 30 * 60 * 1000)); // 30 minutes apart
          const isRead = Math.random() > 0.3; // 70% chance of being read
          const readAt = isRead ? new Date(messageTime.getTime() + Math.random() * 5 * 60 * 1000) : undefined;

          const message: MessageData = {
            id: uuidv4(),
            conversationId: conversation.id,
            senderId,
            senderName,
            senderPhotoLink,
            type,
            content,
            isRead,
            readAt,
            createdAt: messageTime,
            updatedAt: messageTime
          };

          messages.push(message);
        }
      }

      // Insert messages
      for (const message of messages) {
        await this.database.message.create(message);
      }

      console.log(`✅ Created ${messages.length} messages`);
    } catch (error) {
      console.error('❌ Error seeding messages:', error);
      throw error;
    }
  }
}

export default MessageSeeder;
