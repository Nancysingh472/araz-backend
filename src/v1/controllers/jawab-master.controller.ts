import {Request, Response} from "express";
import * as helper from "../../utils/helpers"
import APP_MESSAGES from "../../utils/message"
import {JawabMasterService} from "../services";
import {JawabMasterModel} from "../../utils";
import {JawabMasterValidations} from "../validations";
import {DBService} from "../../connections";

export const getJawabMaster = async (req: Request | any, res: Response): Promise<Response> => {
    try {
        let {query: {page = 0, limit = 10, type}, params: {id}} = req;
        if (id) {
            let jawabMaster: JawabMasterModel = await JawabMasterService.getOne({id});
            return helper.controllerResult({
                req,
                res,
                result: jawabMaster ? jawabMaster : 'invalid',
                message: jawabMaster ? APP_MESSAGES.SUCCESS : APP_MESSAGES.NOT_FOUND
            });
        } else {
            let filter = {
                ...(type ? {
                    type: type,
                } : {})
            };
            let jawabMaster: JawabMasterModel[] = await JawabMasterService.getData(filter, {
                sort: [['createdAt', 'DESC']],
                paging: {
                    limit: Number(limit),
                    page: Number(page)
                },
            })
            let count: number = await JawabMasterService.getCount(filter);
            return helper.controllerResult({
                req,
                res,
                result: {data: jawabMaster, count},
                message: APP_MESSAGES.SUCCESS
            });
        }
    } catch (e: Error | any) {
        return helper.controllerResult({req, res, result: e, message: e.message});
    }
}

export const addJawabMaster = async (req: Request | any, res: Response): Promise<Response> => {
    try {
        JawabMasterValidations.addJawabMaster(req);
        let {
            body: {type, name, cta_title, cta_action, cta_text}
        } = req;
        let jawabMaster: JawabMasterModel = await JawabMasterService.getOne({
            '': DBService.getClass().Sequelize.where(
                DBService.getClass().Sequelize.fn('LOWER', DBService.getClass().Sequelize.col('name')),
                {
                    [DBService.getClass().Op.like]: DBService.getClass().Sequelize.fn('LOWER', `%${name}%`)
                }
            ),
            type
        })
        if (jawabMaster) {
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.JAWAB_MASTER_ALREADY_EXISTS
            });
        }
        jawabMaster = await JawabMasterService.createData({
            type, name, cta_title, cta_action, cta_text
        });
        return helper.controllerResult({req, res, result: jawabMaster, message: APP_MESSAGES.ADD_SUCCESS});
    } catch (e: Error | any) {
        return helper.controllerResult({req, res, result: e, message: e.message});
    }
}

export const updateJawabMaster = async (req: Request | any, res: Response): Promise<Response> => {
    try {
        JawabMasterValidations.jawabMastertIdParams(req);
        JawabMasterValidations.updateJawabMaster(req);
        let {
            params: {id},
            body: {type, name, cta_title, cta_action, cta_text}
        } = req;
        let jawabMaster: JawabMasterModel = await JawabMasterService.existsById(id);
        if (!jawabMaster) {
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.NOT_FOUND
            });
        }
        jawabMaster = await JawabMasterService.getOne({
            id: {[DBService.getClass().Op.not]: id},
            '': DBService.getClass().Sequelize.where(
                DBService.getClass().Sequelize.fn('LOWER', DBService.getClass().Sequelize.col('name')),
                {
                    [DBService.getClass().Op.like]: DBService.getClass().Sequelize.fn('LOWER', `%${name}%`)
                }
            ),
            type
        })
        if (jawabMaster) {
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.JAWAB_MASTER_ALREADY_EXISTS
            });
        }
        jawabMaster = await JawabMasterService.updateData({id}, {
            type, name, cta_title, cta_action, cta_text
        });
        return helper.controllerResult({req, res, result: jawabMaster, message: APP_MESSAGES.UPDATE_SUCCESS});
    } catch (e: Error | any) {
        return helper.controllerResult({req, res, result: e, message: e.message});
    }
}

export const deleteJawabMaster = async (req: Request, res: Response): Promise<Response> => {
    try {
        JawabMasterValidations.jawabMastertIdParams(req);
        let {params: {id}} = req;
        let jawabMaster: JawabMasterModel = await JawabMasterService.existsById(id);
        if (!jawabMaster) {
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.NOT_FOUND
            });
        }
        await JawabMasterService.deleteData({id});
        return helper.controllerResult({req, res, result: {}, message: APP_MESSAGES.DELETE_SUCCESS});
    } catch (e: Error | any) {
        return helper.controllerResult({req, res, result: e, message: e.message});
    }
}
