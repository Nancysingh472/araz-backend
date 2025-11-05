import {Request, Response} from "express";
import * as helper from "../../utils/helpers"
import APP_MESSAGES from "../../utils/message"
import {NotificationMasterService} from "../services";
import {NotificationMasterModel} from "../../utils";
import {NotificationMasterValidations} from "../validations";
import {DBService} from "../../connections";

export const getAllNotificationMasters = async (req: Request | any, res: Response): Promise<Response> => {
    try {
        let {
            query: {page = 0, limit = 10, triggerType },
            params: {id}
        } = req;
        if (id) {
            let notificationMaster: NotificationMasterModel = await NotificationMasterService.getOne({id});
            return helper.controllerResult({
                req,
                res,
                result: notificationMaster ? notificationMaster : 'invalid',
                message: notificationMaster ? APP_MESSAGES.SUCCESS : APP_MESSAGES.NOT_FOUND
            });
        } else {
            // Dynamic filter
            let filter: any = {
                ...(triggerType
                    ? {
                        '': DBService.getClass().Sequelize.where(
                            DBService.getClass().Sequelize.literal(
                                `JSON_CONTAINS(triggers, '["${triggerType}"]')`
                            ),
                            true
                        )
                    }
                    : {})
            };
            let notificationMasters: NotificationMasterModel[] = await NotificationMasterService.getData(filter, {
                sort: [['createdAt', 'DESC']],
                paging: {
                    limit: Number(limit),
                    page: Number(page)
                }
            })
            let count: number = await NotificationMasterService.getCount(filter);
            return helper.controllerResult({
                req,
                res,
                result: {data: notificationMasters, count},
                message: APP_MESSAGES.SUCCESS
            });
        }
    } catch (e: Error | any) {
        return helper.controllerResult({req, res, result: e, message: e.message});
    }
}

export const addNotificationMaster = async (req: Request, res: Response): Promise<Response> => {
    try {
        NotificationMasterValidations.addNotificationMaster(req);
        let {body: {title, description, type, userIds, triggers}} = req;

        let notificationMaster: NotificationMasterModel = await NotificationMasterService.createData({
            title, description, type, userIds, triggers
        });
        if (!notificationMaster) {
            return helper.controllerResult({req, res, result: 'invalid', message: APP_MESSAGES.ADD_FAILURE});
        }
        return helper.controllerResult({req, res, result: {}, message: APP_MESSAGES.ADD_SUCCESS});
    } catch (e: Error | any) {
        return helper.controllerResult({req, res, result: e, message: e.message});
    }
}

export const updateNotificationMaster = async (req: Request, res: Response): Promise<Response> => {
    try {
        NotificationMasterValidations.updateNotificationMaster(req);
        let {body: {title, description, type, userIds, triggers}, params: {id}} = req;
        let notificationMaster: NotificationMasterModel = await NotificationMasterService.getById(id);

        if (!notificationMaster) {
            return helper.controllerResult({req, res, result: 'invalid', message: APP_MESSAGES.NOT_FOUND});
        }

        notificationMaster = await NotificationMasterService.updateData({id}, {
            title, description, type, userIds, triggers
        });
        if (!notificationMaster) {
            return helper.controllerResult({req, res, result: 'invalid', message: APP_MESSAGES.UPDATE_FAILURE});
        }
        return helper.controllerResult({req, res, result: {}, message: APP_MESSAGES.UPDATE_SUCCESS});
    } catch (e: Error | any) {
        return helper.controllerResult({req, res, result: e, message: e.message});
    }
}

export const deleteNotificationMaster = async (req: Request, res: Response): Promise<Response> => {
    try {
        NotificationMasterValidations.notificationMasterIdParams(req);
        let {params: {id}} = req;
        let notificationMaster: NotificationMasterModel = await NotificationMasterService.getById(id);

        if (!notificationMaster) {
            return helper.controllerResult({req, res, result: 'invalid', message: APP_MESSAGES.NOT_FOUND});
        }
        await NotificationMasterService.deleteData({id});
        return helper.controllerResult({req, res, result: {}, message: APP_MESSAGES.DELETE_SUCCESS});
    } catch (e: Error | any) {
        return helper.controllerResult({req, res, result: e, message: e.message});
    }
}
