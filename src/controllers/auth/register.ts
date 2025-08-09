import ApiResponse from "../../config/api/apiResponse";
import { Request, Response } from "express";
import ErrorWithMessage from "../../errors/errorWithMessage";
import { IUserRegisterDTO } from "../../database/DTO/IuserDTOs";
import AuthService from "../../service/authService";

/**
 * @swagger
 * /auth/register:
 *   post:
 *     summary: Register a new user
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - email
 *               - hashedPassword
 *               - helpWay
 *             properties:
 *               name:
 *                 type: string
 *                 description: User's full name
 *                 example: "John Doe"
 *               email:
 *                 type: string
 *                 format: email
 *                 description: User's email address
 *                 example: "john.doe@example.com"
 *               hashedPassword:
 *                 type: string
 *                 description: Hashed password
 *                 example: "$2b$10$hashedpassword"
 *               helpWay:
 *                 type: string
 *                 description: How the user wants to help others
 *                 example: "Technical support"
 *               phone:
 *                 type: string
 *                 description: User's phone number
 *                 example: "+1234567890"
 *               photoLink:
 *                 type: string
 *                 description: URL to user's profile photo
 *                 example: "https://example.com/photo.jpg"
 *     responses:
 *       200:
 *         description: User registered successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/User'
 *       400:
 *         description: Bad request - missing required fields
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export default async (req:any, res:Response) => {
    try {
        const registerDTO:IUserRegisterDTO = req.body;
        console.log(registerDTO);
        
        if (!registerDTO.email || !registerDTO.hashedPassword || !registerDTO.name || !registerDTO.helpWay) {
            throw new ErrorWithMessage('Data are required',400);
        }
        const payload = await new AuthService(req).register(registerDTO);
        return ApiResponse.Success(res,200,{data:payload});
    } catch (error) {
        console.log(error);
        return ApiResponse.Error(res,error);
    }
}