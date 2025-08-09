import { IServiceOptions } from "../config/interfaces/iServiceOptions";
import SequelizeRepository from "../config/sequelizeRepository";
import { IConversationDTO } from "../database/DTO/IuserDTOs";
import ConversationRepository from "../database/repository/conversationRepository";
import UserRepository from "../database/repository/userRepository";
import RequestRepository from "../database/repository/requestRepository";
import MessageRepository from "../database/repository/messageRepository";
import ErrorWithMessage from "../errors/errorWithMessage";

export default class ConversationService {
  options: IServiceOptions;
  constructor(options: IServiceOptions) {
    this.options = options;
  }

  async createConversation(data: IConversationDTO) {
    const transaction = await SequelizeRepository.getTransaction(this.options);
    try {
      // Check if users exist
      const user1 = await UserRepository.findById(data.user1Id, this.options);
      if (!user1) {
        throw new ErrorWithMessage("User 1 not found", 404);
      }

      const user2 = await UserRepository.findById(data.user2Id, this.options);
      if (!user2) {
        throw new ErrorWithMessage("User 2 not found", 404);
      }

      // Check if request exists
      if (data.requestId) {
        const request = await RequestRepository.findById(data.requestId, this.options);
        if (!request) {
          throw new ErrorWithMessage("Request not found", 404);
        }
      }

      // Check if conversation already exists between these users
      const existingConversation = await ConversationRepository.findByUsers(
        data.user1Id,
        data.user2Id,
        this.options
      );

      if (existingConversation) {
        throw new ErrorWithMessage("Conversation already exists between these users", 400);
      }

      // Clean the data to remove empty ID fields and log for debugging
      const cleanData: any = { ...data };
      console.log('Original conversation data:', JSON.stringify(data, null, 2));
      
      // Remove empty, null, or undefined ID fields
      if (cleanData.id === '' || cleanData.id === null || cleanData.id === undefined) {
        console.log('Removing empty ID field');
        delete cleanData.id;
      }
      
      // Also remove any other empty string fields that might cause issues
      Object.keys(cleanData).forEach(key => {
        if (cleanData[key] === '') {
          console.log(`Removing empty field: ${key}`);
          delete cleanData[key];
        }
      });
      
      console.log('Cleaned conversation data:', JSON.stringify(cleanData, null, 2));

      const conversation = await ConversationRepository.create(cleanData, this.options);
      await SequelizeRepository.commitTransaction(this.options);
      return conversation;
    } catch (error) {
      await SequelizeRepository.rollbackTransaction(this.options);
      throw error;
    }
  }

  async getConversationById(id: string, userId: string) {
    const transaction = await SequelizeRepository.getTransaction(this.options);
    try {
      const conversation = await ConversationRepository.findById(id, this.options);
      if (!conversation) {
        throw new ErrorWithMessage("Conversation not found", 404);
      }

      // Check if user is part of this conversation
      if (conversation.user1Id !== userId && conversation.user2Id !== userId) {
        throw new ErrorWithMessage("Not authorized to access this conversation", 403);
      }

      await SequelizeRepository.commitTransaction(this.options);
      return conversation;
    } catch (error) {
      await SequelizeRepository.rollbackTransaction(this.options);
      throw error;
    }
  }

  async getConversationsByUserId(userId: string) {
    const transaction = await SequelizeRepository.getTransaction(this.options);
    try {
      const conversations = await ConversationRepository.findByUserId(
        userId,
        this.options
      );

      // Fetch last message and calculate unread count for each conversation
      const conversationsWithLastMessage = await Promise.all(
        conversations.map(async (conversation: any) => {
          try {
            const lastMessage = await MessageRepository.getLastMessageByConversationId(
              conversation.id,
              this.options
            );
            
            // Calculate unread count for this user in this conversation
            const unreadMessages = await MessageRepository.findUnreadByConversationId(
              conversation.id,
              this.options
            );
            
            // Filter unread messages to only count messages from other users
            const unreadCount = unreadMessages.filter((msg: any) => msg.senderId !== userId).length;
            
            // Convert to plain object and add lastMessage and calculated unreadCount
            const conversationData = conversation.get({ plain: true });
            if (lastMessage) {
              conversationData.lastMessage = lastMessage.get({ plain: true });
            }
            conversationData.unreadCount = unreadCount;
            
            return conversationData;
          } catch (error) {
            // If there's an error fetching the last message, just return the conversation without it
            console.error(`Error fetching last message for conversation ${conversation.id}:`, error);
            const conversationData = conversation.get({ plain: true });
            conversationData.unreadCount = 0; // Default to 0 if we can't calculate
            return conversationData;
          }
        })
      );

      await SequelizeRepository.commitTransaction(this.options);
      return conversationsWithLastMessage;
    } catch (error) {
      await SequelizeRepository.rollbackTransaction(this.options);
      throw error;
    }
  }

  async getConversationByRequestId(requestId: string, userId: string) {
    const transaction = await SequelizeRepository.getTransaction(this.options);
    try {
      const conversation = await ConversationRepository.findByRequestId(
        requestId,
        this.options
      );
      
      if (!conversation) {
        throw new ErrorWithMessage("Conversation not found", 404);
      }

      // Check if user is part of this conversation
      if (conversation.user1Id !== userId && conversation.user2Id !== userId) {
        throw new ErrorWithMessage("Not authorized to access this conversation", 403);
      }

      await SequelizeRepository.commitTransaction(this.options);
      return conversation;
    } catch (error) {
      await SequelizeRepository.rollbackTransaction(this.options);
      throw error;
    }
  }

