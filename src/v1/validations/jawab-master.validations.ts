import {BaseValidations} from "./base.validations";
import {Request} from "express";
import joi, {ObjectSchema} from "joi"
import {rejectRazaRequestStatus, updateRazaRequestStatus} from "../controllers/raza-request.controller";

class Validations extends BaseValidations {
    constructor() {
        super();
    }

    jawabMastertIdParams(req: Request): Error | boolean {
        let schema: ObjectSchema = joi.object().keys({
            id: joi.number().required(),
        });
        return this.validateSchema(req.params, schema);
    }

    addJawabMaster(req: Request): Error | boolean {
        let schema: ObjectSchema = joi.object().keys({
            type: joi.string().required(),
            name: joi.string().required(),
            cta_title: joi.string().optional().allow(''),
            cta_action: joi.string().optional().allow(''),
            cta_text: joi.string().optional().allow(''),
        });
        return this.validateSchema(req.body, schema);
    }

    updateJawabMaster(req: Request): Error | boolean {
        let schema: ObjectSchema = joi.object().keys({
            type: joi.string().required(),
            name: joi.string().required(),
            cta_title: joi.string().optional().allow(''),
            cta_action: joi.string().optional().allow(''),
            cta_text: joi.string().optional().allow(''),
        });
        return this.validateSchema(req.body, schema);
    }
}

export const JawabMasterValidations = new Validations();
