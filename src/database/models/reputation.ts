export default function (sequelize: any, DataTypes: any) {
  const Reputation = sequelize.define(
    "reputation",
    {
      id: {
        type: DataTypes.UUID,
        primaryKey: true,
        defaultValue: DataTypes.UUIDV4,
      },
      userId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: 'users',
          key: 'id',
        },
      },
      positive: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      negative: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      total: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
    },
    {
      timestamps: true,
      indexes: [
        {
          unique: true,
          fields: ["userId"],
        },
        {
          fields: ["positive"],
        },
        {
          fields: ["negative"],
        },
      ],
    }
  );

  Reputation.associate = function (models: any) {
    Reputation.belongsTo(models.user, {
      foreignKey: "userId",
    });
  };

  return Reputation;
}
