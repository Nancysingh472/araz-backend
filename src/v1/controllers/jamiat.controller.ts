import {Request, Response} from "express";
import * as helper from "../../utils/helpers"
import APP_MESSAGES from "../../utils/message"
import {ItsService, JamiatService} from "../services";
import {JamiatValidations} from "../validations";
import {JamiatModel} from "../../utils";
import {DBService} from "../../connections";
import axios from "axios";
import * as https from "node:https";

export const jamiatList = async (req: Request, res: Response): Promise<Response> => {
    try {
        let {query: {page = 0, limit = 10, search, status}} = req;
        let filter = {
            ...(search ? {
                '': DBService.getClass().Sequelize.where(
                    DBService.getClass().Sequelize.fn('LOWER', DBService.getClass().Sequelize.col('name')),
                    {
                        [DBService.getClass().Op.like]: DBService.getClass().Sequelize.fn('LOWER', `%${search}%`)
                    }
                )
            } : {}),
            ...(status ? {
                enabled: status,
            } : {})
        };
        let data: JamiatModel[] = await JamiatService.getData(filter, {
            paging: {
                limit: Number(limit),
                page: Number(page)
            }, sort: [['createdAt', 'DESC']],
        });
        let count: number = await JamiatService.getCount(filter);
        return helper.controllerResult({req, res, result: {count, data: data}, message: APP_MESSAGES.SUCCESS});
    } catch (e: Error | any) {
        return helper.controllerResult({req, res, result: e, message: e.message});
    }
}

export const addJamiat = async (req: Request, res: Response): Promise<Response> => {
    try {
        JamiatValidations.addJamiat(req);
        let {body: {name, enabled}} = req;
        let jamiat: JamiatModel = await JamiatService.existsByName(name);
        if (jamiat) {
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.JAMIAT_ALREADY_EXISTS
            });
        }
        jamiat = await JamiatService.createData({
            name, enabled
        });
        return helper.controllerResult({req, res, result: jamiat, message: APP_MESSAGES.ADD_SUCCESS});
    } catch (e: Error | any) {
        return helper.controllerResult({req, res, result: e, message: e.message});
    }
}

export const updateJamiat = async (req: Request, res: Response): Promise<Response> => {
    try {
        JamiatValidations.jamiatIdParams(req);
        JamiatValidations.updateJamiat(req);
        let {body: {name, enabled}, params: {id}} = req;
        let jamiat: JamiatModel = await JamiatService.existsById(id);
        if (!jamiat) {
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.NOT_FOUND
            });
        }
        jamiat = await JamiatService.getOne({
            id: {[DBService.getClass().Op.not]: id},
            '': DBService.getClass().Sequelize.where(
                DBService.getClass().Sequelize.fn('LOWER', DBService.getClass().Sequelize.col('name')),
                {
                    [DBService.getClass().Op.like]: DBService.getClass().Sequelize.fn('LOWER', `%${name}%`)
                }
            )
        });
        if (jamiat) {
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.JAMIAT_ALREADY_EXISTS
            });
        }
        jamiat = await JamiatService.updateData({id}, {
            name, enabled
        });
        return helper.controllerResult({req, res, result: jamiat, message: APP_MESSAGES.UPDATE_SUCCESS});
    } catch (e: Error | any) {
        return helper.controllerResult({req, res, result: e, message: e.message});
    }
}

export const deleteJamiat = async (req: Request, res: Response): Promise<Response> => {
    try {
        JamiatValidations.jamiatIdParams(req);
        let {params: {id}} = req;
        let jamiat: JamiatModel = await JamiatService.existsById(id);
        if (!jamiat) {
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.NOT_FOUND
            });
        }
        await JamiatService.deleteData({id});
        return helper.controllerResult({req, res, result: {}, message: APP_MESSAGES.DELETE_SUCCESS});
    } catch (e: Error | any) {
        return helper.controllerResult({req, res, result: e, message: e.message});
    }
}

export const syncJamiatJammat = async (req: Request, res: Response): Promise<Response> => {
    try {
        let response = await ItsService.syncJamiatJamaat();
        let list: any = response.list;
        let bulkInsertJamiat = [];
        let bulkInsertJamaat = [];
        list.forEach((item: any) => {
            bulkInsertJamiat.push({
                name: item.Jamiaat,
                external_id: item.Jamiaat_ID
            })
            bulkInsertJamaat.push({
                external_jamiat_id: item.Jamiaat_ID,
                external_id: item.Jamaat_ID,
                name: item.Jamaat,
            })
        });
        // for (let i = 0; i < bulkInsertJamiat.length; i++) {
        //     let jamiat = bulkInsertJamiat[i];
        // }
        return helper.controllerResult({req, res, result: {}, message: APP_MESSAGES.SUCCESS});
    } catch (e: Error | any) {
        console.log(e);
        return helper.controllerResult({req, res, result: e, message: e.message});
    }
}