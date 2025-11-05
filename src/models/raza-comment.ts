import {DBService} from "../connections";
import * as Sequelize from "sequelize";
import {Op} from "sequelize";

// Define Forms Model Schema
const razaCommentSchema = DBService.getInstance()!.define('razaComments', {
    id: {
        type: DBService.getClass().INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    raza_request_id: {
        type: DBService.getClass().INTEGER, allowNull: false, references: {model: 'razarequests', key: 'id'},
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
    tableName: 'razacomments',
    indexes: [
        {
            fields: ['raza_request_id']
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
export const RazaComments = razaCommentSchema;
