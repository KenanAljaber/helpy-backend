import { IServiceOptions } from "../config/interfaces/iServiceOptions";
import SequelizeRepository from "../config/sequelizeRepository";
import { IRequestDTO, IConversationDTO } from "../database/DTO/IuserDTOs";
import RequestRepository from "../database/repository/requestRepository";
import UserRepository from "../database/repository/userRepository";
import ConversationRepository from "../database/repository/conversationRepository";
import ErrorWithMessage from "../errors/errorWithMessage";

export default class RequestService {
  options: IServiceOptions;
  constructor(options: IServiceOptions) {
    this.options = options;
  }

  async createRequest(data: IRequestDTO) {
    const transaction = await SequelizeRepository.getTransaction(this.options);
    try {
      // Check if requester exists
      const requester = await UserRepository.findById(data.requesterId, this.options);
      if (!requester) {
        throw new ErrorWithMessage("Requester not found", 404);
      }

      // Check if helper exists
      const helper = await UserRepository.findById(data.helperId, this.options);
      if (!helper) {
        throw new ErrorWithMessage("Helper not found", 404);
      }

      // Check if requester and helper are the same
      if (data.requesterId === data.helperId) {
        throw new ErrorWithMessage("Cannot request help from yourself", 400);
      }

      // Check if there's already a pending request between these users
      const existingRequest = await RequestRepository.findAll(
        {
          requesterId: data.requesterId,
          helperId: data.helperId,
          status: "pending",
        },
        0,
        1,
        this.options
      );

      if (existingRequest.count > 0) {
        throw new ErrorWithMessage("A pending request already exists", 400);
      }

      // Clean the data to remove empty ID fields
      const cleanData = { ...data };
      if (cleanData.id === '' || cleanData.id === null || cleanData.id === undefined) {
        delete cleanData.id;
      }

      const request = await RequestRepository.create(cleanData, this.options);
      await SequelizeRepository.commitTransaction(this.options);
      return request;
    } catch (error) {
      await SequelizeRepository.rollbackTransaction(this.options);
      throw error;
    }
  }

  async getRequestById(id: string) {
    const transaction = await SequelizeRepository.getTransaction(this.options);
    try {
      const request = await RequestRepository.findById(id, this.options);
      if (!request) {
        throw new ErrorWithMessage("Request not found", 404);
      }
      await SequelizeRepository.commitTransaction(this.options);
      return request;
    } catch (error) {
      await SequelizeRepository.rollbackTransaction(this.options);
      throw error;
    }
  }

  async getRequestsByRequesterId(requesterId: string) {
    const transaction = await SequelizeRepository.getTransaction(this.options);
    try {
      const requests = await RequestRepository.findByRequesterId(
        requesterId,
        this.options
      );
      await SequelizeRepository.commitTransaction(this.options);
      return requests;
    } catch (error) {
      await SequelizeRepository.rollbackTransaction(this.options);
      throw error;
    }
  }

  async getRequestsByHelperId(helperId: string) {
    const transaction = await SequelizeRepository.getTransaction(this.options);
    try {
      const requests = await RequestRepository.findByHelperId(
        helperId,
        this.options
      );
      await SequelizeRepository.commitTransaction(this.options);
      return requests;
    } catch (error) {
      await SequelizeRepository.rollbackTransaction(this.options);
      throw error;
    }
  }

  async getNearbyRequests(latitude: number, longitude: number, radius: number = 10) {
    const transaction = await SequelizeRepository.getTransaction(this.options);
    try {
      const requests = await RequestRepository.findNearbyRequests(
        latitude,
        longitude,
        radius,
        this.options
      );
      await SequelizeRepository.commitTransaction(this.options);
      return requests;
    } catch (error) {
      await SequelizeRepository.rollbackTransaction(this.options);
      throw error;
    }
  }

  async updateRequestStatus(id: string, status: string, userId: string) {
    const transaction = await SequelizeRepository.getTransaction(this.options);
    try {
      const request = await RequestRepository.findById(id, this.options);
      if (!request) {
        throw new ErrorWithMessage("Request not found", 404);
      }

      // Check if user is authorized to update this request
      if (request.helperId !== userId && request.requesterId !== userId) {
        throw new ErrorWithMessage("Not authorized to update this request", 403);
      }

      // Validate status transition
      if (!this.isValidStatusTransition(request.status, status, userId, request)) {
        throw new ErrorWithMessage("Invalid status transition", 400);
      }

      const updatedRequest = await RequestRepository.updateStatus(
        id,
        status,
        this.options
      );

      // If request is accepted, create a conversation
      if (status === "accepted") {
        await this.createConversationForRequest(request);
      }

      // Update user stats
      await this.updateUserStats(request, status);

      await SequelizeRepository.commitTransaction(this.options);
      return updatedRequest;
    } catch (error) {
      await SequelizeRepository.rollbackTransaction(this.options);
      throw error;
    }
  }

