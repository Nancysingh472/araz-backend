import {DBService} from "../connections";
import {Op} from "sequelize";
import * as Sequelize from "sequelize";

// Define User Model Schema
const userSchema = DBService.getInstance()!.define('user', {
    id: {
        type: DBService.getClass().INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    firstName: {
        type: DBService.getClass().STRING,
    },
    lastName: {
        type: DBService.getClass().STRING,
    },
    email: {
        type: DBService.getClass().STRING,
        allowNull: false
    },
    phone: {
        type: DBService.getClass().STRING,
    },
    password: {
        type: DBService.getClass().STRING,
    },
    role_id: {
        type: DBService.getClass().INTEGER,
        allowNull: false,
        references: {model: 'roles', key: 'id'},
        onDelete: 'no action',
        onUpdate: 'no action',
    },
    userName: {
        type: DBService.getClass().STRING,
        allowNull: false
    },
    emailVerified: {
        type: DBService.getClass().BOOLEAN,
    },
    isActive: {
        type: DBService.getClass().BOOLEAN,
    },
    accountActive: {
        type: DBService.getClass().BOOLEAN,
        defaultValue: true
    },
    otp: {
        type: DBService.getClass().STRING
    },
    otpExpires: {
        type: DBService.getClass().DATE
    },
    profileImage: {
        type: DBService.getClass().STRING
    },
    resetToken: {
        type: DBService.getClass().STRING
    },
    loginAttempts: {
        type: DBService.getClass().INTEGER,
        defaultValue: 0
    },
    loginAttemptsLockout: {
        type: DBService.getClass().DATE
    },
    sessions: {
        type: DBService.getClass().TEXT,
    },
    deviceId: {
        type: DBService.getClass().STRING,
    },
    jamiat_id: {
        type: Sequelize.INTEGER, allowNull: true,
        references: {model: 'jamiat', key: 'id'},
        onUpdate: 'no action',
        onDelete: 'no action'
    },
    jamaat_id: {
        type: Sequelize.INTEGER, allowNull: true,
        references: {model: 'jamaat', key: 'id'},
        onUpdate: 'no action',
        onDelete: 'no action'
    },
    its_id: {
        type: DBService.getClass().STRING,
    }
}, {
    paranoid: true,
    timestamps: true,
    tableName: 'users',
    indexes: [
        {
            unique: true,
            fields: ['email']
        },
        {
            fields: ['createdAt']
        },
        {
            unique: true,
            fields: ['userName']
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
export const User = userSchema;
