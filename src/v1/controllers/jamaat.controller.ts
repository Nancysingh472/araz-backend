import {Request, Response} from "express";
import * as helper from "../../utils/helpers"
import APP_MESSAGES from "../../utils/message"
import {JamaatService, JamiatService} from "../services";
import {JamaatValidations} from "../validations";
import {JamaatModel} from "../../utils";
import {DBService} from "../../connections";

export const jamaatList = async (req: Request, res: Response): Promise<Response> => {
    try {
        let {query: {page = 0, limit = 10, search, status, jamiat}} = req;
        let filter = {
            ...(search ? {
                '': DBService.getClass().Sequelize.where(
                    DBService.getClass().Sequelize.fn('LOWER', DBService.getClass().Sequelize.col('jamaat.name')),
                    {
                        [DBService.getClass().Op.like]: DBService.getClass().Sequelize.fn('LOWER', `%${search}%`)
                    }
                )
            } : {}),
            ...(status ? {
                enabled: status,
            } : {}),
            ...(jamiat ? {
                jamiat_id: jamiat
            } : {})
        };
        let data: JamaatModel[] = await JamaatService.getData(filter, {
            paging: {
                limit: Number(limit),
                page: Number(page)
            }, sort: [['createdAt', 'DESC']], include: [{model: 'jamiat'}]
        });
        let count: number = await JamaatService.getCount(filter);
        return helper.controllerResult({req, res, result: {count, data: data}, message: APP_MESSAGES.SUCCESS});
    } catch (e: Error | any) {
        return helper.controllerResult({req, res, result: e, message: e.message});
    }
}

export const addJamaat = async (req: Request, res: Response): Promise<Response> => {
    try {
        JamaatValidations.addJamaat(req);
        let {body: {name, enabled, jamiat}} = req;
        let jamaat: JamaatModel = await JamaatService.existsByName(name);
        if (jamaat) {
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.JAMAAT_ALREADY_EXISTS
            });
        }
        let jamiatData = await JamiatService.existsById(jamiat);
        if (!jamiatData) {
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.JAMIAT_NOT_EXISTS
            });
        }
        jamaat = await JamaatService.createData({
            name, enabled, jamiat_id: jamiat
        });
        return helper.controllerResult({req, res, result: jamaat, message: APP_MESSAGES.ADD_SUCCESS});
    } catch (e: Error | any) {
        return helper.controllerResult({req, res, result: e, message: e.message});
    }
}

export const updateJamaat = async (req: Request, res: Response): Promise<Response> => {
    try {
        JamaatValidations.jamaatIdParams(req);
        JamaatValidations.updateJamaat(req);
        let {body: {name, enabled, jamiat}, params: {id}} = req;
        let jamaat: JamaatModel = await JamaatService.existsById(id);
        if (!jamaat) {
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.NOT_FOUND
            });
        }
        jamaat = await JamaatService.getOne({
            id: {[DBService.getClass().Op.not]: id},
            '': DBService.getClass().Sequelize.where(
                DBService.getClass().Sequelize.fn('LOWER', DBService.getClass().Sequelize.col('name')),
                {
                    [DBService.getClass().Op.like]: DBService.getClass().Sequelize.fn('LOWER', `%${name}%`)
                }
            )
        });
        if (jamaat) {
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.JAMAAT_ALREADY_EXISTS
            });
        }
        let jamiatData = await JamiatService.existsById(jamiat);
        if (!jamiatData) {
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.JAMIAT_NOT_EXISTS
            });
        }
        jamaat = await JamaatService.updateData({id}, {
            name, enabled, jamiat_id: jamiat
        });
        return helper.controllerResult({req, res, result: jamaat, message: APP_MESSAGES.UPDATE_SUCCESS});
    } catch (e: Error | any) {
        return helper.controllerResult({req, res, result: e, message: e.message});
    }
}

export const deleteJamaat = async (req: Request, res: Response): Promise<Response> => {
    try {
        JamaatValidations.jamaatIdParams(req);
        let {params: {id}} = req;
        let jamaat: JamaatModel = await JamaatService.existsById(id);
        if (!jamaat) {
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.NOT_FOUND
            });
        }
        await JamaatService.deleteData({id});
        return helper.controllerResult({req, res, result: {}, message: APP_MESSAGES.DELETE_SUCCESS});
    } catch (e: Error | any) {
        return helper.controllerResult({req, res, result: e, message: e.message});
    }
}
