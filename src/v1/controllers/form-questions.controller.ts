import {Request, Response} from "express";
import * as helper from "../../utils/helpers"
import APP_MESSAGES from "../../utils/message"
import {FormQuestionsService, FormsService} from "../services";
import {FormQuestionsValidations} from "../validations";
import {FormQuestions, FormsModel} from "../../utils";

export const addFormQuestion = async (req: Request, res: Response): Promise<Response> => {
    try {
        FormQuestionsValidations.addFormQuestion(req);
        let {body: {formId, question, questionType, questionOptions}} = req;
        let form: FormsModel = await FormsService.existsById(formId);
        if (!form) {
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.NOT_FOUND
            });
        }
        let formQuestion: FormQuestions = await FormQuestionsService.createData({
            form_id: formId, question, questionType, questionOptions
        });
        return helper.controllerResult({req, res, result: formQuestion, message: APP_MESSAGES.ADD_SUCCESS});
    } catch (e: Error | any) {
        return helper.controllerResult({req, res, result: e, message: e.message});
    }
}

export const updateFormQuestion = async (req: Request, res: Response): Promise<Response> => {
    try {
        FormQuestionsValidations.formQuestionsIdParams(req);
        FormQuestionsValidations.updateFormQuestion(req);
        let {body: {formId, question, questionType, questionOptions}, params: {id}} = req;
        let form: FormsModel = await FormsService.getById(formId);
        if (!form) {
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.NOT_FOUND
            });
        }
        let formQuestion: FormQuestions = await FormQuestionsService.getById(id);
        if (!formQuestion) {
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.NOT_FOUND
            });
        }
        formQuestion = await FormQuestionsService.updateData({id}, {
            form_id: formId, question, questionType, questionOptions
        });
        return helper.controllerResult({req, res, result: formQuestion, message: APP_MESSAGES.UPDATE_SUCCESS});
    } catch (e: Error | any) {
        return helper.controllerResult({req, res, result: e, message: e.message});
    }
}

export const deleteFormQuestion = async (req: Request, res: Response): Promise<Response> => {
    try {
        FormQuestionsValidations.formQuestionsIdParams(req);
        let {params: {id}} = req;
        let formQuestion: FormQuestions = await FormQuestionsService.getById(id);
        if (!formQuestion) {
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.NOT_FOUND
            });
        }
        await FormQuestionsService.deleteData({id});
        return helper.controllerResult({req, res, result: {}, message: APP_MESSAGES.DELETE_SUCCESS});
    } catch (e: Error | any) {
        return helper.controllerResult({req, res, result: e, message: e.message});
    }
}
