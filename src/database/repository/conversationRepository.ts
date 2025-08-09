import { IRepositoryOptions } from "../../config/interfaces/iRepositoryOptions";
import SequelizeRepository from "../../config/sequelizeRepository";
import { IConversationDTO } from "../DTO/IuserDTOs";

export default class ConversationRepository {
  static async create(data: IConversationDTO, options: IRepositoryOptions) {
    const transaction = await SequelizeRepository.getTransaction(options);
    
    // Debug logging to see what data is being passed to Sequelize
    console.log('ConversationRepository.create - Data being passed to Sequelize:', JSON.stringify(data, null, 2));
    
    const conversation = await options.database.conversation.create(data, {
      transaction,
    });
    return conversation;
  }

  static async findById(id: string, options: IRepositoryOptions) {
    const transaction = await SequelizeRepository.getTransaction(options);
    const conversation = await options.database.conversation.findOne({
      where: { id },
      include: [
        {
          model: options.database.user,
          as: "user1",
          attributes: ["id", "name", "email", "photoLink"],
        },
        {
          model: options.database.user,
          as: "user2",
          attributes: ["id", "name", "email", "photoLink"],
        },
        {
          model: options.database.request,
          attributes: ["id", "message", "status"],
        },
      ],
      transaction,
    });
    return conversation;
  }

  static async findByUserId(userId: string, options: IRepositoryOptions) {
    const transaction = await SequelizeRepository.getTransaction(options);
    const conversations = await options.database.conversation.findAll({
      where: {
        [options.database.Sequelize.Op.or]: [
          { user1Id: userId },
          { user2Id: userId },
        ],
      },
      include: [
        {
          model: options.database.user,
          as: "user1",
          attributes: ["id", "name", "email", "photoLink"],
        },
        {
          model: options.database.user,
          as: "user2",
          attributes: ["id", "name", "email", "photoLink"],
        },
        {
          model: options.database.request,
          attributes: ["id", "message", "status"],
        },
      ],
      order: [["lastMessageAt", "DESC"]],
      transaction,
    });
    return conversations;
  }

  static async findByRequestId(requestId: string, options: IRepositoryOptions) {
    const transaction = await SequelizeRepository.getTransaction(options);
    const conversation = await options.database.conversation.findOne({
      where: { requestId },
      include: [
        {
          model: options.database.user,
          as: "user1",
          attributes: ["id", "name", "email", "photoLink"],
        },
        {
          model: options.database.user,
          as: "user2",
          attributes: ["id", "name", "email", "photoLink"],
        },
        {
          model: options.database.request,
          attributes: ["id", "message", "status"],
        },
      ],
      transaction,
    });
    return conversation;
  }

  static async findByUsers(
    user1Id: string,
    user2Id: string,
    options: IRepositoryOptions
  ) {
    const transaction = await SequelizeRepository.getTransaction(options);
    const conversation = await options.database.conversation.findOne({
      where: {
        [options.database.Sequelize.Op.or]: [
          { user1Id, user2Id },
          { user1Id: user2Id, user2Id: user1Id },
        ],
      },
      include: [
        {
          model: options.database.user,
          as: "user1",
          attributes: ["id", "name", "email", "photoLink"],
        },
        {
          model: options.database.user,
          as: "user2",
          attributes: ["id", "name", "email", "photoLink"],
        },
        {
          model: options.database.request,
          attributes: ["id", "message", "status"],
        },
      ],
      transaction,
    });
    return conversation;
  }

  static async findByStatus(status: string, options: IRepositoryOptions) {
    const transaction = await SequelizeRepository.getTransaction(options);
    const conversations = await options.database.conversation.findAll({
      where: { status },
      include: [
        {
          model: options.database.user,
          as: "user1",
          attributes: ["id", "name", "email", "photoLink"],
        },
        {
          model: options.database.user,
          as: "user2",
          attributes: ["id", "name", "email", "photoLink"],
        },
        {
          model: options.database.request,
          attributes: ["id", "message", "status"],
        },
      ],
      order: [["lastMessageAt", "DESC"]],
      transaction,
    });
    return conversations;
  }

  static async update(
    id: string,
    data: Partial<IConversationDTO>,
    options: IRepositoryOptions
  ) {
    const transaction = await SequelizeRepository.getTransaction(options);
    const conversation = await options.database.conversation.update(data, {
      where: { id },
      transaction,
    });
    return conversation;
  }

  static async updateLastMessage(
    id: string,
    lastMessageAt: Date,
    options: IRepositoryOptions
  ) {
    const transaction = await SequelizeRepository.getTransaction(options);
    const conversation = await options.database.conversation.update(
      { lastMessageAt },
      {
        where: { id },
        transaction,
      }
    );
    return conversation;
  }

  static async updateUnreadCount(
    id: string,
    unreadCount: number,
    options: IRepositoryOptions
  ) {
    const transaction = await SequelizeRepository.getTransaction(options);
    const conversation = await options.database.conversation.update(
      { unreadCount },
      {
        where: { id },
        transaction,
      }
    );
    return conversation;
  }

  static async incrementUnreadCount(id: string, options: IRepositoryOptions) {
    const transaction = await SequelizeRepository.getTransaction(options);
    const conversation = await options.database.conversation.increment(
      { unreadCount: 1 },
      {
        where: { id },
        transaction,
      }
    );
    return conversation;
  }

  static async resetUnreadCount(id: string, options: IRepositoryOptions) {
    const transaction = await SequelizeRepository.getTransaction(options);
    const conversation = await options.database.conversation.update(
      { unreadCount: 0 },
      {
        where: { id },
        transaction,
      }
    );
    return conversation;
  }

  static async updateStatus(
    id: string,
    status: string,
    options: IRepositoryOptions
  ) {
    const transaction = await SequelizeRepository.getTransaction(options);
    const conversation = await options.database.conversation.update(
      { status },
      {
        where: { id },
        transaction,
      }
    );
    return conversation;
  }

  static async delete(id: string, options: IRepositoryOptions) {
    const transaction = await SequelizeRepository.getTransaction(options);
    const conversation = await options.database.conversation.destroy({
      where: { id },
      transaction,
    });
    return conversation;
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
        as: "user1",
        attributes: ["id", "name", "email", "photoLink"],
      },
      {
        model: options.database.user,
        as: "user2",
        attributes: ["id", "name", "email", "photoLink"],
      },
      {
        model: options.database.request,
        attributes: ["id", "message", "status"],
      },
    ];

    if (filter) {
      if (filter.user1Id) {
        where.user1Id = filter.user1Id;
      }
      if (filter.user2Id) {
        where.user2Id = filter.user2Id;
      }
      if (filter.requestId) {
        where.requestId = filter.requestId;
      }
      if (filter.status) {
        where.status = filter.status;
      }
    }

    const conversations = await options.database.conversation.findAndCountAll({
      where,
      include,
      offset,
      limit,
      order: [["lastMessageAt", "DESC"]],
      transaction,
    });
    return conversations;
  }

  static async getUnreadCount(userId: string, options: IRepositoryOptions) {
    const transaction = await SequelizeRepository.getTransaction(options);
    const result = await options.database.conversation.findAll({
      where: {
        [options.database.Sequelize.Op.or]: [
          { user1Id: userId },
          { user2Id: userId },
        ],
      },
      attributes: [
        [options.database.Sequelize.fn("SUM", "unreadCount"), "totalUnread"],
      ],
      transaction,
    });
    return result[0]?.dataValues?.totalUnread || 0;
  }
}

