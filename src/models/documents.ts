import {DBService} from "../connections";
import * as Sequelize from "sequelize";
import {Op} from "sequelize";

// Define Document Model Schema
const documentSchema = DBService.getInstance()!.define('documents', {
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
    headerImage: {type: DBService.getClass().STRING},
    footerImage: {type: DBService.getClass().STRING},
    watermarkImage: {type: DBService.getClass().STRING},
    content: {type: DBService.getClass().STRING},
    signature: {type: DBService.getClass().STRING},
    type: {
        type: DBService.getClass().ENUM('form', 'istershaad', 'manzoori'),
        defaultValue: 'form',
        allowNull: false
    },
    is_bulk: {
        type: DBService.getClass().BOOLEAN,
        allowNull: true,
        defaultValue: false,
    },
}, {
    paranoid: true,
    timestamps: true,
    tableName: 'documents',
    indexes: [
        {
            fields: ['category_id']
        },
        {
            fields: ['name']
        },
        {
            fields: ['name', 'category_id']
        },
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
export const Documents = documentSchema;
