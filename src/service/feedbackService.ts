import { IServiceOptions } from "../config/interfaces/iServiceOptions";
import SequelizeRepository from "../config/sequelizeRepository";
import { IFeedbackDTO } from "../database/DTO/IuserDTOs";
import FeedbackRepository from "../database/repository/feedbackRepository";
import UserRepository from "../database/repository/userRepository";
import ConversationRepository from "../database/repository/conversationRepository";
import RequestRepository from "../database/repository/requestRepository";
import ErrorWithMessage from "../errors/errorWithMessage";

export default class FeedbackService {
  options: IServiceOptions;
  constructor(options: IServiceOptions) {
    this.options = options;
  }

  async createFeedback(data: IFeedbackDTO, authorId: string) {
    const transaction = await SequelizeRepository.getTransaction(this.options);
    try {
      // Validate rating
      if (data.rating < 1 || data.rating > 5) {
        throw new ErrorWithMessage("Rating must be between 1 and 5", 400);
      }

      // Check if author exists
      const author = await UserRepository.findById(authorId, this.options);
      if (!author) {
        throw new ErrorWithMessage("Author not found", 404);
      }

      // Check if recipient exists
      const recipient = await UserRepository.findById(data.recipientId, this.options);
      if (!recipient) {
        throw new ErrorWithMessage("Recipient not found", 404);
      }

      // Check if author is trying to rate themselves
      if (authorId === data.recipientId) {
        throw new ErrorWithMessage("You cannot rate yourself", 400);
      }

      // Check if author already rated this recipient
      const existingFeedback = await FeedbackRepository.findByAuthorAndRecipient(
        authorId,
        data.recipientId,
        this.options
      );

      if (existingFeedback) {
        throw new ErrorWithMessage("You have already rated this user", 400);
      }

      // // Validate conversation if provided
      // if (data.conversationId) {
      //   const conversation = await ConversationRepository.findById(data.conversationId, this.options);
      //   if (!conversation) {
      //     throw new ErrorWithMessage("Conversation not found", 404);
      //   }
        
      //   // Check if author is part of the conversation
      //   if (conversation.user1Id !== authorId && conversation.user2Id !== authorId) {
      //     throw new ErrorWithMessage("You are not part of this conversation", 403);
      //   }
      // }

      // Validate request if provided
      if (data.requestId) {
        const request = await RequestRepository.findById(data.requestId, this.options);
        if (!request) {
          throw new ErrorWithMessage("Request not found", 404);
        }
      }

      // Set author information
      const feedbackData = {
        ...data,
        authorId,
        authorName: author.name,
        authorPhotoLink: author.photoLink,
      };

      const feedback = await FeedbackRepository.create(feedbackData, this.options);
      
      // Update user reputation
      await this.updateUserReputation(data.recipientId);
      
      await SequelizeRepository.commitTransaction(this.options);
      return feedback;
    } catch (error) {
      await SequelizeRepository.rollbackTransaction(this.options);
      throw error;
    }
  }

  async getFeedbackById(id: string) {
    const transaction = await SequelizeRepository.getTransaction(this.options);
    try {
      const feedback = await FeedbackRepository.findById(id, this.options);
      if (!feedback) {
        throw new ErrorWithMessage("Feedback not found", 404);
      }

      await SequelizeRepository.commitTransaction(this.options);
      return feedback;
    } catch (error) {
      await SequelizeRepository.rollbackTransaction(this.options);
      throw error;
    }
  }

  async getFeedbacksByRecipientId(recipientId: string, offset: number = 0, limit: number = 10) {
    const transaction = await SequelizeRepository.getTransaction(this.options);
    try {
      const feedbacks = await FeedbackRepository.findByRecipientId(recipientId, this.options);
      
      // Apply pagination
      const paginatedFeedbacks = feedbacks.slice(offset, offset + limit);
      const total = feedbacks.length;

      await SequelizeRepository.commitTransaction(this.options);
      return {
        feedbacks: paginatedFeedbacks,
        total,
        offset,
        limit,
      };
    } catch (error) {
      await SequelizeRepository.rollbackTransaction(this.options);
      throw error;
    }
  }

  async getFeedbacksByAuthorId(authorId: string, offset: number = 0, limit: number = 10) {
    const transaction = await SequelizeRepository.getTransaction(this.options);
    try {
      const feedbacks = await FeedbackRepository.findByAuthorId(authorId, this.options);
      
      // Apply pagination
      const paginatedFeedbacks = feedbacks.slice(offset, offset + limit);
      const total = feedbacks.length;

      await SequelizeRepository.commitTransaction(this.options);
      return {
        feedbacks: paginatedFeedbacks,
        total,
        offset,
        limit,
      };
    } catch (error) {
      await SequelizeRepository.rollbackTransaction(this.options);
      throw error;
    }
  }