  private async createConversationForRequest(request: any) {
    const conversationData: IConversationDTO = {
      // id: '', // Will be generated by the database
      requestId: request.id,
      user1Id: request.requesterId,
      user1Name: request.requesterName,
      user1PhotoLink: request.requesterPhotoLink,
      user2Id: request.helperId,
      user2Name: request.helperName,
      user2PhotoLink: request.helperPhotoLink,
      status: "active",
      unreadCount: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    await ConversationRepository.create(conversationData, this.options);
  }

  private async updateUserStats(request: any, status: string) {
    if (status === "completed") {
      // Increment timesHelped for helper
      await UserRepository.update(
        request.helperId,
        {
          timesHelped: request.helper.timesHelped + 1,
        },
        this.options
      );

      // Increment timesGotHelped for requester
      await UserRepository.update(
        request.requesterId,
        {
          timesGotHelped: request.requester.timesGotHelped + 1,
        },
        this.options
      );
    }
  }

  private isValidStatusTransition(
    currentStatus: string,
    newStatus: string,
    userId: string,
    request: any
  ): boolean {
    const validTransitions: { [key: string]: string[] } = {
      pending: ["accepted", "rejected", "cancelled"],
      accepted: ["completed", "cancelled"],
      rejected: [],
      completed: [],
      cancelled: [],
    };

    const allowedTransitions = validTransitions[currentStatus] || [];
    
    // Only helper can accept/reject, only requester can cancel
    if (newStatus === "accepted" || newStatus === "rejected") {
      return allowedTransitions.includes(newStatus) && request.helperId === userId;
    }
    
    if (newStatus === "cancelled") {
      return allowedTransitions.includes(newStatus) && request.requesterId === userId;
    }

    if (newStatus === "completed") {
      return allowedTransitions.includes(newStatus) && 
             (request.helperId === userId || request.requesterId === userId);
    }

    return allowedTransitions.includes(newStatus);
  }

  async updateRequest(id: string, data: Partial<IRequestDTO>, userId: string) {
    const transaction = await SequelizeRepository.getTransaction(this.options);
    try {
      const request = await RequestRepository.findById(id, this.options);
      if (!request) {
        throw new ErrorWithMessage("Request not found", 404);
      }

      // Only requester can update request details
      if (request.requesterId !== userId) {
        throw new ErrorWithMessage("Only requester can update request", 403);
      }

      // Can only update if request is still pending
      if (request.status !== "pending") {
        throw new ErrorWithMessage("Cannot update non-pending request", 400);
      }

      const updatedRequest = await RequestRepository.update(
        id,
        data,
        this.options
      );
      await SequelizeRepository.commitTransaction(this.options);
      return updatedRequest;
    } catch (error) {
      await SequelizeRepository.rollbackTransaction(this.options);
      throw error;
    }
  }

  async deleteRequest(id: string, userId: string) {
    const transaction = await SequelizeRepository.getTransaction(this.options);
    try {
      const request = await RequestRepository.findById(id, this.options);
      if (!request) {
        throw new ErrorWithMessage("Request not found", 404);
      }

      // Only requester can delete request
      if (request.requesterId !== userId) {
        throw new ErrorWithMessage("Only requester can delete request", 403);
      }

      // Can only delete if request is pending
      if (request.status !== "pending") {
        throw new ErrorWithMessage("Cannot delete non-pending request", 400);
      }

      const deletedRequest = await RequestRepository.delete(id, this.options);
      await SequelizeRepository.commitTransaction(this.options);
      return deletedRequest;
    } catch (error) {
      await SequelizeRepository.rollbackTransaction(this.options);
      throw error;
    }
  }

  async getAllRequests(filter: any, offset: number = 0, limit: number = 10) {
    const transaction = await SequelizeRepository.getTransaction(this.options);
    try {
      const requests = await RequestRepository.findAll(
        filter,
        offset,
        limit,
        this.options
      );
      await SequelizeRepository.commitTransaction(this.options);
      return requests;
    } catch (error) {
      await SequelizeRepository.rollbackTransaction(this.options);
      throw error;
    }
  }

  async getRequestStats(userId: string) {
    const transaction = await SequelizeRepository.getTransaction(this.options);
    try {
      const stats = await RequestRepository.getRequestStats(userId, this.options);
      await SequelizeRepository.commitTransaction(this.options);
      return stats;
    } catch (error) {
      await SequelizeRepository.rollbackTransaction(this.options);
      throw error;
    }
  }
}
