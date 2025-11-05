import {DBService} from "../connections";
import {Op} from "sequelize";

const roleSchema = DBService.getInstance()!.define('role', {
    id: {
        type: DBService.getClass().INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    name: {type: DBService.getClass().STRING, allowNull: false},
    permissions: {
        type: DBService.getClass().JSON
    },
}, {
    paranoid: true,
    timestamps: true,
    tableName: 'roles',
    indexes: [
        {
            fields: ['name']
        }
    ],
    defaultScope: {
        attributes: {exclude: ['deletedAt']}
    },
    scopes: {
        withDeletedColumn: {attributes: {} as any},
        withDeleted: {
            where: {deletedAt: {[Op.ne]: null}}
        }
    }
});

// Load Model and assign Schema
export const Role = roleSchema;
