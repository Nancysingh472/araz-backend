import {DBService} from "../connections";
import * as Sequelize from "sequelize";
import {Op} from "sequelize";

// Define Forms Model Schema
const razaJawabSchema = DBService.getInstance()!.define('raza_jawab', {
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
    jawab: {
        type: DBService.getClass().INTEGER, allowNull: false, references: {model: 'jawab_master', key: 'id'},
        onUpdate: 'no action',
        onDelete: 'no action'
    },
}, {
    paranoid: true,
    timestamps: true,
    tableName: 'raza_jawab',
    indexes: [
        {
            fields: ['raza_request_id']
        },
        {
            fields: ['jawab']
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
export const RazaJawab = razaJawabSchema;
