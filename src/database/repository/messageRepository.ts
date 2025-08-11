import { IRepositoryOptions } from "../../config/interfaces/iRepositoryOptions";
import SequelizeRepository from "../../config/sequelizeRepository";
import { IMessageDTO } from "../DTO/IuserDTOs";

export default class MessageRepository {
  static async create(data: IMessageDTO, options: IRepositoryOptions) {
    const transaction = await SequelizeRepository.getTransaction(options);
    const message = await options.database.message.create(data, {
      transaction,
    });
    return message;
  }

  static async findById(id: string, options: IRepositoryOptions) {
    const transaction = await SequelizeRepository.getTransaction(options);
    const message = await options.database.message.findOne({
      where: { id },
      include: [
        {
          model: options.database.user,
          as: "sender",
          attributes: ["id", "name", "email", "photoLink"],
        },
        {
          model: options.database.conversation,
          attributes: ["id", "user1Id", "user2Id"],
        },
      ],
      transaction,
    });
    return message;
  }

  static async findByConversationId(
    conversationId: string,
    options: IRepositoryOptions
  ) {
    const transaction = await SequelizeRepository.getTransaction(options);
    console.log(`[+] findByConversationId: ${conversationId}`);
    
    const messages = await options.database.message.findAll({
      where: { conversationId },
      include: [
        {
          model: options.database.user,
          as: "sender",
          attributes: ["id", "name", "email", "photoLink"],
        },
      ],
      order: [["createdAt", "ASC"]],
      transaction,
    });
    return messages;
  }

  static async findByConversationIdPaginated(
    conversationId: string,
    offset: number = 0,
    limit: number = 50,
    options: IRepositoryOptions
  ) {
    const transaction = await SequelizeRepository.getTransaction(options);
    console.log(`[+] findByConversationIdPaginated: ${conversationId}`);
    const messages = await options.database.message.findAndCountAll({
      where: { conversationId },
      order: [['createdAt', 'DESC']],
      include: [
        {
          model: options.database.user,
          as: "sender",
          attributes: ["id", "name", "email", "photoLink"],
        },
      ],
      offset,
      limit,
      transaction,
    });
    messages.rows = messages.rows.reverse();
    return messages;
  }

  static async findBySenderId(senderId: string, options: IRepositoryOptions) {
    const transaction = await SequelizeRepository.getTransaction(options);
    const messages = await options.database.message.findAll({
      where: { senderId },
      include: [
        {
          model: options.database.user,
          as: "sender",
          attributes: ["id", "name", "email", "photoLink"],
        },
        {
          model: options.database.conversation,
          attributes: ["id", "user1Id", "user2Id"],
        },
      ],
      order: [["createdAt", "DESC"]],
      transaction,
    });
    return messages;
  }

  static async findByType(type: string, options: IRepositoryOptions) {
    const transaction = await SequelizeRepository.getTransaction(options);
    const messages = await options.database.message.findAll({
      where: { type },
      include: [
        {
          model: options.database.user,
          as: "sender",
          attributes: ["id", "name", "email", "photoLink"],
        },
        {
          model: options.database.conversation,
          attributes: ["id", "user1Id", "user2Id"],
        },
      ],
      order: [["createdAt", "DESC"]],
      transaction,
    });
    return messages;
  }

  static async findUnreadByConversationId(
    conversationId: string,
    options: IRepositoryOptions
  ) {
    const transaction = await SequelizeRepository.getTransaction(options);
    const messages = await options.database.message.findAll({
      where: { conversationId, isRead: false },
      include: [
        {
          model: options.database.user,
          as: "sender",
          attributes: ["id", "name", "email", "photoLink"],
        },
      ],
      order: [["createdAt", "ASC"]],
      transaction,
    });
    return messages;
  }

  static async findUnreadByUserId(userId: string, options: IRepositoryOptions) {
    const transaction = await SequelizeRepository.getTransaction(options);
    const messages = await options.database.message.findAll({
      where: { isRead: false },
      include: [
        {
          model: options.database.user,
          as: "sender",
          attributes: ["id", "name", "email", "photoLink"],
        },
        {
          model: options.database.conversation,
          where: {
            [options.database.Sequelize.Op.or]: [
              { user1Id: userId },
              { user2Id: userId },
            ],
          },
          attributes: ["id", "user1Id", "user2Id"],
        },
      ],
      order: [["createdAt", "DESC"]],
      transaction,
    });
    return messages;
  }

