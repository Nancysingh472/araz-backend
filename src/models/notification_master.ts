import {DBService} from "../connections";
import * as Sequelize from "sequelize";
import {Op} from "sequelize";

// Define Forms Model Schema
const notificationMasterSchema = DBService.getInstance()!.define('notificationMaster', {
    id: {
        type: DBService.getClass().INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    title: {type: DBService.getClass().STRING, allowNull: false},
    description: {type: DBService.getClass().TEXT, allowNull: false},
    userIds: {type: DBService.getClass().JSON, allowNull: false},
    triggers: {type: DBService.getClass().JSON, allowNull: false},
    type: {
        type: Sequelize.ENUM('important', 'normal'),
        defaultValue: 'normal',
        allowNull: false
    },
}, {
    paranoid: true,
    timestamps: true,
    tableName: 'notifications_master',
    indexes: [],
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
export const NotificationMaster = notificationMasterSchema;
