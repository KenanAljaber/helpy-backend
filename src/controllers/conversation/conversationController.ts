import { Request, Response } from "express";
import ApiResponse from "../../config/api/apiResponse";
import ErrorWithMessage from "../../errors/errorWithMessage";
import { IConversationDTO } from "../../database/DTO/IuserDTOs";
import ConversationService from "../../service/conversationService";

export const createConversation = async (req: any, res: Response) => {
  try {
    const conversationData: IConversationDTO = req.body;
    
    if (!conversationData.requestId || !conversationData.user1Id || !conversationData.user2Id) {
      throw new ErrorWithMessage("Request ID, user1 ID, and user2 ID are required", 400);
    }

    const conversation = await new ConversationService(req).createConversation(conversationData);
    return ApiResponse.Success(res, 201, { data: conversation });
  } catch (error) {
    console.log(error);
    return ApiResponse.Error(res, error);
  }
};

export const getConversationById = async (req: any, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;
    
    if (!id) {
      throw new ErrorWithMessage("Conversation ID is required", 400);
    }
    
    if (!userId) {
      throw new ErrorWithMessage("User not authenticated", 401);
    }

    const conversation = await new ConversationService(req).getConversationById(id, userId);
    return ApiResponse.Success(res, 200, { data: conversation });
  } catch (error) {
    console.log(error);
    return ApiResponse.Error(res, error);
  }
};

export const getConversationsByUserId = async (req: any, res: Response) => {
  try {
    const { userId } = req.params;
    
    if (!userId) {
      throw new ErrorWithMessage("User ID is required", 400);
    }

    const conversations = await new ConversationService(req).getConversationsByUserId(userId);
    return ApiResponse.Success(res, 200, { data: conversations });
  } catch (error) {
    console.log(error);
    return ApiResponse.Error(res, error);
  }
};

export const getConversationByRequestId = async (req: any, res: Response) => {
  try {
    const { requestId } = req.params;
    const userId = req.user?.id;
    
    if (!requestId) {
      throw new ErrorWithMessage("Request ID is required", 400);
    }
    
    if (!userId) {
      throw new ErrorWithMessage("User not authenticated", 401);
    }

    const conversation = await new ConversationService(req).getConversationByRequestId(requestId, userId);
    return ApiResponse.Success(res, 200, { data: conversation });
  } catch (error) {
    console.log(error);
    return ApiResponse.Error(res, error);
  }
};

export const getConversationByUsers = async (req: any, res: Response) => {
  try {
    const { user1Id, user2Id } = req.params;
    
    if (!user1Id || !user2Id) {
      throw new ErrorWithMessage("Both user IDs are required", 400);
    }

    // This method doesn't exist in the service, so we'll need to implement it
    // For now, let's return an error
    throw new ErrorWithMessage("Method not implemented", 501);
  } catch (error) {
    console.log(error);
    return ApiResponse.Error(res, error);
  }
};

export const updateConversation = async (req: any, res: Response) => {
  try {
    const { id } = req.params;
    const updateData: Partial<IConversationDTO> = req.body;
    const userId = req.user?.id;
    
    if (!id) {
      throw new ErrorWithMessage("Conversation ID is required", 400);
    }
    
    if (!userId) {
      throw new ErrorWithMessage("User not authenticated", 401);
    }

    const conversation = await new ConversationService(req).updateConversation(id, updateData, userId);
    return ApiResponse.Success(res, 200, { data: conversation });
  } catch (error) {
    console.log(error);
    return ApiResponse.Error(res, error);
  }
};

export const updateConversationStatus = async (req: any, res: Response) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const userId = req.user?.id;
    
    if (!id) {
      throw new ErrorWithMessage("Conversation ID is required", 400);
    }
    
    if (!status) {
      throw new ErrorWithMessage("Status is required", 400);
    }
    
    if (!userId) {
      throw new ErrorWithMessage("User not authenticated", 401);
    }

    const conversation = await new ConversationService(req).updateConversationStatus(id, status, userId);
    return ApiResponse.Success(res, 200, { data: conversation });
  } catch (error) {
    console.log(error);
    return ApiResponse.Error(res, error);
  }
};

export const deleteConversation = async (req: any, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;
    
    if (!id) {
      throw new ErrorWithMessage("Conversation ID is required", 400);
    }
    
    if (!userId) {
      throw new ErrorWithMessage("User not authenticated", 401);
    }

    const result = await new ConversationService(req).deleteConversation(id, userId);
    return ApiResponse.Success(res, 200, { data: result });
  } catch (error) {
    console.log(error);
    return ApiResponse.Error(res, error);
  }
};

export const getAllConversations = async (req: any, res: Response) => {
  try {
    const { page = 1, limit = 10, ...filter } = req.query;
    const offset = (parseInt(page as string) - 1) * parseInt(limit as string);
    
    const conversations = await new ConversationService(req).getAllConversations(
      filter,
      offset,
      parseInt(limit as string)
    );
    return ApiResponse.Success(res, 200, { data: conversations });
  } catch (error) {
    console.log(error);
    return ApiResponse.Error(res, error);
  }
};

export const getUnreadCount = async (req: any, res: Response) => {
  try {
    const { userId } = req.params;
    
    if (!userId) {
      throw new ErrorWithMessage("User ID is required", 400);
    }

    const unreadCount = await new ConversationService(req).getUnreadCount(userId);
    return ApiResponse.Success(res, 200, { data: { unreadCount } });
  } catch (error) {
    console.log(error);
    return ApiResponse.Error(res, error);
  }
};

export const resetUnreadCount = async (req: any, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;
    
    if (!id) {
      throw new ErrorWithMessage("Conversation ID is required", 400);
    }
    
    if (!userId) {
      throw new ErrorWithMessage("User not authenticated", 401);
    }

    // This method doesn't exist in the service, so we'll use markConversationAsRead instead
    const result = await new ConversationService(req).markConversationAsRead(id, userId);
    return ApiResponse.Success(res, 200, { data: result });
  } catch (error) {
    console.log(error);
    return ApiResponse.Error(res, error);
  }
};
