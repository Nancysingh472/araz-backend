import {BaseValidations} from "./base.validations";
import {Request} from "express";
import joi, {ObjectSchema} from "joi"

class Validations extends BaseValidations {
    constructor() {
        super();
    }

    childCategoryIdParams(req: Request): Error | boolean {
        let schema: ObjectSchema = joi.object().keys({
            id: joi.number().required(),
        });
        return this.validateSchema(req.params, schema);
    }

    addChildCategory(req: Request): Error | boolean {
        let schema: ObjectSchema = joi.object().keys({
            subCategoryId: joi.number().required(),
            name: joi.string().required(),
            enabled: joi.boolean().optional().default(false)
        });
        return this.validateSchema(req.body, schema);
    }

    updateChildCategory(req: Request): Error | boolean {
        let schema: ObjectSchema = joi.object().keys({
            subCategoryId: joi.number().required(),
            name: joi.string().required(),
            enabled: joi.boolean().optional()
        });
        return this.validateSchema(req.body, schema);
    }
}

export const ChildCategoryValidations = new Validations();