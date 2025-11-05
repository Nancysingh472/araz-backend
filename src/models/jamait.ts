import {DBService} from "../connections";
import {Op} from "sequelize";

// Define Jamiat (State) Model Schema
const jamaitSchema = DBService.getInstance()!.define('jamiat', {
    id: {
        type: DBService.getClass().INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    name: {
        type: DBService.getClass().STRING, allowNull: false
    },
    enabled: {type: DBService.getClass().BOOLEAN, defaultValue: false}
}, {
    paranoid: true,
    timestamps: true,
    tableName: 'jamiat',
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
export const Jamiat = jamaitSchema
