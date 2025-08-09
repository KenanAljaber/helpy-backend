import { IServiceOptions } from "../config/interfaces/iServiceOptions";
import SequelizeRepository from "../config/sequelizeRepository";
import { IMessageDTO } from "../database/DTO/IuserDTOs";
import MessageRepository from "../database/repository/messageRepository";
import UserRepository from "../database/repository/userRepository";
import ConversationRepository from "../database/repository/conversationRepository";
import ErrorWithMessage from "../errors/errorWithMessage";

export default class MessageService {
  options: IServiceOptions;
  constructor(options: IServiceOptions) {
    this.options = options;
  }

  async sendMessage(data: IMessageDTO) {
    const transaction = await SequelizeRepository.getTransaction(this.options);
    try {
      // Check if sender exists
      const sender = await UserRepository.findById(data.senderId, this.options);
      if (!sender) {
        throw new ErrorWithMessage("Sender not found", 404);
      }

      // Check if conversation exists
      const conversation = await ConversationRepository.findById(
        data.conversationId,
        this.options
      );
      if (!conversation) {
        throw new ErrorWithMessage("Conversation not found", 404);
      }

      // Check if sender is part of the conversation
      if (conversation.user1Id !== data.senderId && conversation.user2Id !== data.senderId) {
        throw new ErrorWithMessage("Not authorized to send message to this conversation", 403);
      }

      // Check if conversation is active
      if (conversation.status !== "active") {
        throw new ErrorWithMessage("Cannot send message to inactive conversation", 400);
      }

      // Validate message content based on type
      if (!this.isValidMessageContent(data.type, data.content, data.imageUrl, data.latitude, data.longitude)) {
        throw new ErrorWithMessage("Invalid message content for the specified type", 400);
      }

      // Clean the data to remove empty ID fields
      const cleanData = { ...data };
      if (cleanData.id === '' || cleanData.id === null || cleanData.id === undefined) {
        delete cleanData.id;
      }

      const message = await MessageRepository.create(cleanData, this.options);

      // Update conversation's last message timestamp
      await ConversationRepository.updateLastMessage(
        data.conversationId,
        new Date(),
        this.options
      );

      // Note: We're not incrementing the unread count here anymore
      // The unread count will be calculated dynamically in getConversationsByUserId
      // based on the actual unread messages for each user

      await SequelizeRepository.commitTransaction(this.options);
      return message;
    } catch (error) {
      await SequelizeRepository.rollbackTransaction(this.options);
      throw error;
    }
  }

  private isValidMessageContent(
    type: string,
    content: string,
    imageUrl?: string,
    latitude?: number,
    longitude?: number
  ): boolean {
    switch (type) {
      case "text":
        return Boolean(content && content.trim().length > 0);
      case "image":
        return Boolean(imageUrl && imageUrl.trim().length > 0);
      case "location":
        return latitude !== undefined && longitude !== undefined;
      case "system":
        return Boolean(content && content.trim().length > 0);
      default:
        return false;
    }
  }

  async getMessageById(id: string, userId: string) {
    const transaction = await SequelizeRepository.getTransaction(this.options);
    try {
      const message = await MessageRepository.findById(id, this.options);
      if (!message) {
        throw new ErrorWithMessage("Message not found", 404);
      }

      // Check if user is part of the conversation
      const conversation = await ConversationRepository.findById(
        message.conversationId,
        this.options
      );
      if (!conversation) {
        throw new ErrorWithMessage("Conversation not found", 404);
      }

      if (conversation.user1Id !== userId && conversation.user2Id !== userId) {
        throw new ErrorWithMessage("Not authorized to access this message", 403);
      }

      await SequelizeRepository.commitTransaction(this.options);
      return message;
    } catch (error) {
      await SequelizeRepository.rollbackTransaction(this.options);
      throw error;
    }
  }

  async getMessagesByConversationId(
    conversationId: string,
    userId: string,
    offset: number = 0,
    limit: number = 50
  ) {
    const transaction = await SequelizeRepository.getTransaction(this.options);
    try {
      // Check if user is part of the conversation
      const conversation = await ConversationRepository.findById(
        conversationId,
        this.options
      );
      if (!conversation) {
        throw new ErrorWithMessage("Conversation not found", 404);
      }

      if (conversation.user1Id !== userId && conversation.user2Id !== userId) {
        throw new ErrorWithMessage("Not authorized to access this conversation", 403);
      }

      const messages = await MessageRepository.findByConversationIdPaginated(
        conversationId,
        offset,
        limit,
        this.options
      );

      await SequelizeRepository.commitTransaction(this.options);
      // Return just the rows array for the frontend
      return messages.rows || messages;
    } catch (error) {
      await SequelizeRepository.rollbackTransaction(this.options);
      throw error;
    }
  }

  async getUnreadMessages(userId: string) {
    const transaction = await SequelizeRepository.getTransaction(this.options);
    try {
      const messages = await MessageRepository.findUnreadByUserId(
        userId,
        this.options
      );
      await SequelizeRepository.commitTransaction(this.options);
      return messages;
    } catch (error) {
      await SequelizeRepository.rollbackTransaction(this.options);
      throw error;
    }
  }

