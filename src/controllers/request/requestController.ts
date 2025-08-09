import { Request, Response } from "express";
import ApiResponse from "../../config/api/apiResponse";
import ErrorWithMessage from "../../errors/errorWithMessage";
import { IRequestDTO } from "../../database/DTO/IuserDTOs";
import RequestService from "../../service/requestService";

/**
 * @swagger
 * /request:
 *   post:
 *     summary: Create a new help request
 *     tags: [Request]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - message
 *               - requesterId
 *               - helperId
 *             properties:
 *               message:
 *                 type: string
 *                 description: Request message
 *                 example: "I need help with my computer"
 *               requesterId:
 *                 type: string
 *                 format: uuid
 *                 description: ID of the user requesting help
 *               helperId:
 *                 type: string
 *                 format: uuid
 *                 description: ID of the user being asked for help
 *               requesterName:
 *                 type: string
 *                 description: Name of the requester
 *               requesterPhotoLink:
 *                 type: string
 *                 description: Photo URL of the requester
 *               helperName:
 *                 type: string
 *                 description: Name of the helper
 *               helperPhotoLink:
 *                 type: string
 *                 description: Photo URL of the helper
 *               latitude:
 *                 type: number
 *                 description: Latitude coordinate
 *               longitude:
 *                 type: number
 *                 description: Longitude coordinate
 *               locationAddress:
 *                 type: string
 *                 description: Human-readable address
 *     responses:
 *       201:
 *         description: Request created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/Request'
 *       400:
 *         description: Bad request
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const createRequest = async (req: any, res: Response) => {
  try {
    const requestData: IRequestDTO = req.body;
    
    if (!requestData.message || !requestData.requesterId || !requestData.helperId) {
      throw new ErrorWithMessage("Message, requester ID, and helper ID are required", 400);
    }

    const request = await new RequestService(req).createRequest(requestData);
    return ApiResponse.Success(res, 201, { data: request });
  } catch (error) {
    console.log(error);
    return ApiResponse.Error(res, error);
  }
};

/**
 * @swagger
 * /request/{id}:
 *   get:
 *     summary: Get request by ID
 *     tags: [Request]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Request ID
 *     responses:
 *       200:
 *         description: Request retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/Request'
 *       404:
 *         description: Request not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const getRequestById = async (req: any, res: Response) => {
  try {
    const { id } = req.params;
    
    if (!id) {
      throw new ErrorWithMessage("Request ID is required", 400);
    }

    const request = await new RequestService(req).getRequestById(id);
    return ApiResponse.Success(res, 200, { data: request });
  } catch (error) {
    console.log(error);
    return ApiResponse.Error(res, error);
  }
};

/**
 * @swagger
 * /request/requester/{requesterId}:
 *   get:
 *     summary: Get requests by requester ID
 *     tags: [Request]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: requesterId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Requester ID
 *     responses:
 *       200:
 *         description: Requests retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Request'
 */
export const getRequestsByRequesterId = async (req: any, res: Response) => {
  try {
    const { requesterId } = req.params;
    
    if (!requesterId) {
      throw new ErrorWithMessage("Requester ID is required", 400);
    }

    const requests = await new RequestService(req).getRequestsByRequesterId(requesterId);
    return ApiResponse.Success(res, 200, { data: requests });
  } catch (error) {
    console.log(error);
    return ApiResponse.Error(res, error);
  }
};

/**
 * @swagger
 * /request/helper/{helperId}:
 *   get:
 *     summary: Get requests by helper ID
 *     tags: [Request]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: helperId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Helper ID
 *     responses:
 *       200:
 *         description: Requests retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Request'
 */
export const getRequestsByHelperId = async (req: any, res: Response) => {
  try {
    const { helperId } = req.params;
    
    if (!helperId) {
      throw new ErrorWithMessage("Helper ID is required", 400);
    }

    const requests = await new RequestService(req).getRequestsByHelperId(helperId);
    return ApiResponse.Success(res, 200, { data: requests });
  } catch (error) {
    console.log(error);
    return ApiResponse.Error(res, error);
  }
};

/**
 * @swagger
 * /request/nearby:
 *   get:
 *     summary: Get nearby requests by location
 *     tags: [Request]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: latitude
 *         required: true
 *         schema:
 *           type: number
 *         description: Latitude coordinate
 *       - in: query
 *         name: longitude
 *         required: true
 *         schema:
 *           type: number
 *         description: Longitude coordinate
 *       - in: query
 *         name: radius
 *         schema:
 *           type: number
 *           default: 10
 *         description: Search radius in kilometers
 *     responses:
 *       200:
 *         description: Nearby requests retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Request'
 */
