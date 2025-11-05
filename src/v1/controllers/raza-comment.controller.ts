import {Request, Response} from "express";
import * as helper from "../../utils/helpers"
import APP_MESSAGES from "../../utils/message"
import {RazaCommentService, RazaRequestService} from "../services";
import {RazaCommentsModel, RazaRequest} from "../../utils";
import {RazaCommentsValidations} from "../validations";

export const getRazaComments = async (req: Request | any, res: Response): Promise<Response> => {
    try {
        let {params: {id}} = req;
        let comments: RazaCommentsModel[] = await RazaCommentService.getData({raza_request_id: id}, {
            include: [{model: 'user', fields: ['firstName', 'lastName']}],
            sort: [['createdAt', 'DESC']],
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

export const addRazaComment = async (req: Request | any, res: Response): Promise<Response> => {
    try {
        RazaCommentsValidations.addRazaComment(req);
        let {
            body: {
                razaRequestId,
                comment
            },
            user: {id: userId}
        } = req;
        let razaRequest: RazaRequest = await RazaRequestService.existsById(razaRequestId);
        if (!razaRequest) {
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.NOT_FOUND
            });
        }
        let razaComment: RazaCommentsModel = await RazaCommentService.createData({
            raza_request_id: razaRequestId,
            comment,
            commented_by: userId
        })
        return helper.controllerResult({req, res, result: razaComment, message: APP_MESSAGES.ADD_SUCCESS});
    } catch (e: Error | any) {
        return helper.controllerResult({req, res, result: e, message: e.message});
    }
}

export const deleteRazaComment = async (req: Request | any, res: Response): Promise<Response> => {
    try {
        RazaCommentsValidations.razaCommentIdParams(req);
        let {params: {id}, user: {id: userId}} = req;
        let razaComment: RazaCommentsModel = await RazaCommentService.existsById(id);
        if (!razaComment) {
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.NOT_FOUND
            });
        }
        if (razaComment.commented_by === userId) {
            await RazaCommentService.deleteData({id});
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