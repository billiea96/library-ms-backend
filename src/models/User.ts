import { DataTypes, Model, Optional } from "sequelize";
import sequelize from "../config/database";

interface UserAttributes {
  id: number;
  username: string;
  password: string;
  role: string;
}

interface UserCreationAttributes
  extends Optional<UserAttributes, "id" | "username" | "role" | "password"> {}

class User
  extends Model<UserAttributes, UserCreationAttributes>
  implements UserAttributes
{
  public id!: number;
  public username!: string;
  public password!: string;
  public role!: string;
}

User.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    username: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    password: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    role: {
      type: DataTypes.ENUM("admin", "librarian", "member"),
      defaultValue: "member",
    },
  },
  {
    sequelize,
    modelName: "User",
    underscored: true,
    timestamps: true,
    tableName: "users",
  }
);

export default User;
