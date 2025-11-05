import {DBService} from "../connections";
import {Op} from "sequelize";

// Define Jamaat (City) Model Schema
const jamaatSchema = DBService.getInstance()!.define('jamaat', {
    id: {
        type: DBService.getClass().INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    name: {type: DBService.getClass().STRING, allowNull: false},
    enabled: {type: DBService.getClass().BOOLEAN, defaultValue: false},
    jamiat_id: {
        type: DBService.getClass().INTEGER, allowNull: false, references: {
            model: 'jamiat',
            key: 'id'
        },
        onDelete: 'no action',
        onUpdate: 'no action',
    },
}, {
    paranoid: true,
    timestamps: true,
    tableName: 'jamaat',
    indexes: [
        {
            fields: ['name']
        },
        {
            fields: ['jamiat_id']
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
export const Jamaat = jamaatSchema;
