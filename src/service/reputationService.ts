import { IServiceOptions } from "../config/interfaces/iServiceOptions";
import SequelizeRepository from "../config/sequelizeRepository";
import { IReputationDTO } from "../database/DTO/IuserDTOs";
import ReputationRepository from "../database/repository/reputationRepository";
import UserRepository from "../database/repository/userRepository";
import ErrorWithMessage from "../errors/errorWithMessage";

export default class ReputationService {
  options: IServiceOptions;
  constructor(options: IServiceOptions) {
    this.options = options;
  }

  async createReputation(data: IReputationDTO) {
    const transaction = await SequelizeRepository.getTransaction(this.options);
    try {
      // Check if user exists
      const user = await UserRepository.findById(data.userId, this.options);
      if (!user) {
        throw new ErrorWithMessage("User not found", 404);
      }

      // Check if reputation already exists for this user
      const existingReputation = await ReputationRepository.findByUserId(
        data.userId,
        this.options
      );
      if (existingReputation) {
        throw new ErrorWithMessage("Reputation already exists for this user", 400);
      }

      const reputation = await ReputationRepository.create(data, this.options);
      await SequelizeRepository.commitTransaction(this.options);
      return reputation;
    } catch (error) {
      await SequelizeRepository.rollbackTransaction(this.options);
      throw error;
    }
  }

  async getReputationByUserId(userId: string) {
    const transaction = await SequelizeRepository.getTransaction(this.options);
    try {
      const reputation = await ReputationRepository.findByUserId(
        userId,
        this.options
      );
      if (!reputation) {
        // Create default reputation if it doesn't exist
        const defaultReputation = await ReputationRepository.create(
          {
            userId,
            positive: 0,
            negative: 0,
            total: 0,
          },
          this.options
        );
        await SequelizeRepository.commitTransaction(this.options);
        return defaultReputation;
      }
      await SequelizeRepository.commitTransaction(this.options);
      return reputation;
    } catch (error) {
      await SequelizeRepository.rollbackTransaction(this.options);
      throw error;
    }
  }

  async updateReputation(userId: string, data: Partial<IReputationDTO>) {
    const transaction = await SequelizeRepository.getTransaction(this.options);
    try {
      const reputation = await ReputationRepository.findByUserId(
        userId,
        this.options
      );
      if (!reputation) {
        throw new ErrorWithMessage("Reputation not found", 404);
      }

      const updatedReputation = await ReputationRepository.update(
        reputation.id,
        data,
        this.options
      );
      await SequelizeRepository.commitTransaction(this.options);
      return updatedReputation;
    } catch (error) {
      await SequelizeRepository.rollbackTransaction(this.options);
      throw error;
    }
  }

  async addPositiveRating(userId: string) {
    const transaction = await SequelizeRepository.getTransaction(this.options);
    try {
      // Ensure reputation exists
      await this.getReputationByUserId(userId);
      
      const reputation = await ReputationRepository.incrementPositive(
        userId,
        this.options
      );
      await SequelizeRepository.commitTransaction(this.options);
      return reputation;
    } catch (error) {
      await SequelizeRepository.rollbackTransaction(this.options);
      throw error;
    }
  }

  async addNegativeRating(userId: string) {
    const transaction = await SequelizeRepository.getTransaction(this.options);
    try {
      // Ensure reputation exists
      await this.getReputationByUserId(userId);
      
      const reputation = await ReputationRepository.incrementNegative(
        userId,
        this.options
      );
      await SequelizeRepository.commitTransaction(this.options);
      return reputation;
    } catch (error) {
      await SequelizeRepository.rollbackTransaction(this.options);
      throw error;
    }
  }

  async getReputationStats(userId: string) {
    const transaction = await SequelizeRepository.getTransaction(this.options);
    try {
      const reputation = await ReputationRepository.findByUserId(
        userId,
        this.options
      );
      
      if (!reputation) {
        return {
          positive: 0,
          negative: 0,
          total: 0,
          positivePercentage: 0,
          negativePercentage: 0,
        };
      }

      const positivePercentage = reputation.total > 0 
        ? Math.round((reputation.positive / reputation.total) * 100) 
        : 0;
      const negativePercentage = reputation.total > 0 
        ? Math.round((reputation.negative / reputation.total) * 100) 
        : 0;

      await SequelizeRepository.commitTransaction(this.options);
      return {
        positive: reputation.positive,
        negative: reputation.negative,
        total: reputation.total,
        positivePercentage,
        negativePercentage,
      };
    } catch (error) {
      await SequelizeRepository.rollbackTransaction(this.options);
      throw error;
    }
  }

  async getAllReputations(filter: any, offset: number = 0, limit: number = 10) {
    const transaction = await SequelizeRepository.getTransaction(this.options);
    try {
      const reputations = await ReputationRepository.findAll(
        filter,
        offset,
        limit,
        this.options
      );
      await SequelizeRepository.commitTransaction(this.options);
      return reputations;
    } catch (error) {
      await SequelizeRepository.rollbackTransaction(this.options);
      throw error;
    }
  }

  async deleteReputation(userId: string) {
    const transaction = await SequelizeRepository.getTransaction(this.options);
    try {
      const reputation = await ReputationRepository.findByUserId(
        userId,
        this.options
      );
      if (!reputation) {
        throw new ErrorWithMessage("Reputation not found", 404);
      }

      const deletedReputation = await ReputationRepository.delete(
        reputation.id,
        this.options
      );
      await SequelizeRepository.commitTransaction(this.options);
      return deletedReputation;
    } catch (error) {
      await SequelizeRepository.rollbackTransaction(this.options);
      throw error;
    }
  }

  async getTopRatedUsers(limit: number = 10) {
    const transaction = await SequelizeRepository.getTransaction(this.options);
    try {
      const reputations = await ReputationRepository.findAll(
        {},
        0,
        limit,
        this.options
      );
      
      // Sort by positive rating percentage
      const sortedReputations = reputations.rows.sort((a: any, b: any) => {
        const aPercentage = a.total > 0 ? (a.positive / a.total) * 100 : 0;
        const bPercentage = b.total > 0 ? (b.positive / b.total) * 100 : 0;
        return bPercentage - aPercentage;
      });

      await SequelizeRepository.commitTransaction(this.options);
      return sortedReputations;
    } catch (error) {
      await SequelizeRepository.rollbackTransaction(this.options);
      throw error;
    }
  }
}

