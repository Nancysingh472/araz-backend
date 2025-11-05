import {BaseValidations} from "./base.validations";
import {Request} from "express";
import joi, {ObjectSchema} from "joi"

class Validations extends BaseValidations {
    constructor() {
        super();
    }

    staffIdParams(req: Request): Error | boolean {
        let schema: ObjectSchema = joi.object().keys({
            id: joi.number().required(),
        });
        return this.validateSchema(req.params, schema);
    }

    addStaff(req: Request): Error | boolean {
        let schema: ObjectSchema = joi.object().keys({
            firstName: joi.string().optional().regex(/^[A-Za-z0-9 _-]*$/, {invert: false}).allow(''),
            lastName: joi.string().optional().regex(/^[A-Za-z0-9 _-]*$/, {invert: false}).allow('').messages({
                "string.pattern.base": "Please enter a valid last name"
            }),
            phone: joi.string().optional().allow(''),
            its_id: joi.string().required(),
            jamiat_id: joi.number().required(),
            jamaat_id: joi.number().required(),
            role_id: joi.number().required(),
            email: joi.string().regex(/^[a-zA-z0-9._%+-]+@[a-zA-z0-9.-]+\.[a-zA-z]{2,4}$/).lowercase().messages({
                "string.pattern.base": "Please enter a valid Email address"
            }).required(),
            password: joi.string().required().regex(/^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9])(?=.*?[#?!@$%^*-]).{8,}$/).messages({
                "string.pattern.base": "Password must contain at least 8 characters, 1 lower case character, 1 upper case charter, 1 digit and one of the special charter [#?!@$%^*-]"
            }),
            userName: joi.string().required().regex(/^[A-Za-z0-9 _-]*$/, {invert: false}).messages({
                "string.pattern.base": "Please enter a valid user name"
            })
        });
        return this.validateSchema(req.body, schema);
    }

    updateStaff(req: Request): Error | boolean {
        let schema: ObjectSchema = joi.object().keys({
            firstName: joi.string().optional().regex(/^[A-Za-z0-9 _-]*$/, {invert: false}).allow(''),
            lastName: joi.string().optional().regex(/^[A-Za-z0-9 _-]*$/, {invert: false}).allow('').messages({
                "string.pattern.base": "Please enter a valid last name"
            }),
            phone: joi.string().optional().allow(''),
            email: joi.string().regex(/^[a-zA-z0-9._%+-]+@[a-zA-z0-9.-]+\.[a-zA-z]{2,4}$/).lowercase().messages({
                "string.pattern.base": "Please enter a valid Email address"
            }).required(),
            role_id: joi.number().required(),
            userName: joi.string().required().regex(/^[A-Za-z0-9 _-]*$/, {invert: false}).messages({
                "string.pattern.base": "Please enter a valid user name"
            }),
            jamiat_id: joi.number().required(),
            jamaat_id: joi.number().required(),
        });
        return this.validateSchema(req.body, schema);
    }
}

export const StaffValidations = new Validations();
