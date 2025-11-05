import {BaseValidations} from "./base.validations";
import {Request} from "express";
import joi, {ObjectSchema} from "joi"

class Validations extends BaseValidations {
    constructor() {
        super();
    }

    documentsIdParams(req: Request): Error | boolean {
        let schema: ObjectSchema = joi.object().keys({
            id: joi.number().required(),
        });
        return this.validateSchema(req.params, schema);
    }

    addDocument(req: Request): Error | boolean {
        let schema: ObjectSchema = joi.object().keys({
            categoryId: joi.number().required(),
            subCategoryId: joi.number().required(),
            childCategoryId: joi.number().required(),
            name: joi.string().required(),
            enabled: joi.boolean().optional().default(false),
            type: joi.string().optional().allow('form', 'istershaad', 'manzoori', '')
        });
        return this.validateSchema(req.body, schema);
    }

    updateDocument(req: Request): Error | boolean {
        let schema: ObjectSchema = joi.object().keys({
            categoryId: joi.number().required(),
            subCategoryId: joi.number().required(),
            childCategoryId: joi.number().required(),
            name: joi.string().required(),
            enabled: joi.boolean().optional(),
            headerImage: joi.string().optional(),
            footerImage: joi.string().optional(),
            watermarkImage: joi.string().optional(),
            content: joi.string().required(),
            signature: joi.string().optional(),
            type: joi.string().optional().allow('form', 'istershaad', 'manzoori', '')
        });
        return this.validateSchema(req.body, schema);
    }
}

export const DocumentValidations = new Validations();
