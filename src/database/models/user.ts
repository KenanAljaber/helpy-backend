export default (sequelize: any, DataTypes: any) => {
  const User = sequelize.define(
    "user",
    {
      id: {
        type: DataTypes.UUID,
        primaryKey: true,
        defaultValue: DataTypes.UUIDV4,
      },
      name: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
      },
      phone: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      helpWay: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      photoLink: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      timesHelped: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      timesGotHelped: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      latitude: {
        type: DataTypes.DECIMAL(10, 8),
        allowNull: true,
      },
      longitude: {
        type: DataTypes.DECIMAL(11, 8),
        allowNull: true,
      },
      hashedPassword: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      lastLogin: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      roleId: {
        type: DataTypes.UUID,
        allowNull: true,
        references: {
          model: 'roles',
          key: 'id',
        },
      },
      reputation: {
        type: DataTypes.DECIMAL(3, 2), // Allows values like 4.75
        allowNull: false,
        defaultValue: 0.00,
        validate: {
          min: 0,
          max: 5,
        },
      },
    },
    {
      timestamps: true,
      indexes: [
        {
          unique: true,
          fields: ["email"],
        },
        {
          fields: ["phone"],
        },
        {
          fields: ["helpWay"],
        },
        {
          fields: ["roleId"],
        },
        {
          fields: ["reputation"],
        },
      ],
    }
  );

  User.associate = (models: any) => {
    User.hasMany(models.userPlan, {
      foreignKey: "userId",
    });
    User.belongsTo(models.role, {
      foreignKey: "roleId",
    });
    // User.hasOne(models.reputation, {
    //   foreignKey: "userId",
    // });
    User.hasMany(models.request, {
      foreignKey: "requesterId",
      as: "requestsAsRequester",
    });
    User.hasMany(models.request, {
      foreignKey: "helperId",
      as: "requestsAsHelper",
    });
    User.hasMany(models.conversation, {
      foreignKey: "user1Id",
      as: "conversationsAsUser1",
    });
    User.hasMany(models.conversation, {
      foreignKey: "user2Id",
      as: "conversationsAsUser2",
    });
    User.hasMany(models.message, {
      foreignKey: "senderId",
      as: "messages",
    });
  };

  return User;
};

