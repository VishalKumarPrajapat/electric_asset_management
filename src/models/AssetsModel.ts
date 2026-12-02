
import { DataTypes } from "sequelize";
import { sequelize } from "../config/db";

const AssetsModel = sequelize.define(
  "assets",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },
    area_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    category_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    asset_code: {
      type: DataTypes.STRING(55),
      allowNull: false,
    },
    name: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    description: {
      type: DataTypes.STRING(555),
      allowNull: true,
    },
    qty: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    status: {
      type: DataTypes.TINYINT,
      allowNull: false,
    },
    created_at: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    update_dat: {
      type: DataTypes.DATE,
      allowNull: false,
    },
  },
  {
    tableName: "assets",
    timestamps: false,
  }
);

export { AssetsModel };