  async markMessageAsRead(id: string, userId: string) {
    const transaction = await SequelizeRepository.getTransaction(this.options);
    try {
      const message = await MessageRepository.findById(id, this.options);
      if (!message) {
        throw new ErrorWithMessage("Message not found", 404);
      }

      // Check if user is part of the conversation
      const conversation = await ConversationRepository.findById(
        message.conversationId,
        this.options
      );
      if (!conversation) {
        throw new ErrorWithMessage("Conversation not found", 404);
      }

      if (conversation.user1Id !== userId && conversation.user2Id !== userId) {
        throw new ErrorWithMessage("Not authorized to access this message", 403);
      }

      // Can only mark messages from other users as read
      if (message.senderId === userId) {
        throw new ErrorWithMessage("Cannot mark your own message as read", 400);
      }

      const updatedMessage = await MessageRepository.markAsRead(id, this.options);
      await SequelizeRepository.commitTransaction(this.options);
      return updatedMessage;
    } catch (error) {
      await SequelizeRepository.rollbackTransaction(this.options);
      throw error;
    }
  }

  async markAllMessagesAsRead(conversationId: string, userId: string) {
    const transaction = await SequelizeRepository.getTransaction(this.options);
    try {
      // Check if user is part of the conversation
      const conversation = await ConversationRepository.findById(
        conversationId,
        this.options
      );
      if (!conversation) {
        throw new ErrorWithMessage("Conversation not found", 404);
      }

      if (conversation.user1Id !== userId && conversation.user2Id !== userId) {
        throw new ErrorWithMessage("Not authorized to access this conversation", 403);
      }

      const updatedMessages = await MessageRepository.markAllAsRead(
        conversationId,
        userId,
        this.options
      );

      // Reset unread count for the conversation
      await ConversationRepository.resetUnreadCount(conversationId, this.options);

      await SequelizeRepository.commitTransaction(this.options);
      return updatedMessages;
    } catch (error) {
      await SequelizeRepository.rollbackTransaction(this.options);
      throw error;
    }
  }

  async updateMessage(id: string, data: Partial<IMessageDTO>, userId: string) {
    const transaction = await SequelizeRepository.getTransaction(this.options);
    try {
      const message = await MessageRepository.findById(id, this.options);
      if (!message) {
        throw new ErrorWithMessage("Message not found", 404);
      }

      // Only sender can update their own message
      if (message.senderId !== userId) {
        throw new ErrorWithMessage("Not authorized to update this message", 403);
      }

      // Can only update text messages
      if (message.type !== "text") {
        throw new ErrorWithMessage("Can only update text messages", 400);
      }

      const updatedMessage = await MessageRepository.update(id, data, this.options);
      await SequelizeRepository.commitTransaction(this.options);
      return updatedMessage;
    } catch (error) {
      await SequelizeRepository.rollbackTransaction(this.options);
      throw error;
    }
  }

  async deleteMessage(id: string, userId: string) {
    const transaction = await SequelizeRepository.getTransaction(this.options);
    try {
      const message = await MessageRepository.findById(id, this.options);
      if (!message) {
        throw new ErrorWithMessage("Message not found", 404);
      }

      // Only sender can delete their own message
      if (message.senderId !== userId) {
        throw new ErrorWithMessage("Not authorized to delete this message", 403);
      }

      const deletedMessage = await MessageRepository.delete(id, this.options);
      await SequelizeRepository.commitTransaction(this.options);
      return deletedMessage;
    } catch (error) {
      await SequelizeRepository.rollbackTransaction(this.options);
      throw error;
    }
  }

  async searchMessages(query: string, userId: string) {
    const transaction = await SequelizeRepository.getTransaction(this.options);
    try {
      const messages = await MessageRepository.searchMessages(
        query,
        userId,
        this.options
      );
      await SequelizeRepository.commitTransaction(this.options);
      return messages;
    } catch (error) {
      await SequelizeRepository.rollbackTransaction(this.options);
      throw error;
    }
  }

  async getMessagesByType(type: string, userId: string) {
    const transaction = await SequelizeRepository.getTransaction(this.options);
    try {
      const messages = await MessageRepository.findByType(type, this.options);
      
      // Filter messages to only include those from user's conversations
      const userConversations = await ConversationRepository.findByUserId(
        userId,
        this.options
      );
      const userConversationIds = userConversations.map((conv: any) => conv.id);
      
      const filteredMessages = messages.filter((message: any) =>
        userConversationIds.includes(message.conversationId)
      );

      await SequelizeRepository.commitTransaction(this.options);
      return filteredMessages;
    } catch (error) {
      await SequelizeRepository.rollbackTransaction(this.options);
      throw error;
    }
  }

  async getMessageStats(userId: string) {
    const transaction = await SequelizeRepository.getTransaction(this.options);
    try {
      const stats = await MessageRepository.getMessageStats(userId, this.options);
      await SequelizeRepository.commitTransaction(this.options);
      return stats;
    } catch (error) {
      await SequelizeRepository.rollbackTransaction(this.options);
      throw error;
    }
  }

  async getLastMessageByConversationId(conversationId: string, userId: string) {
    const transaction = await SequelizeRepository.getTransaction(this.options);
    try {
      // Check if user is part of the conversation
      const conversation = await ConversationRepository.findById(
        conversationId,
        this.options
      );
      if (!conversation) {
        throw new ErrorWithMessage("Conversation not found", 404);
      }

      if (conversation.user1Id !== userId && conversation.user2Id !== userId) {
        throw new ErrorWithMessage("Not authorized to access this conversation", 403);
      }

      const message = await MessageRepository.getLastMessageByConversationId(
        conversationId,
        this.options
      );
      await SequelizeRepository.commitTransaction(this.options);
      return message;
    } catch (error) {
      await SequelizeRepository.rollbackTransaction(this.options);
      throw error;
    }
  }
}