  async updateConversation(id: string, data: Partial<IConversationDTO>, userId: string) {
    const transaction = await SequelizeRepository.getTransaction(this.options);
    try {
      const conversation = await ConversationRepository.findById(id, this.options);
      if (!conversation) {
        throw new ErrorWithMessage("Conversation not found", 404);
      }

      // Check if user is part of this conversation
      if (conversation.user1Id !== userId && conversation.user2Id !== userId) {
        throw new ErrorWithMessage("Not authorized to update this conversation", 403);
      }

      const updatedConversation = await ConversationRepository.update(
        id,
        data,
        this.options
      );
      await SequelizeRepository.commitTransaction(this.options);
      return updatedConversation;
    } catch (error) {
      await SequelizeRepository.rollbackTransaction(this.options);
      throw error;
    }
  }

  async updateConversationStatus(id: string, status: string, userId: string) {
    const transaction = await SequelizeRepository.getTransaction(this.options);
    try {
      const conversation = await ConversationRepository.findById(id, this.options);
      if (!conversation) {
        throw new ErrorWithMessage("Conversation not found", 404);
      }

      // Check if user is part of this conversation
      if (conversation.user1Id !== userId && conversation.user2Id !== userId) {
        throw new ErrorWithMessage("Not authorized to update this conversation", 403);
      }

      const updatedConversation = await ConversationRepository.updateStatus(
        id,
        status,
        this.options
      );
      await SequelizeRepository.commitTransaction(this.options);
      return updatedConversation;
    } catch (error) {
      await SequelizeRepository.rollbackTransaction(this.options);
      throw error;
    }
  }

  async markConversationAsRead(id: string, userId: string) {
    const transaction = await SequelizeRepository.getTransaction(this.options);
    try {
      const conversation = await ConversationRepository.findById(id, this.options);
      if (!conversation) {
        throw new ErrorWithMessage("Conversation not found", 404);
      }

      // Check if user is part of this conversation
      if (conversation.user1Id !== userId && conversation.user2Id !== userId) {
        throw new ErrorWithMessage("Not authorized to access this conversation", 403);
      }

      // Mark all messages as read
      await MessageRepository.markAllAsRead(id, userId, this.options);
      
      // Reset unread count
      await ConversationRepository.resetUnreadCount(id, this.options);

      await SequelizeRepository.commitTransaction(this.options);
      return { success: true };
    } catch (error) {
      await SequelizeRepository.rollbackTransaction(this.options);
      throw error;
    }
  }

  async getUnreadCount(userId: string) {
    const transaction = await SequelizeRepository.getTransaction(this.options);
    try {
      const unreadCount = await ConversationRepository.getUnreadCount(
        userId,
        this.options
      );
      await SequelizeRepository.commitTransaction(this.options);
      return { unreadCount };
    } catch (error) {
      await SequelizeRepository.rollbackTransaction(this.options);
      throw error;
    }
  }

  async deleteConversation(id: string, userId: string) {
    const transaction = await SequelizeRepository.getTransaction(this.options);
    try {
      const conversation = await ConversationRepository.findById(id, this.options);
      if (!conversation) {
        throw new ErrorWithMessage("Conversation not found", 404);
      }

      // Check if user is part of this conversation
      if (conversation.user1Id !== userId && conversation.user2Id !== userId) {
        throw new ErrorWithMessage("Not authorized to delete this conversation", 403);
      }

      // Delete all messages in the conversation
      await MessageRepository.deleteByConversationId(id, this.options);

      // Delete the conversation
      const deletedConversation = await ConversationRepository.delete(id, this.options);
      await SequelizeRepository.commitTransaction(this.options);
      return deletedConversation;
    } catch (error) {
      await SequelizeRepository.rollbackTransaction(this.options);
      throw error;
    }
  }

  async getAllConversations(filter: any, offset: number = 0, limit: number = 10) {
    const transaction = await SequelizeRepository.getTransaction(this.options);
    try {
      const conversations = await ConversationRepository.findAll(
        filter,
        offset,
        limit,
        this.options
      );
      await SequelizeRepository.commitTransaction(this.options);
      return conversations;
    } catch (error) {
      await SequelizeRepository.rollbackTransaction(this.options);
      throw error;
    }
  }

  async archiveConversation(id: string, userId: string) {
    return this.updateConversationStatus(id, "archived", userId);
  }

  async unarchiveConversation(id: string, userId: string) {
    return this.updateConversationStatus(id, "active", userId);
  }

  async blockConversation(id: string, userId: string) {
    return this.updateConversationStatus(id, "blocked", userId);
  }

  async unblockConversation(id: string, userId: string) {
    return this.updateConversationStatus(id, "active", userId);
  }

  async getConversationWithMessages(id: string, userId: string, offset: number = 0, limit: number = 50) {
    const transaction = await SequelizeRepository.getTransaction(this.options);
    try {
      const conversation = await this.getConversationById(id, userId);
      const messages = await MessageRepository.findByConversationIdPaginated(
        id,
        offset,
        limit,
        this.options
      );

      await SequelizeRepository.commitTransaction(this.options);
      return {
        conversation,
        messages: messages.rows.reverse(), // Reverse to get chronological order
        totalMessages: messages.count,
      };
    } catch (error) {
      await SequelizeRepository.rollbackTransaction(this.options);
      throw error;
    }
  }
}