  async updateFeedback(id: string, data: Partial<IFeedbackDTO>, authorId: string) {
    const transaction = await SequelizeRepository.getTransaction(this.options);
    try {
      const feedback = await FeedbackRepository.findById(id, this.options);
      if (!feedback) {
        throw new ErrorWithMessage("Feedback not found", 404);
      }

      // Check if user is the author of the feedback
      if (feedback.authorId !== authorId) {
        throw new ErrorWithMessage("Not authorized to update this feedback", 403);
      }

      // Validate rating if provided
      if (data.rating && (data.rating < 1 || data.rating > 5)) {
        throw new ErrorWithMessage("Rating must be between 1 and 5", 400);
      }

      const updatedFeedback = await FeedbackRepository.update(id, data, this.options);
      await SequelizeRepository.commitTransaction(this.options);
      return updatedFeedback;
    } catch (error) {
      await SequelizeRepository.rollbackTransaction(this.options);
      throw error;
    }
  }

  async deleteFeedback(id: string, authorId: string) {
    const transaction = await SequelizeRepository.getTransaction(this.options);
    try {
      const feedback = await FeedbackRepository.findById(id, this.options);
      if (!feedback) {
        throw new ErrorWithMessage("Feedback not found", 404);
      }

      // Check if user is the author of the feedback
      if (feedback.authorId !== authorId) {
        throw new ErrorWithMessage("Not authorized to delete this feedback", 403);
      }

      const deletedFeedback = await FeedbackRepository.delete(id, this.options);
      await SequelizeRepository.commitTransaction(this.options);
      return deletedFeedback;
    } catch (error) {
      await SequelizeRepository.rollbackTransaction(this.options);
      throw error;
    }
  }

  async getAllFeedbacks(filter: any, offset: number = 0, limit: number = 10) {
    const transaction = await SequelizeRepository.getTransaction(this.options);
    try {
      const feedbacks = await FeedbackRepository.findAll(filter, offset, limit, this.options);
      await SequelizeRepository.commitTransaction(this.options);
      return feedbacks;
    } catch (error) {
      await SequelizeRepository.rollbackTransaction(this.options);
      throw error;
    }
  }

  async getAverageRating(recipientId: string) {
    const transaction = await SequelizeRepository.getTransaction(this.options);
    try {
      const stats = await FeedbackRepository.getAverageRating(recipientId, this.options);
      await SequelizeRepository.commitTransaction(this.options);
      return stats;
    } catch (error) {
      await SequelizeRepository.rollbackTransaction(this.options);
      throw error;
    }
  }

  async getRatingDistribution(recipientId: string) {
    const transaction = await SequelizeRepository.getTransaction(this.options);
    try {
      const distribution = await FeedbackRepository.getRatingDistribution(recipientId, this.options);
      await SequelizeRepository.commitTransaction(this.options);
      return distribution;
    } catch (error) {
      await SequelizeRepository.rollbackTransaction(this.options);
      throw error;
    }
  }

  async getFeedbackStats(recipientId: string) {
    const transaction = await SequelizeRepository.getTransaction(this.options);
    try {
      const [averageRating, distribution] = await Promise.all([
        FeedbackRepository.getAverageRating(recipientId, this.options),
        FeedbackRepository.getRatingDistribution(recipientId, this.options),
      ]);

      await SequelizeRepository.commitTransaction(this.options);
      return {
        averageRating: averageRating.averageRating,
        totalRatings: averageRating.totalRatings,
        distribution,
      };
    } catch (error) {
      await SequelizeRepository.rollbackTransaction(this.options);
      throw error;
    }
  }

  async reportFeedback(id: string, reporterId: string, reason: string) {
    const transaction = await SequelizeRepository.getTransaction(this.options);
    try {
      const feedback = await FeedbackRepository.findById(id, this.options);
      if (!feedback) {
        throw new ErrorWithMessage("Feedback not found", 404);
      }

      // Update feedback status to reported
      const updatedFeedback = await FeedbackRepository.update(
        id,
        { status: 'reported' },
        this.options
      );

      await SequelizeRepository.commitTransaction(this.options);
      return updatedFeedback;
    } catch (error) {
      await SequelizeRepository.rollbackTransaction(this.options);
      throw error;
    }
  }

  /**
   * Update user reputation based on their feedback ratings
   */
  private async updateUserReputation(userId: string) {
    try {
      // Get average rating for the user
      const stats = await FeedbackRepository.getAverageRating(userId, this.options);
      
      // Update user's reputation field
      const UserRepository = require('../database/repository/userRepository').default;
      await UserRepository.update(
        userId,
        { reputation: stats.averageRating },
        this.options
      );
    } catch (error) {
      console.error('Error updating user reputation:', error);
      // Don't throw error to avoid breaking feedback creation
    }
  }
}
