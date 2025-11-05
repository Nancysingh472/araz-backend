import {DBService} from "../connections";
import {Op} from "sequelize";

// Define Category Model Schema
const categorySchema = DBService.getInstance()!.define('category', {
    id: {
        type: DBService.getClass().INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    name: {type: DBService.getClass().STRING, allowNull: false},
    enabled: {type: DBService.getClass().BOOLEAN, defaultValue: false},
    jamiat_id: {
        type: DBService.getClass().INTEGER, allowNull: false, references: {model: 'jamiat', key: 'id'},
        onUpdate: 'no action',
        onDelete: 'no action'
    },
    jamaat_id: {
        type: DBService.getClass().INTEGER, allowNull: false, references: {model: 'jamaat', key: 'id'},
        onUpdate: 'no action',
        onDelete: 'no action'
    },
}, {
    paranoid: true,
    timestamps: true,
    tableName: 'categories',
    indexes: [
        {fields: ['name']},
        {fields: ['jamiat_id']},
        {fields: ['jamaat_id']},
        {fields: ['name', 'jamaat_id', 'jamiat_id']},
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
export const Category = categorySchema;
