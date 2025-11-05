import {DBService} from "../connections";
import {Op} from "sequelize";

// Define Category Model Schema
const categorySchema = DBService.getInstance()!.define('subCategory', {
    id: {
        type: DBService.getClass().INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    name: {
        type: DBService.getClass().STRING, allowNull: false
    },
    enabled: {type: DBService.getClass().BOOLEAN, defaultValue: false},
    category_id: {
        type: DBService.getClass().INTEGER, allowNull: false, references: {model: 'categories', key: 'id'},
        onUpdate: 'no action',
        onDelete: 'no action'
    },
}, {
    paranoid: true,
    timestamps: true,
    tableName: 'subcategories',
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
export const SubCategory = categorySchema;
