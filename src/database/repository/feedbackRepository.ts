import { IRepositoryOptions } from "../../config/interfaces/iRepositoryOptions";
import SequelizeRepository from "../../config/sequelizeRepository";
import { IFeedbackDTO } from "../DTO/IuserDTOs";

export default class FeedbackRepository {
  static async create(data: IFeedbackDTO, options: IRepositoryOptions) {
    const transaction = await SequelizeRepository.getTransaction(options);
    const feedback = await options.database.feedback.create(data, {
      transaction,
    });
    return feedback;
  }

  static async findById(id: string, options: IRepositoryOptions) {
    const transaction = await SequelizeRepository.getTransaction(options);
    const feedback = await options.database.feedback.findOne({
      where: { id },
      include: [
        {
          model: options.database.user,
          as: "author",
          attributes: ["id", "name", "email", "photoLink"],
        },
        {
          model: options.database.user,
          as: "recipient",
          attributes: ["id", "name", "email", "photoLink"],
        },
        {
          model: options.database.conversation,
          as: "conversation",
          attributes: ["id", "status"],
        },
        {
          model: options.database.request,
          as: "request",
          attributes: ["id", "message", "status"],
        },
      ],
      transaction,
    });
    return feedback;
  }

  static async findByRecipientId(recipientId: string, options: IRepositoryOptions) {
    const transaction = await SequelizeRepository.getTransaction(options);
    const feedbacks = await options.database.feedback.findAll({
      where: { 
        recipientId,
        status: 'active'
      },
      include: [
        {
          model: options.database.user,
          as: "author",
          attributes: ["id", "name", "email", "photoLink"],
        },
      ],
      order: [["createdAt", "DESC"]],
      transaction,
    });
    return feedbacks;
  }

  static async findByAuthorId(authorId: string, options: IRepositoryOptions) {
    const transaction = await SequelizeRepository.getTransaction(options);
    const feedbacks = await options.database.feedback.findAll({
      where: { authorId },
      include: [
        {
          model: options.database.user,
          as: "recipient",
          attributes: ["id", "name", "email", "photoLink"],
        },
      ],
      order: [["createdAt", "DESC"]],
      transaction,
    });
    return feedbacks;
  }

  static async findByAuthorAndRecipient(
    authorId: string,
    recipientId: string,
    options: IRepositoryOptions
  ) {
    const transaction = await SequelizeRepository.getTransaction(options);
    const feedback = await options.database.feedback.findOne({
      where: { 
        authorId,
        recipientId
      },
      include: [
        {
          model: options.database.user,
          as: "author",
          attributes: ["id", "name", "email", "photoLink"],
        },
        {
          model: options.database.user,
          as: "recipient",
          attributes: ["id", "name", "email", "photoLink"],
        },
      ],
      transaction,
    });
    return feedback;
  }

  static async findByConversationId(conversationId: string, options: IRepositoryOptions) {
    const transaction = await SequelizeRepository.getTransaction(options);
    const feedbacks = await options.database.feedback.findAll({
      where: { conversationId },
      include: [
        {
          model: options.database.user,
          as: "author",
          attributes: ["id", "name", "email", "photoLink"],
        },
        {
          model: options.database.user,
          as: "recipient",
          attributes: ["id", "name", "email", "photoLink"],
        },
      ],
      order: [["createdAt", "DESC"]],
      transaction,
    });
    return feedbacks;
  }

  static async update(
    id: string,
    data: Partial<IFeedbackDTO>,
    options: IRepositoryOptions
  ) {
    const transaction = await SequelizeRepository.getTransaction(options);
    const feedback = await options.database.feedback.update(data, {
      where: { id },
      transaction,
    });
    return feedback;
  }

  static async delete(id: string, options: IRepositoryOptions) {
    const transaction = await SequelizeRepository.getTransaction(options);
    const feedback = await options.database.feedback.destroy({
      where: { id },
      transaction,
    });
    return feedback;
  }

  static async findAll(
    filter: any,
    offset: number = 0,
    limit: number = 10,
    options: IRepositoryOptions
  ) {
    const transaction = await SequelizeRepository.getTransaction(options);
    let where: any = { status: 'active' };
    let include: any = [
      {
        model: options.database.user,
        as: "author",
        attributes: ["id", "name", "email", "photoLink"],
      },
      {
        model: options.database.user,
        as: "recipient",
        attributes: ["id", "name", "email", "photoLink"],
      },
    ];

    if (filter) {
      if (filter.recipientId) {
        where.recipientId = filter.recipientId;
      }
      if (filter.authorId) {
        where.authorId = filter.authorId;
      }
      if (filter.rating) {
        where.rating = filter.rating;
      }
      if (filter.minRating) {
        where.rating = {
          [options.database.Sequelize.Op.gte]: filter.minRating,
        };
      }
      if (filter.maxRating) {
        where.rating = {
          [options.database.Sequelize.Op.lte]: filter.maxRating,
        };
      }
      if (filter.conversationId) {
        where.conversationId = filter.conversationId;
      }
      if (filter.requestId) {
        where.requestId = filter.requestId;
      }
      if (filter.isAnonymous !== undefined) {
        where.isAnonymous = filter.isAnonymous;
      }
    }

    const feedbacks = await options.database.feedback.findAndCountAll({
      where,
      include,
      offset,
      limit,
      order: [["createdAt", "DESC"]],
      transaction,
    });
    return feedbacks;
  }

  static async getAverageRating(recipientId: string, options: IRepositoryOptions) {
    const transaction = await SequelizeRepository.getTransaction(options);
    const result = await options.database.feedback.findOne({
      where: { 
        recipientId,
        status: 'active'
      },
      attributes: [
        [options.database.Sequelize.fn("AVG", "rating"), "averageRating"],
        [options.database.Sequelize.fn("COUNT", "rating"), "totalRatings"],
      ],
      transaction,
    });
    return {
      averageRating: parseFloat(result?.dataValues?.averageRating || "0"),
      totalRatings: parseInt(result?.dataValues?.totalRatings || "0"),
    };
  }

  static async getRatingDistribution(recipientId: string, options: IRepositoryOptions) {
    const transaction = await SequelizeRepository.getTransaction(options);
    const results = await options.database.feedback.findAll({
      where: { 
        recipientId,
        status: 'active'
      },
      attributes: [
        "rating",
        [options.database.Sequelize.fn("COUNT", "rating"), "count"],
      ],
      group: ["rating"],
      order: [["rating", "ASC"]],
      transaction,
    });

    const distribution: { [key: number]: number } = {};
    for (let i = 1; i <= 5; i++) {
      distribution[i] = 0;
    }

    results.forEach((result: any) => {
      distribution[result.rating] = parseInt(result.dataValues.count);
    });

    return distribution;
  }
}
