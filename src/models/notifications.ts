import {DBService} from "../connections";
import * as Sequelize from "sequelize";
import {Op} from "sequelize";

// Define Forms Model Schema
const notificationSchema = DBService.getInstance()!.define('notifications', {
    id: {
        type: DBService.getClass().INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    title: {type: DBService.getClass().STRING, allowNull: false},
    description: {type: DBService.getClass().TEXT, allowNull: false},
    userId: {
        type: DBService.getClass().INTEGER, allowNull: false,
        references: {model: 'users', key: 'id'},
        onUpdate: 'no action',
        onDelete: 'no action'
    },
    isRead: {type: DBService.getClass().BOOLEAN, allowNull: false, defaultValue: false},
    type: {
        type: Sequelize.ENUM('important', 'normal'),
        defaultValue: 'normal',
        allowNull: false
    },
}, {
    paranoid: true,
    timestamps: true,
    tableName: 'notifications',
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
export const Notifications = notificationSchema;
