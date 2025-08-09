export default function (sequelize: any, DataTypes: any) {
  const Message = sequelize.define(
    "message",
    {
      id: {
        type: DataTypes.UUID,
        primaryKey: true,
        defaultValue: DataTypes.UUIDV4,
      },
      conversationId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: 'conversations',
          key: 'id',
        },
      },
      senderId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: 'users',
          key: 'id',
        },
      },
      senderName: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      senderPhotoLink: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      type: {
        type: DataTypes.ENUM('text', 'image', 'location', 'system'),
        allowNull: false,
        defaultValue: 'text',
      },
      content: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      imageUrl: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      latitude: {
        type: DataTypes.DECIMAL(10, 8),
        allowNull: true,
      },
      longitude: {
        type: DataTypes.DECIMAL(11, 8),
        allowNull: true,
      },
      isRead: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      readAt: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      metadata: {
        type: DataTypes.JSON,
        allowNull: true,
      },
    },
    {
      timestamps: true,
      indexes: [
        {
          fields: ["conversationId"],
        },
        {
          fields: ["senderId"],
        },
        {
          fields: ["type"],
        },
        {
          fields: ["isRead"],
        },
        {
          fields: ["createdAt"],
        },
      ],
    }
  );

  Message.associate = function (models: any) {
    Message.belongsTo(models.conversation, {
      foreignKey: "conversationId",
    });
    Message.belongsTo(models.user, {
      foreignKey: "senderId",
      as: "sender",
    });
  };

  return Message;
}

