// modules/usuario.js
import {database} from "../database.js";
import { DataTypes } from "sequelize";

export const Usuarios = database.define("Usuarios", {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  nome: { type: DataTypes.STRING(100), allowNull: false },
  email: { type: DataTypes.STRING(100), allowNull: false, unique: true },
  senha: { type: DataTypes.STRING(255), allowNull: false },
  nascimento: { type: DataTypes.DATEONLY, allowNull: false },
  sexo: {
    type: DataTypes.ENUM("masculino", "feminino", "outro"),
    allowNull: false
  },
}, {
  tableName: "Usuarios",
  timestamps: false
});