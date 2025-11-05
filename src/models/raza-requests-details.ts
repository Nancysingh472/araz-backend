import {DBService} from "../connections";
import * as Sequelize from "sequelize";
import {Op} from "sequelize";

// Define Forms Model Schema
const razaDetailsSchema = DBService.getInstance()!.define('razaRequestDetails', {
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
    question_id: {
        type: DBService.getClass().INTEGER, allowNull: false, references: {model: 'formquestions', key: 'id'},
        onUpdate: 'no action',
        onDelete: 'no action'
    },
    question: {type: DBService.getClass().STRING},
    questionType: {type: DBService.getClass().STRING},
    answer: {type: DBService.getClass().TEXT}
}, {
    paranoid: true,
    timestamps: true,
    tableName: 'razarequestdetails',
    indexes: [
        {
            fields: ['raza_request_id']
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
export const RazaRequestDetails = razaDetailsSchema;
