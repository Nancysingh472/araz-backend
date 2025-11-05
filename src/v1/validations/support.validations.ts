import {BaseValidations} from "./base.validations";
import {Request} from "express";
import joi, {ObjectSchema} from "joi"
import {rejectRazaRequestStatus, updateRazaRequestStatus} from "../controllers/raza-request.controller";

class Validations extends BaseValidations {
    constructor() {
        super();
    }

    supportIdParams(req: Request): Error | boolean {
        let schema: ObjectSchema = joi.object().keys({
            id: joi.number().required(),
        });
        return this.validateSchema(req.params, schema);
    }

    addSupport(req: Request): Error | boolean {
        let schema: ObjectSchema = joi.object().keys({
            title: joi.string().required(),
            comment: joi.string().required(),
        });
        return this.validateSchema(req.body, schema);
    }

    updateSupportStatus(req: Request): Error | boolean {
        let schema: ObjectSchema = joi.object().keys({
            status: joi.string().required().allow('pending', 'inprogress', 'completed'),
        });
        return this.validateSchema(req.body, schema);
    }
}

export const SupportValidations = new Validations();
