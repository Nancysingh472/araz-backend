import {Request, Response} from "express";
import * as helper from "../../utils/helpers"
import APP_MESSAGES from "../../utils/message"
import {SupportCommentsService, SupportService} from "../services";
import {SupportModel} from "../../utils";
import {SupportValidations} from "../validations";

export const getSupportTickets = async (req: Request | any, res: Response): Promise<Response> => {
    try {
        let {query: {page = 0, limit = 10, status}, params: {id}, user: {id: userId, role}} = req;
        if (id) {
            let support: SupportModel = await SupportService.getOne({id, created_by: userId}, {
                include: [{
                    model: 'supportComments',
                    include: [{model: 'user', as: 'commentedBy', fields: ['firstName', 'lastName', 'id']}]
                }]
            });
            return helper.controllerResult({
                req,
                res,
                result: support ? support : 'invalid',
                message: support ? APP_MESSAGES.SUCCESS : APP_MESSAGES.NOT_FOUND
            });
        } else {
            let filter = {
                ...(role.name !== "SuperAdmin" ? {
                    created_by: userId,
                } : {}),
                ...(status ? {
                    status: status,
                } : {})
            };
            let supports: SupportModel[] = await SupportService.getData(filter, {
                sort: [['createdAt', 'DESC']],
                paging: {
                    limit: Number(limit),
                    page: Number(page)
                },
                include: [{model: 'user', as: 'createdBy', fields: ['firstName', 'lastName', 'id']}]
            })
            let count: number = await SupportService.getCount(filter);
            return helper.controllerResult({req, res, result: {data: supports, count}, message: APP_MESSAGES.SUCCESS});
        }
    } catch (e: Error | any) {
        return helper.controllerResult({req, res, result: e, message: e.message});
    }
}

export const addSupport = async (req: Request | any, res: Response): Promise<Response> => {
    try {
        SupportValidations.addSupport(req);
        let {
            body: {
                title,
                comment
            },
            user: {id: userId}
        } = req;
        let support: SupportModel = await SupportService.createData({
            title,
            created_by: userId,
            status: 'pending'
        })
        await SupportCommentsService.createData({
            support_id: support.id,
            comment,
            commented_by: userId
        });
        return helper.controllerResult({req, res, result: support, message: APP_MESSAGES.ADD_SUCCESS});
    } catch (e: Error | any) {
        return helper.controllerResult({req, res, result: e, message: e.message});
    }
}

export const updateSupport = async (req: Request | any, res: Response): Promise<Response> => {
    try {
        SupportValidations.supportIdParams(req);
        SupportValidations.updateSupportStatus(req);
        let {
            params: {id},
            body: {
                status
            }
        } = req;
        let support: SupportModel = await SupportService.existsById(id);
        if (!support) {
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.NOT_FOUND
            });
        }
        await SupportService.updateData({id: support.id}, {status});
        return helper.controllerResult({req, res, result: {}, message: APP_MESSAGES.UPDATE_SUCCESS});
    } catch (e: Error | any) {
        return helper.controllerResult({req, res, result: e, message: e.message});
    }
}
