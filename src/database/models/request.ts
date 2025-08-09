export default function (sequelize: any, DataTypes: any) {
  const Request = sequelize.define(
    "request",
    {
      id: {
        type: DataTypes.UUID,
        primaryKey: true,
        defaultValue: DataTypes.UUIDV4,
      },
      message: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      status: {
        type: DataTypes.ENUM('pending', 'accepted', 'rejected', 'completed', 'cancelled'),
        allowNull: false,
        defaultValue: 'pending',
      },
      requesterId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: 'users',
          key: 'id',
        },
      },
      requesterName: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      requesterPhotoLink: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      helperId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: 'users',
          key: 'id',
        },
      },
      helperName: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      helperPhotoLink: {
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
      locationAddress: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      acceptedAt: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      completedAt: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      rejectedAt: {
        type: DataTypes.DATE,
        allowNull: true,
      },
    },
    {
      timestamps: true,
      indexes: [
        {
          fields: ["requesterId"],
        },
        {
          fields: ["helperId"],
        },
        {
          fields: ["status"],
        },
        {
          fields: ["createdAt"],
        },
      ],
    }
  );

  Request.associate = function (models: any) {
    Request.belongsTo(models.user, {
      foreignKey: "requesterId",
      as: "requester",
    });
    Request.belongsTo(models.user, {
      foreignKey: "helperId",
      as: "helper",
    });
    Request.hasMany(models.conversation, {
      foreignKey: "requestId",
    });
  };

  return Request;
}

