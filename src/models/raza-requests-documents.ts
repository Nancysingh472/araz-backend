import {DBService} from "../connections";
import * as Sequelize from "sequelize";
import {Op} from "sequelize";

// Define Document Model Schema
const razaRequestDocumentsSchema = DBService.getInstance()!.define('raza_request_documents', {
    id: {
        type: DBService.getClass().INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    raza_request_id: {
        type: DBService.getClass().INTEGER, allowNull: false, references: {model: 'razarequests', key: 'id'},
        onUpdate: 'no action',
        onDelete: 'no action'
    },
    name: {type: DBService.getClass().STRING, allowNull: false},
    headerImage: {type: DBService.getClass().STRING},
    footerImage: {type: DBService.getClass().STRING},
    watermarkImage: {type: DBService.getClass().STRING},
    content: {type: DBService.getClass().STRING},
    signature: {type: DBService.getClass().STRING},
    type: {
        type: DBService.getClass().ENUM('istershaad', 'manzoori'),
        defaultValue: 'istershaad',
        allowNull: false
    },
}, {
    paranoid: true,
    timestamps: true,
    tableName: 'raza_request_documents',
    indexes: [
        {
            fields: ['raza_request_id']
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
export const RazaRequestDocuments = razaRequestDocumentsSchema;
