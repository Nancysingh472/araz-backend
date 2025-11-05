import {DBService} from "../connections";
import {Op} from "sequelize";

// Define Child Category Model Schema
const childCategorySchema = DBService.getInstance()!.define('childCategory', {
    id: {
        type: DBService.getClass().INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    name: {type: DBService.getClass().STRING, allowNull: false},
    enabled: {type: DBService.getClass().BOOLEAN, defaultValue: false},
    sub_category_id: {
        type: DBService.getClass().INTEGER, allowNull: false, references: {model: 'subcategories', key: 'id'},
        onUpdate: 'no action',
        onDelete: 'no action'
    }
}, {
    paranoid: true,
    timestamps: true,
    tableName: 'childcategories',
    indexes: [
        {
            fields: ['sub_category_id']
        },
        {
            fields: ['name']
        },
        {
            fields: ['name', 'sub_category_id']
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
export const ChildCategory = childCategorySchema;
