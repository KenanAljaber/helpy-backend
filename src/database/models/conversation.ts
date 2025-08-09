export default function (sequelize: any, DataTypes: any) {
  const Conversation = sequelize.define(
    "conversation",
    {
      id: {
        type: DataTypes.UUID,
        primaryKey: true,
        defaultValue: DataTypes.UUIDV4,
      },
      requestId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: 'requests',
          key: 'id',
        },
      },
      user1Id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: 'users',
          key: 'id',
        },
      },
      user1Name: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      user1PhotoLink: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      user2Id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: 'users',
          key: 'id',
        },
      },
      user2Name: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      user2PhotoLink: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      status: {
        type: DataTypes.ENUM('active', 'archived', 'blocked'),
        allowNull: false,
        defaultValue: 'active',
      },
      lastMessageAt: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      unreadCount: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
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
          fields: ["requestId"],
        },
        {
          fields: ["user1Id"],
        },
        {
          fields: ["user2Id"],
        },
        {
          fields: ["status"],
        },
        {
          fields: ["lastMessageAt"],
        },
      ],
    }
  );

  Conversation.associate = function (models: any) {
    Conversation.belongsTo(models.request, {
      foreignKey: "requestId",
    });
    Conversation.belongsTo(models.user, {
      foreignKey: "user1Id",
      as: "user1",
    });
    Conversation.belongsTo(models.user, {
      foreignKey: "user2Id",
      as: "user2",
    });
    Conversation.hasMany(models.message, {
      foreignKey: "conversationId",
      as: "messages",
    });
  };

  return Conversation;
}

