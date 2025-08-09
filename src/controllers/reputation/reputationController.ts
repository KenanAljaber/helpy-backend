import { Request, Response } from "express";
import ApiResponse from "../../config/api/apiResponse";
import ErrorWithMessage from "../../errors/errorWithMessage";
import { IReputationDTO } from "../../database/DTO/IuserDTOs";
import ReputationService from "../../service/reputationService";

/**
 * @swagger
 * /reputation:
 *   post:
 *     summary: Create a new reputation record
 *     tags: [Reputation]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - userId
 *             properties:
 *               userId:
 *                 type: string
 *                 format: uuid
 *                 description: User ID for the reputation
 *               positive:
 *                 type: number
 *                 description: Number of positive ratings
 *                 default: 0
 *               negative:
 *                 type: number
 *                 description: Number of negative ratings
 *                 default: 0
 *               total:
 *                 type: number
 *                 description: Total number of ratings
 *                 default: 0
 *     responses:
 *       201:
 *         description: Reputation created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/Reputation'
 *       400:
 *         description: Bad request
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const createReputation = async (req: any, res: Response) => {
  try {
    const reputationData: IReputationDTO = req.body;
    
    if (!reputationData.userId) {
      throw new ErrorWithMessage("User ID is required", 400);
    }

    const reputation = await new ReputationService(req).createReputation(reputationData);
    return ApiResponse.Success(res, 201, { data: reputation });
  } catch (error) {
    console.log(error);
    return ApiResponse.Error(res, error);
  }
};

/**
 * @swagger
 * /reputation/user/{userId}:
 *   get:
 *     summary: Get reputation by user ID
 *     tags: [Reputation]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: User ID to get reputation for
 *     responses:
 *       200:
 *         description: Reputation retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/Reputation'
 *       404:
 *         description: Reputation not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const getReputationByUserId = async (req: any, res: Response) => {
  try {
    const { userId } = req.params;
    
    if (!userId) {
      throw new ErrorWithMessage("User ID is required", 400);
    }

    const reputation = await new ReputationService(req).getReputationByUserId(userId);
    return ApiResponse.Success(res, 200, { data: reputation });
  } catch (error) {
    console.log(error);
    return ApiResponse.Error(res, error);
  }
};

/**
 * @swagger
 * /reputation/user/{userId}:
 *   put:
 *     summary: Update reputation for a user
 *     tags: [Reputation]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: User ID to update reputation for
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               positive:
 *                 type: number
 *                 description: Number of positive ratings
 *               negative:
 *                 type: number
 *                 description: Number of negative ratings
 *               total:
 *                 type: number
 *                 description: Total number of ratings
 *     responses:
 *       200:
 *         description: Reputation updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/Reputation'
 *       404:
 *         description: Reputation not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const updateReputation = async (req: any, res: Response) => {
  try {
    const { userId } = req.params;
    const updateData: Partial<IReputationDTO> = req.body;
    
    if (!userId) {
      throw new ErrorWithMessage("User ID is required", 400);
    }

    const reputation = await new ReputationService(req).updateReputation(userId, updateData);
    return ApiResponse.Success(res, 200, { data: reputation });
  } catch (error) {
    console.log(error);
    return ApiResponse.Error(res, error);
  }
};

/**
 * @swagger
 * /reputation/user/{userId}/positive:
 *   post:
 *     summary: Add a positive rating to user's reputation
 *     tags: [Reputation]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: User ID to add positive rating for
 *     responses:
 *       200:
 *         description: Positive rating added successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/Reputation'
 */
export const addPositiveRating = async (req: any, res: Response) => {
  try {
    const { userId } = req.params;
    
    if (!userId) {
      throw new ErrorWithMessage("User ID is required", 400);
    }

    const reputation = await new ReputationService(req).addPositiveRating(userId);
    return ApiResponse.Success(res, 200, { data: reputation });
  } catch (error) {
    console.log(error);
    return ApiResponse.Error(res, error);
  }
};

/**
 * @swagger
 * /reputation/user/{userId}/negative:
 *   post:
 *     summary: Add a negative rating to user's reputation
 *     tags: [Reputation]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: User ID to add negative rating for
 *     responses:
 *       200:
 *         description: Negative rating added successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/Reputation'
 */
export const addNegativeRating = async (req: any, res: Response) => {
  try {
    const { userId } = req.params;
    
    if (!userId) {
      throw new ErrorWithMessage("User ID is required", 400);
    }

    const reputation = await new ReputationService(req).addNegativeRating(userId);
    return ApiResponse.Success(res, 200, { data: reputation });
  } catch (error) {
    console.log(error);
    return ApiResponse.Error(res, error);
  }
};

/**
 * @swagger
 * /reputation/user/{userId}/stats:
 *   get:
 *     summary: Get reputation statistics for a user
 *     tags: [Reputation]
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
 *         description: Reputation stats retrieved successfully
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
 *                     positive:
 *                       type: number
 *                     negative:
 *                       type: number
 *                     total:
 *                       type: number
 *                     averageRating:
 *                       type: number
 */
export const getReputationStats = async (req: any, res: Response) => {
  try {
    const { userId } = req.params;
    
    if (!userId) {
      throw new ErrorWithMessage("User ID is required", 400);
    }

    const stats = await new ReputationService(req).getReputationStats(userId);
    return ApiResponse.Success(res, 200, { data: stats });
  } catch (error) {
    console.log(error);
    return ApiResponse.Error(res, error);
  }
};

/**
 * @swagger
 * /reputation:
 *   get:
 *     summary: Get all reputations with pagination
 *     tags: [Reputation]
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
 *     responses:
 *       200:
 *         description: Reputations retrieved successfully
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
 *                         $ref: '#/components/schemas/Reputation'
 *                     count:
 *                       type: number
 */
export const getAllReputations = async (req: any, res: Response) => {
  try {
    const { page = 1, limit = 10, ...filter } = req.query;
    const offset = (parseInt(page as string) - 1) * parseInt(limit as string);
    
    const reputations = await new ReputationService(req).getAllReputations(
      filter,
      offset,
      parseInt(limit as string)
    );
    return ApiResponse.Success(res, 200, { data: reputations });
  } catch (error) {
    console.log(error);
    return ApiResponse.Error(res, error);
  }
};

/**
 * @swagger
 * /reputation/user/{userId}:
 *   delete:
 *     summary: Delete reputation for a user
 *     tags: [Reputation]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: User ID to delete reputation for
 *     responses:
 *       200:
 *         description: Reputation deleted successfully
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
 *                       example: "Reputation deleted successfully"
 */
export const deleteReputation = async (req: any, res: Response) => {
  try {
    const { userId } = req.params;
    
    if (!userId) {
      throw new ErrorWithMessage("User ID is required", 400);
    }

    const result = await new ReputationService(req).deleteReputation(userId);
    return ApiResponse.Success(res, 200, { data: result });
  } catch (error) {
    console.log(error);
    return ApiResponse.Error(res, error);
  }
};

/**
 * @swagger
 * /reputation/top-rated:
 *   get:
 *     summary: Get top-rated users
 *     tags: [Reputation]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Number of top users to return
 *     responses:
 *       200:
 *         description: Top-rated users retrieved successfully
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
 *                     $ref: '#/components/schemas/User'
 */
export const getTopRatedUsers = async (req: any, res: Response) => {
  try {
    const { limit = 10 } = req.query;
    
    const topUsers = await new ReputationService(req).getTopRatedUsers(parseInt(limit as string));
    return ApiResponse.Success(res, 200, { data: topUsers });
  } catch (error) {
    console.log(error);
    return ApiResponse.Error(res, error);
  }
};
