import {DBService} from "../connections";
import * as Sequelize from "sequelize";
import {Op} from "sequelize";

// Define Forms Model Schema
const supportSchema = DBService.getInstance()!.define('support', {
    id: {
        type: DBService.getClass().INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    title: {type: DBService.getClass().STRING, allowNull: false},
    created_by: {
        type: DBService.getClass().INTEGER, allowNull: false, references: {model: 'users', key: 'id'},
        onUpdate: 'no action',
        onDelete: 'no action'
    },
    status: {
        type: Sequelize.ENUM('pending', 'inprogress', 'completed'),
        defaultValue: 'pending',
        allowNull: false
    },
}, {
    paranoid: true,
    timestamps: true,
    tableName: 'support',
    indexes: [
        {
            fields: ['title']
        },
        {
            fields: ['created_by']
        },
        {
            fields: ['title', 'created_by']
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
export const Support = supportSchema;
