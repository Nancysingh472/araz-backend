import {DBService} from "../connections";
import * as Sequelize from "sequelize";
import {Op} from "sequelize";

// Define Forms Model Schema
const razaSchema = DBService.getInstance()!.define('razaRequests', {
    id: {
        type: DBService.getClass().INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    form_id: {
        type: DBService.getClass().INTEGER, allowNull: false, references: {model: 'forms', key: 'id'},
        onUpdate: 'no action',
        onDelete: 'no action'
    },
    user_id: {
        type: DBService.getClass().INTEGER, allowNull: false, references: {model: 'users', key: 'id'},
        onUpdate: 'no action',
        onDelete: 'no action'
    },
    status: {
        type: Sequelize.ENUM('pending', 'rejected', 'progress', 'completed', 'draft', 'verification', 'verification_complete', 'generated'),
        defaultValue: 'pending',
        allowNull: false
    },
    its_id: {
        type: DBService.getClass().STRING,
        allowNull: false
    },
    contact: {
        type: DBService.getClass().STRING,
        allowNull: false
    },
    category_id: {
        type: DBService.getClass().INTEGER, allowNull: false, references: {model: 'categories', key: 'id'},
        onUpdate: 'no action',
        onDelete: 'no action'
    },
    sub_category_id: {
        type: DBService.getClass().INTEGER, allowNull: false, references: {model: 'subcategories', key: 'id'},
        onUpdate: 'no action',
        onDelete: 'no action'
    },
    child_category_id: {
        type: DBService.getClass().INTEGER, allowNull: false, references: {model: 'childcategories', key: 'id'},
        onUpdate: 'no action',
        onDelete: 'no action'
    },
    reject_reason: {
        type: DBService.getClass().TEXT,
        allowNull: true,
        defaultValue: null
    },
    jawab_additional: {
        type: DBService.getClass().TEXT,
        allowNull: true,
        defaultValue: null
    },
    bulk_group: {
        type: DBService.getClass().TEXT,
        allowNull: true,
        defaultValue: null
    },
}, {
    paranoid: true,
    timestamps: true,
    tableName: 'razarequests',
    indexes: [
        {
            fields: ['form_id']
        },
        {
            fields: ['user_id']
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
export const RazaRequests = razaSchema;
