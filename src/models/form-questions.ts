import {DBService} from "../connections";
import {Op} from "sequelize";

// Define Forms Model Schema
const formsSchema = DBService.getInstance()!.define('formQuestions', {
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
    question: {type: DBService.getClass().STRING},
    questionType: {type: DBService.getClass().STRING},
    // [{
    //     optionType: {type: String},
    //     values: [{type: String}]
    // }]
    questionOptions: {type: DBService.getClass().JSON},
}, {
    paranoid: true,
    timestamps: true,
    tableName: 'formquestions',
    indexes: [
        {
            fields: ['form_id']
        },
        {
            fields: ['question']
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
export const FormQuestions = formsSchema;
