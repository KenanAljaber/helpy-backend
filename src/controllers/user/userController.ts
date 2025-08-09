import { Request, Response } from "express";
import ApiResponse from "../../config/api/apiResponse";
import ErrorWithMessage from "../../errors/errorWithMessage";
import UserService from "../../service/userService";

export const getAllUsers = async (req: any, res: Response) => {
  try {
    const { page = 1, limit = 10, ...filter } = req.query;
    const offset = (parseInt(page as string) - 1) * parseInt(limit as string);
    
    const users = await new UserService(req).findAll(
      filter,
      offset,
      parseInt(limit as string),
      req
    );
    
    // Return the data in the format expected by the Flutter app
    return ApiResponse.Success(res, 200, { 
      data: {
        rows: users.rows || users,
        count: users.count || (Array.isArray(users) ? users.length : 0)
      }
    });
  } catch (error) {
    console.log(error);
    return ApiResponse.Error(res, error);
  }
};

export const getUserById = async (req: any, res: Response) => {
  try {
    const { id } = req.params;
    
    if (!id) {
      throw new ErrorWithMessage("User ID is required", 400);
    }

    const user = await new UserService(req).findById(id, req);
    if (!user) {
      throw new ErrorWithMessage("User not found", 404);
    }
    
    return ApiResponse.Success(res, 200, { data: user });
  } catch (error) {
    console.log(error);
    return ApiResponse.Error(res, error);
  }
};

export const getNearbyUsers = async (req: any, res: Response) => {
  try {
    const { latitude, longitude, radius = 5000, limit = 20 } = req.query;
    const userId = req.user?.id;
    
    if (!latitude || !longitude) {
      throw new ErrorWithMessage("Latitude and longitude are required", 400);
    }
    
    if (!userId) {
      throw new ErrorWithMessage("User not authenticated", 401);
    }

    const users = await new UserService(req).findNearbyUsers(
      parseFloat(latitude as string),
      parseFloat(longitude as string),
      parseInt(radius as string),
      parseInt(limit as string),
      userId,
      req
    );
    
    // Return the data in the format expected by the Flutter app
    return ApiResponse.Success(res, 200, { 
      data: {
        rows: users.rows || users,
        count: users.count || (Array.isArray(users) ? users.length : 0)
      }
    });
  } catch (error) {
    console.log(error);
    return ApiResponse.Error(res, error);
  }
};

export const getUserProfile = async (req: any, res: Response) => {
  try {
    const userId = req.user?.id;
    
    if (!userId) {
      throw new ErrorWithMessage("User not authenticated", 401);
    }

    const user = await new UserService(req).findById(userId, req);
    if (!user) {
      throw new ErrorWithMessage("User not found", 404);
    }
    
    return ApiResponse.Success(res, 200, { data: user });
  } catch (error) {
    console.log(error);
    return ApiResponse.Error(res, error);
  }
};

export const updateUser = async (req: any, res: Response) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    const userId = req.user?.id;
    
    if (!id) {
      throw new ErrorWithMessage("User ID is required", 400);
    }
    
    if (!userId) {
      throw new ErrorWithMessage("User not authenticated", 401);
    }

    // Only allow users to update their own profile
    if (id !== userId) {
      throw new ErrorWithMessage("You can only update your own profile", 403);
    }

    const user = await new UserService(req).update(id, updateData, req);
    return ApiResponse.Success(res, 200, { data: user });
  } catch (error) {
    console.log(error);
    return ApiResponse.Error(res, error);
  }
};

export const deleteUser = async (req: any, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;
    
    if (!id) {
      throw new ErrorWithMessage("User ID is required", 400);
    }
    
    if (!userId) {
      throw new ErrorWithMessage("User not authenticated", 401);
    }

    // Only allow users to delete their own account
    if (id !== userId) {
      throw new ErrorWithMessage("You can only delete your own account", 403);
    }

    const result = await new UserService(req).delete(id, req);
    return ApiResponse.Success(res, 200, { data: result });
  } catch (error) {
    console.log(error);
    return ApiResponse.Error(res, error);
  }
};
