import {BaseValidations} from "./base.validations";
import {Request} from "express";
import joi, {ObjectSchema} from "joi"

class Validations extends BaseValidations {
    constructor() {
        super();
    }

    razaRequestIdParams(req: Request): Error | boolean {
        let schema: ObjectSchema = joi.object().keys({
            id: joi.number().required(),
        });
        return this.validateSchema(req.params, schema);
    }

    razaBulkApproveRequest(req: Request): Error | boolean {
        let schema: ObjectSchema = joi.object().keys({
            ids: joi.array().items(joi.alternatives().try(
                joi.string().required(),
                joi.number().required(),
            ).required()).required(),
            status: joi.string().required(),
        });
        return this.validateSchema(req.body, schema);
    }

    bulkPreviewRequests(req: Request): Error | boolean {
        let schema: ObjectSchema = joi.object().keys({
            requestIds: joi.array().items(joi.alternatives().try(
                joi.string().required(),
                joi.number().required(),
            ).required()).required(),
            isBulk: joi.boolean().optional().default(false),
            pdf: joi.boolean().optional().default(false),
        });
        return this.validateSchema(req.body, schema);
    }

    addRazaRequest(req: Request): Error | boolean {
        let schema: ObjectSchema = joi.object().keys({
            formId: joi.number().required(),
            its_id: joi.string().required(),
            contact: joi.string().required(),
            questionAnswers: joi.array().items(joi.object().keys({
                questionId: joi.number().required(),
                question: joi.string().required(),
                questionType: joi.string().required(),
                answer: joi.alternatives().try(
                    joi.string().required(),
                    joi.number().required(),
                    joi.array().items(joi.string()).min(1)
                )
            })).required(),
            status: joi.string().optional(),
        });
        return this.validateSchema(req.body, schema);
    }

    updateRazaRequest(req: Request): Error | boolean {
        let schema: ObjectSchema = joi.object().keys({
            formId: joi.number().required(),
            its_id: joi.string().required(),
            contact: joi.string().required(),
            questionAnswers: joi.array().items(joi.object().keys({
                id: joi.number().required(),
                answer: joi.alternatives().try(
                    joi.string().required(),
                    joi.number().required(),
                    joi.array().items(joi.string()).min(1)
                )
            })).required(),
            status: joi.string().optional(),
        });
        return this.validateSchema(req.body, schema);
    }

    updateRazaRequestStatus(req: Request): Error | boolean {
        let schema: ObjectSchema = joi.object().keys({
            status: joi.string().required(),
        });
        return this.validateSchema(req.body, schema);
    }

    rejectRazaRequestStatus(req: Request): Error | boolean {
        let schema: ObjectSchema = joi.object().keys({
            rejectReason: joi.string().required(),
        });
        return this.validateSchema(req.body, schema);
    }

    addRazaRequestJawab(req: Request): Error | boolean {
        let schema: ObjectSchema = joi.object().keys({
            raza_ids: joi.alternatives().try(
                joi.number().required(),
                joi.array().items(joi.number()).min(1)
            ),
            jawab_answers: joi.array().items(joi.number().required()).required(),
            jawab_recommanded_service: joi.array().items(joi.number().required()).required(),
            jawab_additional: joi.string().optional(),
        });
        return this.validateSchema(req.body, schema);
    }

    markRazaRequestComplete(req: Request): Error | boolean {
        let schema: ObjectSchema = joi.object().keys({
            raza_ids: joi.alternatives().try(
                joi.string().required(),
                joi.array().items(joi.string()).min(1)
            )
        });
        return this.validateSchema(req.body, schema);
    }

    documentsIdParams(req: Request): Error | boolean {
        let schema: ObjectSchema = joi.object().keys({
            id: joi.number().required(),
        });
        return this.validateSchema(req.params, schema);
    }

    updateDocument(req: Request): Error | boolean {
        let schema: ObjectSchema = joi.object().keys({
            name: joi.string().required(),
            headerImage: joi.string().required(),
            footerImage: joi.string().required(),
            watermarkImage: joi.string().required(),
            content: joi.string().required(),
            signature: joi.string().required(),
        });
        return this.validateSchema(req.body, schema);
    }
}

export const RazaRequestsValidations = new Validations();
