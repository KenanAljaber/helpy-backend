import { IRepositoryOptions } from "../../config/interfaces/iRepositoryOptions";
import SequelizeRepository from "../../config/sequelizeRepository";
import { IRequestDTO } from "../DTO/IuserDTOs";

export default class RequestRepository {
  static async create(data: IRequestDTO, options: IRepositoryOptions) {
    const transaction = await SequelizeRepository.getTransaction(options);
    const request = await options.database.request.create(data, {
      transaction,
    });
    return request;
  }

  static async findById(id: string, options: IRepositoryOptions) {
    const transaction = await SequelizeRepository.getTransaction(options);
    const request = await options.database.request.findOne({
      where: { id },
      include: [
        {
          model: options.database.user,
          as: "requester",
          attributes: ["id", "name", "email", "photoLink"],
        },
        {
          model: options.database.user,
          as: "helper",
          attributes: ["id", "name", "email", "photoLink"],
        },
      ],
      transaction,
    });
    return request;
  }

  static async findByRequesterId(
    requesterId: string,
    options: IRepositoryOptions
  ) {
    const transaction = await SequelizeRepository.getTransaction(options);
    const requests = await options.database.request.findAll({
      where: { requesterId },
      include: [
        {
          model: options.database.user,
          as: "requester",
          attributes: ["id", "name", "email", "photoLink"],
        },
        {
          model: options.database.user,
          as: "helper",
          attributes: ["id", "name", "email", "photoLink"],
        },
      ],
      order: [["createdAt", "DESC"]],
      transaction,
    });
    return requests;
  }

  static async findByHelperId(helperId: string, options: IRepositoryOptions) {
    const transaction = await SequelizeRepository.getTransaction(options);
    const requests = await options.database.request.findAll({
      where: { helperId },
      include: [
        {
          model: options.database.user,
          as: "requester",
          attributes: ["id", "name", "email", "photoLink"],
        },
        {
          model: options.database.user,
          as: "helper",
          attributes: ["id", "name", "email", "photoLink"],
        },
      ],
      order: [["createdAt", "DESC"]],
      transaction,
    });
    return requests;
  }

  static async findByStatus(status: string, options: IRepositoryOptions) {
    const transaction = await SequelizeRepository.getTransaction(options);
    const requests = await options.database.request.findAll({
      where: { status },
      include: [
        {
          model: options.database.user,
          as: "requester",
          attributes: ["id", "name", "email", "photoLink"],
        },
        {
          model: options.database.user,
          as: "helper",
          attributes: ["id", "name", "email", "photoLink"],
        },
      ],
      order: [["createdAt", "DESC"]],
      transaction,
    });
    return requests;
  }

  static async findNearbyRequests(
    latitude: number,
    longitude: number,
    radius: number = 10, // km
    options: IRepositoryOptions
  ) {
    const transaction = await SequelizeRepository.getTransaction(options);
    const requests = await options.database.request.findAll({
      where: {
        status: "pending",
        latitude: {
          [options.database.Sequelize.Op.between]: [
            latitude - radius / 111.32,
            latitude + radius / 111.32,
          ],
        },
        longitude: {
          [options.database.Sequelize.Op.between]: [
            longitude - radius / (111.32 * Math.cos(latitude * Math.PI / 180)),
            longitude + radius / (111.32 * Math.cos(latitude * Math.PI / 180)),
          ],
        },
      },
      include: [
        {
          model: options.database.user,
          as: "requester",
          attributes: ["id", "name", "email", "photoLink"],
        },
        {
          model: options.database.user,
          as: "helper",
          attributes: ["id", "name", "email", "photoLink"],
        },
      ],
      order: [["createdAt", "DESC"]],
      transaction,
    });
    return requests;
  }

  static async update(
    id: string,
    data: Partial<IRequestDTO>,
    options: IRepositoryOptions
  ) {
    const transaction = await SequelizeRepository.getTransaction(options);
    const request = await options.database.request.update(data, {
      where: { id },
      transaction,
    });
    return request;
  }

  static async updateStatus(
    id: string,
    status: string,
    options: IRepositoryOptions
  ) {
    const transaction = await SequelizeRepository.getTransaction(options);
    const updateData: any = { status };
    
    // Set timestamp based on status
    switch (status) {
      case "accepted":
        updateData.acceptedAt = new Date();
        break;
      case "completed":
        updateData.completedAt = new Date();
        break;
      case "rejected":
        updateData.rejectedAt = new Date();
        break;
    }

    const request = await options.database.request.update(updateData, {
      where: { id },
      transaction,
    });
    return request;
  }

  static async delete(id: string, options: IRepositoryOptions) {
    const transaction = await SequelizeRepository.getTransaction(options);
    const request = await options.database.request.destroy({
      where: { id },
      transaction,
    });
    return request;
  }

  static async findAll(
    filter: any,
    offset: number = 0,
    limit: number = 10,
    options: IRepositoryOptions
  ) {
    const transaction = await SequelizeRepository.getTransaction(options);
    let where: any = {};
    let include: any = [
      {
        model: options.database.user,
        as: "requester",
        attributes: ["id", "name", "email", "photoLink"],
      },
      {
        model: options.database.user,
        as: "helper",
        attributes: ["id", "name", "email", "photoLink"],
      },
    ];

    if (filter) {
      if (filter.requesterId) {
        where.requesterId = filter.requesterId;
      }
      if (filter.helperId) {
        where.helperId = filter.helperId;
      }
      if (filter.status) {
        where.status = filter.status;
      }
      if (filter.latitude && filter.longitude && filter.radius) {
        where.latitude = {
          [options.database.Sequelize.Op.between]: [
            filter.latitude - filter.radius / 111.32,
            filter.latitude + filter.radius / 111.32,
          ],
        };
        where.longitude = {
          [options.database.Sequelize.Op.between]: [
            filter.longitude - filter.radius / (111.32 * Math.cos(filter.latitude * Math.PI / 180)),
            filter.longitude + filter.radius / (111.32 * Math.cos(filter.latitude * Math.PI / 180)),
          ],
        };
      }
    }

    const requests = await options.database.request.findAndCountAll({
      where,
      include,
      offset,
      limit,
      order: [["createdAt", "DESC"]],
      transaction,
    });
    return requests;
  }

  static async getRequestStats(userId: string, options: IRepositoryOptions) {
    const transaction = await SequelizeRepository.getTransaction(options);
    
    const stats = await options.database.request.findAll({
      where: {
        [options.database.Sequelize.Op.or]: [
          { requesterId: userId },
          { helperId: userId },
        ],
      },
      attributes: [
        "status",
        [options.database.Sequelize.fn("COUNT", "*"), "count"],
      ],
      group: ["status"],
      transaction,
    });
    
    return stats;
  }
}

