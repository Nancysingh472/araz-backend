import {DBService} from "../connections";
import * as Sequelize from "sequelize";
import {Op} from "sequelize";

// Define Forms Model Schema
const supportCommentSchema = DBService.getInstance()!.define('supportComments', {
    id: {
        type: DBService.getClass().INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    support_id: {
        type: DBService.getClass().INTEGER, allowNull: false, references: {model: 'support', key: 'id'},
        onUpdate: 'no action',
        onDelete: 'no action'
    },
    comment: {type: DBService.getClass().TEXT},
    commented_by: {
        type: DBService.getClass().INTEGER, allowNull: false, references: {model: 'users', key: 'id'},
        onUpdate: 'no action',
        onDelete: 'no action'
    }
}, {
    paranoid: true,
    timestamps: true,
    tableName: 'support_comments',
    indexes: [
        {
            fields: ['support_id']
        },
        {
            fields: ['commented_by']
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
export const SupportComments = supportCommentSchema;
