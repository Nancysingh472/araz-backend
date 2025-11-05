import {BaseValidations} from "./base.validations";
import {Request} from "express";
import joi, {ObjectSchema} from "joi"
import {rejectRazaRequestStatus, updateRazaRequestStatus} from "../controllers/raza-request.controller";

class Validations extends BaseValidations {
    constructor() {
        super();
    }

    supportCommentIdParams(req: Request): Error | boolean {
        let schema: ObjectSchema = joi.object().keys({
            id: joi.number().required(),
        });
        return this.validateSchema(req.params, schema);
    }

    addSupportComment(req: Request): Error | boolean {
        let schema: ObjectSchema = joi.object().keys({
            supportId: joi.number().required(),
            comment: joi.string().required(),
        });
        return this.validateSchema(req.body, schema);
    }
}

export const SupportCommentValidations = new Validations();
