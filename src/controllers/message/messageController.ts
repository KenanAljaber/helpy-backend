import { Request, Response } from "express";
import ApiResponse from "../../config/api/apiResponse";
import ErrorWithMessage from "../../errors/errorWithMessage";
import { IMessageDTO } from "../../database/DTO/IuserDTOs";
import MessageService from "../../service/messageService";

export const createMessage = async (req: any, res: Response) => {
  try {
    const messageData: IMessageDTO = req.body;
    
    if (!messageData.conversationId || !messageData.senderId || !messageData.content) {
      throw new ErrorWithMessage("Conversation ID, sender ID, and content are required", 400);
    }

    // Remove empty id field to let the backend generate it
    if (messageData.id === '' || messageData.id === null || messageData.id === undefined) {
      delete (messageData as any).id;
    }

    const message = await new MessageService(req).sendMessage(messageData);
    return ApiResponse.Success(res, 201, { data: message });
  } catch (error) {
    console.log(error);
    return ApiResponse.Error(res, error);
  }
};

export const getMessageById = async (req: any, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;
    
    if (!id) {
      throw new ErrorWithMessage("Message ID is required", 400);
    }
    
    if (!userId) {
      throw new ErrorWithMessage("User not authenticated", 401);
    }

    const message = await new MessageService(req).getMessageById(id, userId);
    return ApiResponse.Success(res, 200, { data: message });
  } catch (error) {
    console.log(error);
    return ApiResponse.Error(res, error);
  }
};

export const getMessagesByConversationId = async (req: any, res: Response) => {
  try {
    const { conversationId } = req.params;
    const userId = req.user?.id;
    
    if (!conversationId) {
      throw new ErrorWithMessage("Conversation ID is required", 400);
    }
    
    if (!userId) {
      throw new ErrorWithMessage("User not authenticated", 401);
    }

    const messages = await new MessageService(req).getMessagesByConversationId(conversationId, userId);
    return ApiResponse.Success(res, 200, { data: messages });
  } catch (error) {
    console.log(error);
    return ApiResponse.Error(res, error);
  }
};

export const getMessagesByConversationIdPaginated = async (req: any, res: Response) => {
  try {
    const { conversationId } = req.params;
    const { page = 1, limit = 50 } = req.query;
    const offset = (parseInt(page as string) - 1) * parseInt(limit as string);
    const userId = req.user?.id;
    
    if (!conversationId) {
      throw new ErrorWithMessage("Conversation ID is required", 400);
    }
    
    if (!userId) {
      throw new ErrorWithMessage("User not authenticated", 401);
    }

    const messages = await new MessageService(req).getMessagesByConversationId(
      conversationId,
      userId,
      offset,
      parseInt(limit as string)
    );
    return ApiResponse.Success(res, 200, { data: messages });
  } catch (error) {
    console.log(error);
    return ApiResponse.Error(res, error);
  }
};

export const getMessagesBySenderId = async (req: any, res: Response) => {
  try {
    const { senderId } = req.params;
    
    if (!senderId) {
      throw new ErrorWithMessage("Sender ID is required", 400);
    }

    // This method doesn't exist in the service, so we'll return an error
    throw new ErrorWithMessage("Method not implemented", 501);
  } catch (error) {
    console.log(error);
    return ApiResponse.Error(res, error);
  }
};

export const getUnreadMessagesByConversationId = async (req: any, res: Response) => {
  try {
    const { conversationId } = req.params;
    const userId = req.user?.id;
    
    if (!conversationId) {
      throw new ErrorWithMessage("Conversation ID is required", 400);
    }
    
    if (!userId) {
      throw new ErrorWithMessage("User not authenticated", 401);
    }

    // This method doesn't exist in the service, so we'll use getMessagesByConversationId and filter
    const messages = await new MessageService(req).getMessagesByConversationId(conversationId, userId);
    const unreadMessages = messages.filter((msg: any) => !msg.isRead && msg.senderId !== userId);
    return ApiResponse.Success(res, 200, { data: unreadMessages });
  } catch (error) {
    console.log(error);
    return ApiResponse.Error(res, error);
  }
};

export const getUnreadMessagesByUserId = async (req: any, res: Response) => {
  try {
    const { userId } = req.params;
    
    if (!userId) {
      throw new ErrorWithMessage("User ID is required", 400);
    }

    const messages = await new MessageService(req).getUnreadMessages(userId);
    return ApiResponse.Success(res, 200, { data: messages });
  } catch (error) {
    console.log(error);
    return ApiResponse.Error(res, error);
  }
};

