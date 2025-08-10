export default function (sequelize: any, DataTypes: any) {
  const Feedback = sequelize.define(
    "feedback",
    {
      id: {
        type: DataTypes.UUID,
        primaryKey: true,
        defaultValue: DataTypes.UUIDV4,
      },
      comment: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      rating: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
          min: 1,
          max: 5,
        },
      },
      authorId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: 'users',
          key: 'id',
        },
      },
      authorName: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      authorPhotoLink: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      recipientId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: 'users',
          key: 'id',
        },
      },
      conversationId: {
        type: DataTypes.UUID,
        allowNull: true,
        references: {
          model: 'conversations',
          key: 'id',
        },
      },
      requestId: {
        type: DataTypes.UUID,
        allowNull: true,
        references: {
          model: 'requests',
          key: 'id',
        },
      },
      isAnonymous: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      status: {
        type: DataTypes.ENUM('active', 'hidden', 'reported'),
        allowNull: false,
        defaultValue: 'active',
      },
    },
    {
      timestamps: true,
      indexes: [
        {
          fields: ["recipientId"],
        },
        {
          fields: ["authorId"],
        },
        {
          fields: ["rating"],
        },
        {
          fields: ["status"],
        },
        {
          fields: ["createdAt"],
        },
        // Composite index for checking if user already rated another user
        {
          unique: true,
          fields: ["authorId", "recipientId"],
        },
      ],
    }
  );

  Feedback.associate = function (models: any) {
    // Feedback belongs to the author (user who wrote the feedback)
    Feedback.belongsTo(models.user, {
      foreignKey: "authorId",
      as: "author",
    });

    // Feedback belongs to the recipient (user who receives the feedback)
    Feedback.belongsTo(models.user, {
      foreignKey: "recipientId",
      as: "recipient",
    });

    // Feedback can be associated with a conversation
    Feedback.belongsTo(models.conversation, {
      foreignKey: "conversationId",
      as: "conversation",
    });

    // Feedback can be associated with a request
    Feedback.belongsTo(models.request, {
      foreignKey: "requestId",
      as: "request",
    });
  };

  return Feedback;
}
