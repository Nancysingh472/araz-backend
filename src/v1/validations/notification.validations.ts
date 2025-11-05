import {BaseValidations} from "./base.validations";
import {Request} from "express";
import joi, {ObjectSchema} from "joi"

class Validations extends BaseValidations {
    constructor() {
        super();
    }

    notificationIdParams(req: Request): Error | boolean {
        let schema: ObjectSchema = joi.object().keys({
            id: joi.number().required(),
        });
        return this.validateSchema(req.params, schema);
    }

    addNotification(req: Request): Error | boolean {
        let schema: ObjectSchema = joi.object().keys({
            title: joi.string().required(),
            description: joi.string().required(),
            type: joi.string().required().allow('important', 'normal'),
            userId: joi.number().required(),
            isRead: joi.boolean().optional().default(false),
        });
        return this.validateSchema(req.body, schema);
    }

    updateNotification(req: Request): Error | boolean {
        let schema: ObjectSchema = joi.object().keys({
            title: joi.string().required(),
            description: joi.string().required(),
            type: joi.string().required().allow('important', 'normal'),
            userId: joi.number().required(),
            isRead: joi.boolean().optional().default(false),
        });
        return this.validateSchema(req.body, schema);
    }
}

export const NotificationValidations = new Validations();
