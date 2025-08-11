import { Sequelize,Transaction } from "sequelize";
import { IServiceOptions } from "./interfaces/iServiceOptions";

export default class SequelizeRepository {
    constructor() {}
    
    static async getTransaction(options: IServiceOptions): Promise<Transaction | null> {

        return options.transaction;
    }

    static async beginTransaction(options: IServiceOptions): Promise<Transaction> {
        let transaction = await SequelizeRepository.getTransaction(options);
        if (!transaction) {
            transaction = await options.database.sequelize.transaction();
            options.transaction = transaction;
        }

        return transaction!;
    }

    static async commitTransaction(options: IServiceOptions): Promise<void> {
        if (options.transaction) {
            await options.transaction.commit();
            options.transaction = null;
        }
    }

    static async rollbackTransaction(options: IServiceOptions): Promise<void> {
        if (options.transaction) {
            await options.transaction.rollback();
            options.transaction = null;
        }
    }
}