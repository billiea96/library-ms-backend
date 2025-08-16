import { DataTypes, Model, Optional } from "sequelize";
import sequelize from "../config/database";
import Book from "./Book";
import Member from "./Member";

interface BorrowAttributes {
  id: number;
  bookId: number;
  memberId: number;
  borrowDate: Date;
  dueDate: Date;
  returnDate: Date | null;
  fine: number;
}

interface BorrowCreationAttributes
  extends Optional<
    BorrowAttributes,
    "id" | "borrowDate" | "returnDate" | "fine"
  > {}

class Borrow
  extends Model<BorrowAttributes, BorrowCreationAttributes>
  implements BorrowAttributes
{
  public id!: number;
  public bookId!: number;
  public memberId!: number;
  public borrowDate!: Date;
  public dueDate!: Date;
  public returnDate!: Date | null;
  public fine!: number;

  // Associations
  public book?: Book;
  public member?: Member;

  static associate(models: { Book: typeof Book; Member: typeof Member }) {
    Borrow.belongsTo(models.Book, { foreignKey: "bookId", as: "book" });
    Borrow.belongsTo(models.Member, { foreignKey: "memberId", as: "member" });
  }
}

Borrow.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    bookId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: "books",
        key: "id",
      },
    },
    memberId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: "members",
        key: "id",
      },
    },
    borrowDate: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
    dueDate: {
      type: DataTypes.DATE,
    },
    returnDate: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    fine: {
      type: DataTypes.DECIMAL(10, 2),
      defaultValue: 0.0,
    },
  },
  {
    sequelize,
    modelName: "Borrow",
    tableName: "borrows",
    underscored: true,
    timestamps: true,
  }
);

// Borrow.belongsTo(Book, { foreignKey: "bookId" });
// Borrow.belongsTo(Member, { foreignKey: "memberId" });

export default Borrow;
