import {Request, Response} from "express";
import * as helper from "../../utils/helpers"
import APP_MESSAGES from "../../utils/message"
import {NotificationsService} from "../services";
import {NotificationsModel} from "../../utils";
import {NotificationValidations} from "../validations";

export const getAllNotification = async (req: Request | any, res: Response): Promise<Response> => {
    try {
        let {
            query: {page = 0, limit = 10},
            params: {id},
            user: {id: userId, role}
        } = req;
        if (id) {
            let notifications: NotificationsModel = await NotificationsService.getOne({id});
            return helper.controllerResult({
                req,
                res,
                result: notifications ? notifications : 'invalid',
                message: notifications ? APP_MESSAGES.SUCCESS : APP_MESSAGES.NOT_FOUND
            });
        } else {
            let filter: { userId?: string, isRead?: boolean } = {}
            filter.userId = userId.toString();
            filter.isRead = false;
            let notifications: NotificationsModel[] = await NotificationsService.getData(filter, {
                sort: [['createdAt', 'DESC']],
                paging: {
                    limit: Number(limit),
                    page: Number(page)
                }
            })
            let count: number = await NotificationsService.getCount(filter);
            return helper.controllerResult({
                req,
                res,
                result: {data: notifications, count},
                message: APP_MESSAGES.SUCCESS
            });
        }
    } catch (e: Error | any) {
        return helper.controllerResult({req, res, result: e, message: e.message});
    }
}

export const addNotification = async (req: Request, res: Response): Promise<Response> => {
    try {
        NotificationValidations.addNotification(req);
        let {body: {title, description, type, userId, isRead}} = req;

        let notificationMaster: NotificationsModel = await NotificationsService.createData({
            title, description, type, userId, isRead
        });
        if (!notificationMaster) {
            return helper.controllerResult({req, res, result: 'invalid', message: APP_MESSAGES.ADD_FAILURE});
        }
        return helper.controllerResult({req, res, result: {}, message: APP_MESSAGES.ADD_SUCCESS});
    } catch (e: Error | any) {
        return helper.controllerResult({req, res, result: e, message: e.message});
    }
}

export const updateNotification = async (req: Request, res: Response): Promise<Response> => {
    try {
        NotificationValidations.updateNotification(req);
        let {body: {title, description, type, userId, isRead}, params: {id}} = req;
        let notificationMaster: NotificationsModel = await NotificationsService.getById(id);

        if (!notificationMaster) {
            return helper.controllerResult({req, res, result: 'invalid', message: APP_MESSAGES.NOT_FOUND});
        }

        notificationMaster = await NotificationsService.updateData({id}, {
            title, description, type, userId, isRead
        });
        if (!notificationMaster) {
            return helper.controllerResult({req, res, result: 'invalid', message: APP_MESSAGES.UPDATE_FAILURE});
        }
        return helper.controllerResult({req, res, result: {}, message: APP_MESSAGES.UPDATE_SUCCESS});
    } catch (e: Error | any) {
        return helper.controllerResult({req, res, result: e, message: e.message});
    }
}

export const deleteNotification = async (req: Request, res: Response): Promise<Response> => {
    try {
        NotificationValidations.notificationIdParams(req);
        let {params: {id}} = req;
        let notificationMaster: NotificationsModel = await NotificationsService.getById(id);

        if (!notificationMaster) {
            return helper.controllerResult({req, res, result: 'invalid', message: APP_MESSAGES.NOT_FOUND});
        }
        await NotificationsService.deleteData({id});
        return helper.controllerResult({req, res, result: {}, message: APP_MESSAGES.DELETE_SUCCESS});
    } catch (e: Error | any) {
        return helper.controllerResult({req, res, result: e, message: e.message});
    }
}