export const getNearbyRequests = async (req: any, res: Response) => {
  try {
    const { latitude, longitude, radius = 10 } = req.query;
    
    if (!latitude || !longitude) {
      throw new ErrorWithMessage("Latitude and longitude are required", 400);
    }

    const requests = await new RequestService(req).getNearbyRequests(
      parseFloat(latitude as string),
      parseFloat(longitude as string),
      parseFloat(radius as string)
    );
    return ApiResponse.Success(res, 200, { data: requests });
  } catch (error) {
    console.log(error);
    return ApiResponse.Error(res, error);
  }
};

/**
 * @swagger
 * /request/{id}/status:
 *   put:
 *     summary: Update request status
 *     tags: [Request]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Request ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - status
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [pending, accepted, rejected, completed, cancelled]
 *                 description: New status for the request
 *     responses:
 *       200:
 *         description: Request status updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/Request'
 */
export const updateRequestStatus = async (req: any, res: Response) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const userId = req.user?.id;
    
    if (!id) {
      throw new ErrorWithMessage("Request ID is required", 400);
    }
    
    if (!status) {
      throw new ErrorWithMessage("Status is required", 400);
    }
    
    if (!userId) {
      throw new ErrorWithMessage("User not authenticated", 401);
    }

    const request = await new RequestService(req).updateRequestStatus(id, status, userId);
    return ApiResponse.Success(res, 200, { data: request });
  } catch (error) {
    console.log(error);
    return ApiResponse.Error(res, error);
  }
};

/**
 * @swagger
 * /request/{id}:
 *   put:
 *     summary: Update request details
 *     tags: [Request]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Request ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               message:
 *                 type: string
 *                 description: Updated request message
 *               latitude:
 *                 type: number
 *                 description: Updated latitude coordinate
 *               longitude:
 *                 type: number
 *                 description: Updated longitude coordinate
 *               locationAddress:
 *                 type: string
 *                 description: Updated location address
 *     responses:
 *       200:
 *         description: Request updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/Request'
 */
export const updateRequest = async (req: any, res: Response) => {
  try {
    const { id } = req.params;
    const updateData: Partial<IRequestDTO> = req.body;
    const userId = req.user?.id;
    
    if (!id) {
      throw new ErrorWithMessage("Request ID is required", 400);
    }
    
    if (!userId) {
      throw new ErrorWithMessage("User not authenticated", 401);
    }

    const request = await new RequestService(req).updateRequest(id, updateData, userId);
    return ApiResponse.Success(res, 200, { data: request });
  } catch (error) {
    console.log(error);
    return ApiResponse.Error(res, error);
  }
};

/**
 * @swagger
 * /request/{id}:
 *   delete:
 *     summary: Delete a request
 *     tags: [Request]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Request ID
 *     responses:
 *       200:
 *         description: Request deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     message:
 *                       type: string
 *                       example: "Request deleted successfully"
 */
export const deleteRequest = async (req: any, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;
    
    if (!id) {
      throw new ErrorWithMessage("Request ID is required", 400);
    }
    
    if (!userId) {
      throw new ErrorWithMessage("User not authenticated", 401);
    }

    const result = await new RequestService(req).deleteRequest(id, userId);
    return ApiResponse.Success(res, 200, { data: result });
  } catch (error) {
    console.log(error);
    return ApiResponse.Error(res, error);
  }
};

/**
 * @swagger
 * /request:
 *   get:
 *     summary: Get all requests with pagination
 *     tags: [Request]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Number of items per page
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [pending, accepted, rejected, completed, cancelled]
 *         description: Filter by status
 *     responses:
 *       200:
 *         description: Requests retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     rows:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Request'
 *                     count:
 *                       type: number
 */
export const getAllRequests = async (req: any, res: Response) => {
  try {
    const { page = 1, limit = 10, ...filter } = req.query;
    const offset = (parseInt(page as string) - 1) * parseInt(limit as string);
    
    const requests = await new RequestService(req).getAllRequests(
      filter,
      offset,
      parseInt(limit as string)
    );
    return ApiResponse.Success(res, 200, { data: requests });
  } catch (error) {
    console.log(error);
    return ApiResponse.Error(res, error);
  }
};

/**
 * @swagger
 * /request/stats/{userId}:
 *   get:
 *     summary: Get request statistics for a user
 *     tags: [Request]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: User ID to get stats for
 *     responses:
 *       200:
 *         description: Request stats retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     totalRequests:
 *                       type: number
 *                     pendingRequests:
 *                       type: number
 *                     completedRequests:
 *                       type: number
 *                     cancelledRequests:
 *                       type: number
 */
export const getRequestStats = async (req: any, res: Response) => {
  try {
    const { userId } = req.params;
    
    if (!userId) {
      throw new ErrorWithMessage("User ID is required", 400);
    }

    const stats = await new RequestService(req).getRequestStats(userId);
    return ApiResponse.Success(res, 200, { data: stats });
  } catch (error) {
    console.log(error);
    return ApiResponse.Error(res, error);
  }
};