export const updateMessage = async (req: any, res: Response) => {
  try {
    const { id } = req.params;
    const updateData: Partial<IMessageDTO> = req.body;
    const userId = req.user?.id;
    
    if (!id) {
      throw new ErrorWithMessage("Message ID is required", 400);
    }
    
    if (!userId) {
      throw new ErrorWithMessage("User not authenticated", 401);
    }

    const message = await new MessageService(req).updateMessage(id, updateData, userId);
    return ApiResponse.Success(res, 200, { data: message });
  } catch (error) {
    console.log(error);
    return ApiResponse.Error(res, error);
  }
};

export const markMessageAsRead = async (req: any, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;
    
    if (!id) {
      throw new ErrorWithMessage("Message ID is required", 400);
    }
    
    if (!userId) {
      throw new ErrorWithMessage("User not authenticated", 401);
    }

    const message = await new MessageService(req).markMessageAsRead(id, userId);
    return ApiResponse.Success(res, 200, { data: message });
  } catch (error) {
    console.log(error);
    return ApiResponse.Error(res, error);
  }
};

export const markAllMessagesAsRead = async (req: any, res: Response) => {
  try {
    const { conversationId } = req.params;
    const userId = req.user?.id;
    
    if (!conversationId) {
      throw new ErrorWithMessage("Conversation ID is required", 400);
    }
    
    if (!userId) {
      throw new ErrorWithMessage("User not authenticated", 401);
    }

    const messages = await new MessageService(req).markAllMessagesAsRead(conversationId, userId);
    return ApiResponse.Success(res, 200, { data: messages });
  } catch (error) {
    console.log(error);
    return ApiResponse.Error(res, error);
  }
};

export const deleteMessage = async (req: any, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;
    
    if (!id) {
      throw new ErrorWithMessage("Message ID is required", 400);
    }
    
    if (!userId) {
      throw new ErrorWithMessage("User not authenticated", 401);
    }

    const result = await new MessageService(req).deleteMessage(id, userId);
    return ApiResponse.Success(res, 200, { data: result });
  } catch (error) {
    console.log(error);
    return ApiResponse.Error(res, error);
  }
};

export const deleteMessagesByConversationId = async (req: any, res: Response) => {
  try {
    const { conversationId } = req.params;
    
    if (!conversationId) {
      throw new ErrorWithMessage("Conversation ID is required", 400);
    }

    // This method doesn't exist in the service, so we'll return an error
    throw new ErrorWithMessage("Method not implemented", 501);
  } catch (error) {
    console.log(error);
    return ApiResponse.Error(res, error);
  }
};

export const getAllMessages = async (req: any, res: Response) => {
  try {
    const { page = 1, limit = 10, ...filter } = req.query;
    const offset = (parseInt(page as string) - 1) * parseInt(limit as string);
    
    // This method doesn't exist in the service, so we'll return an error
    throw new ErrorWithMessage("Method not implemented", 501);
  } catch (error) {
    console.log(error);
    return ApiResponse.Error(res, error);
  }
};

export const searchMessages = async (req: any, res: Response) => {
  try {
    const { query } = req.params;
    const userId = req.user?.id;
    
    if (!query) {
      throw new ErrorWithMessage("Search query is required", 400);
    }
    
    if (!userId) {
      throw new ErrorWithMessage("User not authenticated", 401);
    }

    const messages = await new MessageService(req).searchMessages(query, userId);
    return ApiResponse.Success(res, 200, { data: messages });
  } catch (error) {
    console.log(error);
    return ApiResponse.Error(res, error);
  }
};

export const getMessageStats = async (req: any, res: Response) => {
  try {
    const { userId } = req.params;
    
    if (!userId) {
      throw new ErrorWithMessage("User ID is required", 400);
    }

    const stats = await new MessageService(req).getMessageStats(userId);
    return ApiResponse.Success(res, 200, { data: stats });
  } catch (error) {
    console.log(error);
    return ApiResponse.Error(res, error);
  }
};

export const getLastMessageByConversationId = async (req: any, res: Response) => {
  try {
    const { conversationId } = req.params;
    const userId = req.user?.id;
    
    if (!conversationId) {
      throw new ErrorWithMessage("Conversation ID is required", 400);
    }
    
    if (!userId) {
      throw new ErrorWithMessage("User not authenticated", 401);
    }

    const message = await new MessageService(req).getLastMessageByConversationId(conversationId, userId);
    return ApiResponse.Success(res, 200, { data: message });
  } catch (error) {
    console.log(error);
    return ApiResponse.Error(res, error);
  }
};