  static async update(
    id: string,
    data: Partial<IMessageDTO>,
    options: IRepositoryOptions
  ) {
    const transaction = await SequelizeRepository.getTransaction(options);
    const message = await options.database.message.update(data, {
      where: { id },
      transaction,
    });
    return message;
  }

  static async markAsRead(id: string, options: IRepositoryOptions) {
    const transaction = await SequelizeRepository.getTransaction(options);
    const message = await options.database.message.update(
      { isRead: true, readAt: new Date() },
      {
        where: { id },
        transaction,
      }
    );
    return message;
  }

  static async markAllAsRead(
    conversationId: string,
    userId: string,
    options: IRepositoryOptions
  ) {
    const transaction = await SequelizeRepository.getTransaction(options);
    const messages = await options.database.message.update(
      { isRead: true, readAt: new Date() },
      {
        where: {
          conversationId,
          senderId: { [options.database.Sequelize.Op.ne]: userId },
          isRead: false,
        },
        transaction,
      }
    );
    return messages;
  }

  static async delete(id: string, options: IRepositoryOptions) {
    const transaction = await SequelizeRepository.getTransaction(options);
    const message = await options.database.message.destroy({
      where: { id },
      transaction,
    });
    return message;
  }

  static async deleteByConversationId(
    conversationId: string,
    options: IRepositoryOptions
  ) {
    const transaction = await SequelizeRepository.getTransaction(options);
    const messages = await options.database.message.destroy({
      where: { conversationId },
      transaction,
    });
    return messages;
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
        as: "sender",
        attributes: ["id", "name", "email", "photoLink"],
      },
      {
        model: options.database.conversation,
        attributes: ["id", "user1Id", "user2Id"],
      },
    ];

    if (filter) {
      if (filter.conversationId) {
        where.conversationId = filter.conversationId;
      }
      if (filter.senderId) {
        where.senderId = filter.senderId;
      }
      if (filter.type) {
        where.type = filter.type;
      }
      if (filter.isRead !== undefined) {
        where.isRead = filter.isRead;
      }
      if (filter.content) {
        where.content = {
          [options.database.Sequelize.Op.iLike]: `%${filter.content}%`,
        };
      }
    }

    const messages = await options.database.message.findAndCountAll({
      where,
      include,
      offset,
      limit,
      order: [["createdAt", "DESC"]],
      transaction,
    });
    return messages;
  }

  static async searchMessages(
    query: string,
    userId: string,
    options: IRepositoryOptions
  ) {
    const transaction = await SequelizeRepository.getTransaction(options);
    const messages = await options.database.message.findAll({
      where: {
        content: {
          [options.database.Sequelize.Op.iLike]: `%${query}%`,
        },
      },
      include: [
        {
          model: options.database.user,
          as: "sender",
          attributes: ["id", "name", "email", "photoLink"],
        },
        {
          model: options.database.conversation,
          where: {
            [options.database.Sequelize.Op.or]: [
              { user1Id: userId },
              { user2Id: userId },
            ],
          },
          attributes: ["id", "user1Id", "user2Id"],
        },
      ],
      order: [["createdAt", "DESC"]],
      transaction,
    });
    return messages;
  }

  static async getMessageStats(userId: string, options: IRepositoryOptions) {
    const transaction = await SequelizeRepository.getTransaction(options);
    
    const stats = await options.database.message.findAll({
      where: { senderId: userId },
      attributes: [
        "type",
        [options.database.Sequelize.fn("COUNT", "*"), "count"],
      ],
      group: ["type"],
      transaction,
    });
    
    return stats;
  }

  static async getLastMessageByConversationId(
    conversationId: string,
    options: IRepositoryOptions
  ) {
    const transaction = await SequelizeRepository.getTransaction(options);
    const message = await options.database.message.findOne({
      where: { conversationId },
      include: [
        {
          model: options.database.user,
          as: "sender",
          attributes: ["id", "name", "email", "photoLink"],
        },
      ],
      order: [["createdAt", "DESC"]],
      transaction,
    });
    return message;
  }
}

