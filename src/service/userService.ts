import { IServiceOptions } from "../config/interfaces/iServiceOptions";
import SequelizeRepository from "../config/sequelizeRepository";
import { IUserRegisterDTO, IUserUpdateDTO } from "../database/DTO/IuserDTOs";
import UserRepository from "../database/repository/userRepository";
import { Op } from "sequelize";

export default class UserService {
    options:IServiceOptions;

    constructor(options:IServiceOptions) {
        this.options=options;
    }

    async findByEmail(email: string, options: IServiceOptions) {
        try {
            const user = await UserRepository.findByEmail(email, options);
            return user
            
        } catch (error) {
            throw error
        }
        
    }

    async findById(id: string, options: IServiceOptions) {
        try {
            const user = await UserRepository.findById(id, options);
            return user
            
        } catch (error) {
            throw error
        }
        
    }

    async update(id: string, data: IUserUpdateDTO, options: IServiceOptions) {
        const transaction= await SequelizeRepository.getTransaction(options);
        try {
            const user = await UserRepository.update(id, data, { ...options, transaction });
            await SequelizeRepository.commitTransaction(options);
            return user
            
        } catch (error) {
            await SequelizeRepository.rollbackTransaction(options);
            throw error
        }
        
    }

    async delete(id: string, options: IServiceOptions) {
        const transaction= await SequelizeRepository.getTransaction(options);
        try {
            const user = await UserRepository.delete(id, { ...options, transaction });
            await SequelizeRepository.commitTransaction(options);
            return user
            
        } catch (error) {
            await SequelizeRepository.rollbackTransaction(options);
            throw error
        }
        
    }

    async findAll(filter: any, offset: number = 0, limit: number = 10, options: IServiceOptions) {
        try {
            const users = await UserRepository.findAll(filter, offset, limit, options);
            return users
            
        } catch (error) {
            throw error
        }
        
    }

    async findNearbyUsers(
        latitude: number, 
        longitude: number, 
        radius: number = 5000, 
        limit: number = 20, 
        excludeUserId: string,
        options: IServiceOptions
    ) {
        try {
            const transaction = await SequelizeRepository.getTransaction(options);
            
            // Convert radius from meters to degrees (approximate)
            const radiusInDegrees = radius / 111000; // 1 degree ≈ 111km
            
            const users = await options.database.user.findAndCountAll({
                where: {
                    id: { [Op.ne]: excludeUserId }, // Exclude current user
                    latitude: {
                        [Op.between]: [latitude - radiusInDegrees, latitude + radiusInDegrees]
                    },
                    longitude: {
                        [Op.between]: [longitude - radiusInDegrees, longitude + radiusInDegrees]
                    }
                },
                include: [
                    {
                        model: options.database.reputation,
                        as: 'reputation',
                        required: false
                    }
                ],
                limit,
                transaction,
                order: [
                    ['createdAt', 'DESC']
                ]
            });
            
            await SequelizeRepository.commitTransaction(options);
            return users;
            
        } catch (error) {
            await SequelizeRepository.rollbackTransaction(options);
            throw error
        }
    }
}