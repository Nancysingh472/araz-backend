import {BaseValidations} from "./base.validations";
import {Request} from "express";
import joi, {ObjectSchema} from "joi"

class Validations extends BaseValidations {
    constructor() {
        super();
    }

    formQuestionsIdParams(req: Request): Error | boolean {
        let schema: ObjectSchema = joi.object().keys({
            id: joi.number().required(),
        });
        return this.validateSchema(req.params, schema);
    }

    addFormQuestion(req: Request): Error | boolean {
        let schema: ObjectSchema = joi.object().keys({
            formId: joi.number().required(),
            question: joi.string().required(),
            questionType: joi.string().required(),
            questionOptions: joi.array().items(joi.object().keys({
                optionType: joi.string().required(),
                values: joi.alternatives().try(
                    joi.string().required(),
                    joi.number().required(),
                    joi.array().items(joi.string()).min(1)
                ),
            })).optional(),
        });
        return this.validateSchema(req.body, schema);
    }

    updateFormQuestion(req: Request): Error | boolean {
        let schema: ObjectSchema = joi.object().keys({
            formId: joi.number().required(),
            question: joi.string().required(),
            questionType: joi.string().required(),
            questionOptions: joi.array().items(joi.object().keys({
                optionType: joi.string().required(),
                values: joi.alternatives().try(
                    joi.string().required(),
                    joi.number().required(),
                    joi.array().items(joi.string()).min(1)
                ),
            })).optional(),
        });
        return this.validateSchema(req.body, schema);
    }
}

export const FormQuestionsValidations = new Validations();
