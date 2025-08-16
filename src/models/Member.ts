import { DataTypes, Model, Optional } from "sequelize";
import sequelize from "../config/database";
import Borrow from "./Borrow";

interface MemberAttributes {
  id: number;
  name: string;
  email: string;
  membershipDate: Date;
}

interface MemberCreationAttributes extends Optional<MemberAttributes, "id"> {}

class Member
  extends Model<MemberAttributes, MemberCreationAttributes>
  implements MemberAttributes
{
  public id!: number;
  public name!: string;
  public email!: string;
  public membershipDate!: Date;

  // Associations
  public borrows?: Borrow[];

  static associate(models: { Borrow: typeof Borrow }) {
    Member.hasMany(models.Borrow, { foreignKey: "memberId" });
  }
}

Member.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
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
    membershipDate: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    sequelize,
    modelName: "Member",
    timestamps: true,
    tableName: "members",
    underscored: true,
  }
);

// Member.hasMany(Borrow, { foreignKey: "memberId" });

export default Member;
