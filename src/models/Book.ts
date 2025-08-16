import { DataTypes, Model, Optional } from "sequelize";
import sequelize from "../config/database";
import Borrow from "./Borrow";

interface BookAttributes {
  id: number;
  title: string;
  author: string;
  isbn: string;
  available: boolean;
}

interface BookCreationAttributes
  extends Optional<BookAttributes, "id" | "available"> {}

class Book
  extends Model<BookAttributes, BookCreationAttributes>
  implements BookAttributes
{
  public id!: number;
  public title!: string;
  public author!: string;
  public isbn!: string;
  public available!: boolean;

  // Associations
  public borrows?: Borrow[];

  static associate(models: { Borrow: typeof Borrow }) {
    Book.hasMany(models.Borrow, { as: "borrows", foreignKey: "bookId" });
  }
}

Book.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    title: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    author: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    isbn: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    available: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
  },
  {
    sequelize,
    modelName: "Book",
    tableName: "books",
    timestamps: true,
    underscored: true,
  }
);

// Book.hasMany(Borrow, { foreignKey: "bookId" });

export default Book;
