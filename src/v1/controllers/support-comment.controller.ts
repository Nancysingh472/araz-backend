import {Request, Response} from "express";
import * as helper from "../../utils/helpers"
import APP_MESSAGES from "../../utils/message"
import {SupportCommentsService, SupportService} from "../services";
import {SupportCommentsModel, SupportModel} from "../../utils";
import {SupportCommentValidations} from "../validations";

export const getSupportComments = async (req: Request | any, res: Response): Promise<Response> => {
    try {
        let {params: {supportId}} = req;
        let comments: SupportCommentsModel[] = await SupportCommentsService.getData({support_id: supportId}, {
            include: [{model: 'user', as: 'commentedBy', fields: ['firstName', 'lastName']}],
            sort: [['createdAt', 'DESC']]
        });
        return helper.controllerResult({
            req,
            res,
            result: comments,
            message: APP_MESSAGES.SUCCESS
        });
    } catch (e: Error | any) {
        return helper.controllerResult({req, res, result: e, message: e.message});
    }
}

export const addSupportComment = async (req: Request | any, res: Response): Promise<Response> => {
    try {
        SupportCommentValidations.addSupportComment(req);
        let {
            body: {
                supportId,
                comment
            },
            user: {id: userId}
        } = req;
        let support: SupportModel = await SupportService.existsById(supportId);
        if (!support) {
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.NOT_FOUND
            });
        }
        let supportComment: SupportCommentsModel = await SupportCommentsService.createData({
            support_id: supportId,
            comment,
            commented_by: userId
        })
        return helper.controllerResult({req, res, result: supportComment, message: APP_MESSAGES.ADD_SUCCESS});
    } catch (e: Error | any) {
        return helper.controllerResult({req, res, result: e, message: e.message});
    }
}

export const deleteSupportComment = async (req: Request | any, res: Response): Promise<Response> => {
    try {
        SupportCommentValidations.supportCommentIdParams(req);
        let {params: {id}, user: {id: userId}} = req;
        let supportComment: SupportCommentsModel = await SupportCommentsService.existsById(id);
        if (!supportComment) {
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.NOT_FOUND
            });
        }
        if (supportComment.commented_by === userId) {
            await SupportCommentsService.deleteData({id});
            return helper.controllerResult({req, res, result: {}, message: APP_MESSAGES.DELETE_SUCCESS});
        }
        return helper.controllerResult({
            req,
            res,
            result: 'invalid',
            message: APP_MESSAGES.NOT_FOUND
        });
    } catch (e: Error | any) {
        return helper.controllerResult({req, res, result: e, message: e.message});
    }
}
