import ApiResponse from "../../config/api/apiResponse";
import { Request, Response } from "express";
import ErrorWithMessage from "../../errors/errorWithMessage";
import { IUserLoginDTO } from "../../database/DTO/IuserDTOs";
import AuthService from "../../service/authService";

/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: Login user
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 description: User's email address
 *                 example: "john.doe@example.com"
 *               password:
 *                 type: string
 *                 description: User's password
 *                 example: "password123"
 *     responses:
 *       200:
 *         description: Login successful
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
 *                     id:
 *                       type: string
 *                       format: uuid
 *                     name:
 *                       type: string
 *                     email:
 *                       type: string
 *                     token:
 *                       type: string
 *                     timesHelped:
 *                       type: number
 *                     timesGotHelped:
 *                       type: number
 *       400:
 *         description: Bad request - missing credentials
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Unauthorized - invalid credentials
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
        const login:IUserLoginDTO = req.body;
        if (!login.email || !login.password) {
            throw new ErrorWithMessage('Credentials are required',400);
        }
        console.log("logging in")
        const payload =await new AuthService(req).login(login);
        console.log("logging in2")
        return ApiResponse.Success(res,200,{data:payload});
    } catch (error:any) {
        return ApiResponse.Error(res,error);
    }
}