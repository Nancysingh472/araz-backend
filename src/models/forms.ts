import {DBService} from "../connections";
import {Op} from "sequelize";

// Define Forms Model Schema
const formsSchema = DBService.getInstance()!.define('forms', {
    id: {
        type: DBService.getClass().INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    name: {type: DBService.getClass().STRING, allowNull: false},
    enabled: {type: DBService.getClass().BOOLEAN, defaultValue: false},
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
}, {
    paranoid: true,
    timestamps: true,
    tableName: 'forms',
    indexes: [
        {
            fields: ['category_id']
        },
        {
            fields: ['name']
        },
        {
            fields: ['name', 'category_id']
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
export const Forms = formsSchema;
