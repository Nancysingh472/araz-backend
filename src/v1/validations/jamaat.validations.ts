import {BaseValidations} from "./base.validations";
import {Request} from "express";
import joi, {ObjectSchema} from "joi"

class Validations extends BaseValidations {
    constructor() {
        super();
    }

    jamaatIdParams(req: Request): Error | boolean {
        let schema: ObjectSchema = joi.object().keys({
            id: joi.number().required(),
        });
        return this.validateSchema(req.params, schema);
    }

    addJamaat(req: Request): Error | boolean {
        let schema: ObjectSchema = joi.object().keys({
            name: joi.string().required(),
            enabled: joi.boolean().optional().default(false),
            jamiat: joi.number().required(),
        });
        return this.validateSchema(req.body, schema);
    }

    updateJamaat(req: Request): Error | boolean {
        let schema: ObjectSchema = joi.object().keys({
            name: joi.string().required(),
            enabled: joi.boolean().optional(),
            jamiat: joi.number().required(),
        });
        return this.validateSchema(req.body, schema);
    }
}

export const JamaatValidations = new Validations();