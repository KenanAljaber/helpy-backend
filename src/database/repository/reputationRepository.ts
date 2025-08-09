import { IRepositoryOptions } from "../../config/interfaces/iRepositoryOptions";
import SequelizeRepository from "../../config/sequelizeRepository";
import { IReputationDTO } from "../DTO/IuserDTOs";

export default class ReputationRepository {
  static async create(data: IReputationDTO, options: IRepositoryOptions) {
    const transaction = await SequelizeRepository.getTransaction(options);
    const reputation = await options.database.reputation.create(data, {
      transaction,
    });
    return reputation;
  }

  static async findByUserId(userId: string, options: IRepositoryOptions) {
    const transaction = await SequelizeRepository.getTransaction(options);
    const reputation = await options.database.reputation.findOne({
      where: { userId },
      transaction,
    });
    return reputation;
  }

  static async findById(id: string, options: IRepositoryOptions) {
    const transaction = await SequelizeRepository.getTransaction(options);
    const reputation = await options.database.reputation.findOne({
      where: { id },
      transaction,
    });
    return reputation;
  }

  static async update(
    id: string,
    data: Partial<IReputationDTO>,
    options: IRepositoryOptions
  ) {
    const transaction = await SequelizeRepository.getTransaction(options);
    const reputation = await options.database.reputation.update(data, {
      where: { id },
      transaction,
    });
    return reputation;
  }

  static async updateByUserId(
    userId: string,
    data: Partial<IReputationDTO>,
    options: IRepositoryOptions
  ) {
    const transaction = await SequelizeRepository.getTransaction(options);
    const reputation = await options.database.reputation.update(data, {
      where: { userId },
      transaction,
    });
    return reputation;
  }

  static async delete(id: string, options: IRepositoryOptions) {
    const transaction = await SequelizeRepository.getTransaction(options);
    const reputation = await options.database.reputation.destroy({
      where: { id },
      transaction,
    });
    return reputation;
  }

  static async findAll(
    filter: any,
    offset: number = 0,
    limit: number = 10,
    options: IRepositoryOptions
  ) {
    const transaction = await SequelizeRepository.getTransaction(options);
    let where: any = {};
    let include: any = [];

    if (filter) {
      if (filter.userId) {
        where.userId = filter.userId;
      }
      if (filter.positive) {
        where.positive = filter.positive;
      }
      if (filter.negative) {
        where.negative = filter.negative;
      }
      if (filter.total) {
        where.total = filter.total;
      }
    }

    const reputations = await options.database.reputation.findAndCountAll({
      where,
      include,
      offset,
      limit,
      transaction,
    });
    return reputations;
  }

  static async incrementPositive(userId: string, options: IRepositoryOptions) {
    const transaction = await SequelizeRepository.getTransaction(options);
    const reputation = await options.database.reputation.increment(
      {
        positive: 1,
        total: 1,
      },
      {
        where: { userId },
        transaction,
      }
    );
    return reputation;
  }

  static async incrementNegative(userId: string, options: IRepositoryOptions) {
    const transaction = await SequelizeRepository.getTransaction(options);
    const reputation = await options.database.reputation.increment(
      {
        negative: 1,
        total: 1,
      },
      {
        where: { userId },
        transaction,
      }
    );
    return reputation;
  }
}

