import {DBService} from "../connections";
import * as Sequelize from "sequelize";
import {Op} from "sequelize";

// Define Forms Model Schema
const jawabMasterSchema = DBService.getInstance()!.define('jawabMaster', {
    id: {
        type: DBService.getClass().INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    type: {
        type: Sequelize.ENUM('answer', 'service'),
        defaultValue: 'answer',
        allowNull: false
    },
    name: {
        type: DBService.getClass().STRING,
        allowNull: false
    },
    cta_title: {
        type: DBService.getClass().STRING,
        allowNull: true,
        defaultValue: null,
    },
    cta_action: {
        type: DBService.getClass().STRING,
        allowNull: true,
        defaultValue: null,
    },
    cta_text: {
        type: DBService.getClass().STRING,
        allowNull: true,
        defaultValue: null,
    }
}, {
    paranoid: true,
    timestamps: true,
    tableName: 'jawab_master',
    indexes: [
        {
            fields: ['type']
        },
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
export const JawabMaster = jawabMasterSchema;
