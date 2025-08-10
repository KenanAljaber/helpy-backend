import { Request, Response } from "express";
import ApiResponse from "../../config/api/apiResponse";
import ErrorWithMessage from "../../errors/errorWithMessage";
import { IFeedbackDTO } from "../../database/DTO/IuserDTOs";
import FeedbackService from "../../service/feedbackService";

/**
 * @swagger
 * /feedback:
 *   post:
 *     summary: Create a new feedback
 *     tags: [Feedback]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - comment
 *               - rating
 *               - recipientId
 *             properties:
 *               comment:
 *                 type: string
 *                 description: Feedback comment
 *               rating:
 *                 type: number
 *                 minimum: 1
 *                 maximum: 5
 *                 description: Star rating (1-5)
 *               recipientId:
 *                 type: string
 *                 format: uuid
 *                 description: ID of the user receiving feedback
 *               conversationId:
 *                 type: string
 *                 format: uuid
 *                 description: Optional conversation ID
 *               requestId:
 *                 type: string
 *                 format: uuid
 *                 description: Optional request ID
 *               isAnonymous:
 *                 type: boolean
 *                 description: Whether the feedback is anonymous
 *     responses:
 *       201:
 *         description: Feedback created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/Feedback'
 *       400:
 *         description: Bad request
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const createFeedback = async (req: any, res: Response) => {
  try {
    const feedbackData: IFeedbackDTO = req.body;
    const authorId = req.user.id;
    
    if (!feedbackData.comment || !feedbackData.rating || !feedbackData.recipientId) {
      throw new ErrorWithMessage("Comment, rating, and recipientId are required", 400);
    }

    const feedback = await new FeedbackService(req).createFeedback(feedbackData, authorId);
    return ApiResponse.Success(res, 201, { data: feedback });
  } catch (error) {
    console.log(error);
    return ApiResponse.Error(res, error);
  }
};

/**
 * @swagger
 * /feedback/{id}:
 *   get:
 *     summary: Get feedback by ID
 *     tags: [Feedback]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Feedback ID
 *     responses:
 *       200:
 *         description: Feedback retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/Feedback'
 *       404:
 *         description: Feedback not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const getFeedbackById = async (req: any, res: Response) => {
  try {
    const { id } = req.params;
    
    if (!id) {
      throw new ErrorWithMessage("Feedback ID is required", 400);
    }

    const feedback = await new FeedbackService(req).getFeedbackById(id);
    return ApiResponse.Success(res, 200, { data: feedback });
  } catch (error) {
    console.log(error);
    return ApiResponse.Error(res, error);
  }
};

/**
 * @swagger
 * /feedback/recipient/{recipientId}:
 *   get:
 *     summary: Get feedbacks for a specific user
 *     tags: [Feedback]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: recipientId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: User ID to get feedbacks for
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
 *         description: Number of feedbacks per page
 *     responses:
 *       200:
 *         description: Feedbacks retrieved successfully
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
 *                     feedbacks:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Feedback'
 *                     total:
 *                       type: number
 *                     offset:
 *                       type: number
 *                     limit:
 *                       type: number
 */
export const getFeedbacksByRecipientId = async (req: any, res: Response) => {
  try {
    const { recipientId } = req.params;
    const { page = 1, limit = 10 } = req.query;
    const offset = (parseInt(page as string) - 1) * parseInt(limit as string);
    
    if (!recipientId) {
      throw new ErrorWithMessage("Recipient ID is required", 400);
    }

    const result = await new FeedbackService(req).getFeedbacksByRecipientId(
      recipientId,
      offset,
      parseInt(limit as string)
    );
    return ApiResponse.Success(res, 200, { data: result });
  } catch (error) {
    console.log(error);
    return ApiResponse.Error(res, error);
  }
};

/**
 * @swagger
 * /feedback/author/{authorId}:
 *   get:
 *     summary: Get feedbacks written by a specific user
 *     tags: [Feedback]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: authorId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: User ID who wrote the feedbacks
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
 *         description: Number of feedbacks per page
 *     responses:
 *       200:
 *         description: Feedbacks retrieved successfully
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
 *                     feedbacks:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Feedback'
 *                     total:
 *                       type: number
 *                     offset:
 *                       type: number
 *                     limit:
 *                       type: number
 */
