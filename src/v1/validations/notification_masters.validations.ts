import {BaseValidations} from "./base.validations";
import {Request} from "express";
import joi, {ObjectSchema} from "joi"

class Validations extends BaseValidations {
    constructor() {
        super();
    }

    notificationMasterIdParams(req: Request): Error | boolean {
        let schema: ObjectSchema = joi.object().keys({
            id: joi.number().required(),
        });
        return this.validateSchema(req.params, schema);
    }

    addNotificationMaster(req: Request): Error | boolean {
        let schema: ObjectSchema = joi.object().keys({
            title: joi.string().required(),
            description: joi.string().required(),
            type: joi.string().required().allow('important', 'normal'),
            userIds: joi.array().items(joi.object().keys({
                id: joi.string().required(),
                type: joi.string().required().allow('user', 'role')
            })).required().min(1),
            triggers: joi.array().items(joi.string()).required().min(1),
        });
        return this.validateSchema(req.body, schema);
    }

    updateNotificationMaster(req: Request): Error | boolean {
        let schema: ObjectSchema = joi.object().keys({
            title: joi.string().required(),
            description: joi.string().required(),
            type: joi.string().required().allow('important', 'normal'),
            userIds: joi.array().items(joi.object().keys({
                id: joi.string().required(),
                type: joi.string().required().allow('user', 'role')
            })).required().min(1),
            triggers: joi.array().items(joi.string()).required().min(1),
        });
        return this.validateSchema(req.body, schema);
    }
}

export const NotificationMasterValidations = new Validations();