export const getFeedbacksByAuthorId = async (req: any, res: Response) => {
  try {
    const { authorId } = req.params;
    const { page = 1, limit = 10 } = req.query;
    const offset = (parseInt(page as string) - 1) * parseInt(limit as string);
    
    if (!authorId) {
      throw new ErrorWithMessage("Author ID is required", 400);
    }

    const result = await new FeedbackService(req).getFeedbacksByAuthorId(
      authorId,
      offset,
      parseInt(limit as string)
    );
    return ApiResponse.Success(res, 200, { data: result });
  } catch (error) {
    console.log(error);
    return ApiResponse.Error(res, error);
  }
};

/**
 * @swagger
 * /feedback/{id}:
 *   put:
 *     summary: Update feedback
 *     tags: [Feedback]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Feedback ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               comment:
 *                 type: string
 *                 description: Updated feedback comment
 *               rating:
 *                 type: number
 *                 minimum: 1
 *                 maximum: 5
 *                 description: Updated star rating
 *               isAnonymous:
 *                 type: boolean
 *                 description: Whether the feedback is anonymous
 *     responses:
 *       200:
 *         description: Feedback updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/Feedback'
 *       403:
 *         description: Not authorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const updateFeedback = async (req: any, res: Response) => {
  try {
    const { id } = req.params;
    const updateData: Partial<IFeedbackDTO> = req.body;
    const authorId = req.user.id;
    
    if (!id) {
      throw new ErrorWithMessage("Feedback ID is required", 400);
    }

    const feedback = await new FeedbackService(req).updateFeedback(id, updateData, authorId);
    return ApiResponse.Success(res, 200, { data: feedback });
  } catch (error) {
    console.log(error);
    return ApiResponse.Error(res, error);
  }
};

/**
 * @swagger
 * /feedback/{id}:
 *   delete:
 *     summary: Delete feedback
 *     tags: [Feedback]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Feedback ID
 *     responses:
 *       200:
 *         description: Feedback deleted successfully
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
 *       403:
 *         description: Not authorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const deleteFeedback = async (req: any, res: Response) => {
  try {
    const { id } = req.params;
    const authorId = req.user.id;
    
    if (!id) {
      throw new ErrorWithMessage("Feedback ID is required", 400);
    }

    await new FeedbackService(req).deleteFeedback(id, authorId);
    return ApiResponse.Success(res, 200, { data: { message: "Feedback deleted successfully" } });
  } catch (error) {
    console.log(error);
    return ApiResponse.Error(res, error);
  }
};

/**
 * @swagger
 * /feedback/stats/{recipientId}:
 *   get:
 *     summary: Get feedback statistics for a user
 *     tags: [Feedback]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: recipientId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: User ID to get stats for
 *     responses:
 *       200:
 *         description: Feedback stats retrieved successfully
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
 *                     averageRating:
 *                       type: number
 *                     totalRatings:
 *                       type: number
 *                     distribution:
 *                       type: object
 *                       additionalProperties:
 *                         type: number
 */
export const getFeedbackStats = async (req: any, res: Response) => {
  try {
    const { recipientId } = req.params;
    
    if (!recipientId) {
      throw new ErrorWithMessage("Recipient ID is required", 400);
    }

    const stats = await new FeedbackService(req).getFeedbackStats(recipientId);
    return ApiResponse.Success(res, 200, { data: stats });
  } catch (error) {
    console.log(error);
    return ApiResponse.Error(res, error);
  }
};

/**
 * @swagger
 * /feedback/{id}/report:
 *   post:
 *     summary: Report a feedback
 *     tags: [Feedback]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Feedback ID to report
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - reason
 *             properties:
 *               reason:
 *                 type: string
 *                 description: Reason for reporting the feedback
 *     responses:
 *       200:
 *         description: Feedback reported successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/Feedback'
 */
export const reportFeedback = async (req: any, res: Response) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;
    const reporterId = req.user.id;
    
    if (!id) {
      throw new ErrorWithMessage("Feedback ID is required", 400);
    }

    if (!reason) {
      throw new ErrorWithMessage("Reason is required", 400);
    }

    const feedback = await new FeedbackService(req).reportFeedback(id, reporterId, reason);
    return ApiResponse.Success(res, 200, { data: feedback });
  } catch (error) {
    console.log(error);
    return ApiResponse.Error(res, error);
  }
};
