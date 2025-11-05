import {Request, Response} from "express";
import * as helper from "../../utils/helpers"
import APP_MESSAGES from "../../utils/message"
import {BusinessTypesService} from "../services";
import {BusinessTypesValidations} from "../validations";
import {BusinessTypesModel} from "../../utils";
import {DBService} from "../../connections";

export const businessTypesList = async (req: Request, res: Response): Promise<Response> => {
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
        let data: BusinessTypesModel[] = await BusinessTypesService.getData(filter, {
            paging: {
                limit: Number(limit),
                page: Number(page)
            }, sort: [['createdAt', 'DESC']]
        });
        let count: number = await BusinessTypesService.getCount(filter);
        return helper.controllerResult({req, res, result: {count, data: data}, message: APP_MESSAGES.SUCCESS});
    } catch (e: Error | any) {
        return helper.controllerResult({req, res, result: e, message: e.message});
    }
}

export const addBusinessType = async (req: Request, res: Response): Promise<Response> => {
    try {
        BusinessTypesValidations.addBusinessTypes(req);
        let {body: {name, enabled}} = req;
        let businessType: BusinessTypesModel = await BusinessTypesService.existsByName(name);
        if (businessType) {
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.BUSINESS_TYPE_ALREADY_EXISTS
            });
        }
        businessType = await BusinessTypesService.createData({
            name, enabled
        });
        return helper.controllerResult({req, res, result: businessType, message: APP_MESSAGES.ADD_SUCCESS});
    } catch (e: Error | any) {
        return helper.controllerResult({req, res, result: e, message: e.message});
    }
}

export const updateBusinessType = async (req: Request, res: Response): Promise<Response> => {
    try {
        BusinessTypesValidations.businessTypesIdParams(req);
        BusinessTypesValidations.updateBusinessTypes(req);
        let {body: {name, enabled}, params: {id}} = req;
        let businessType: BusinessTypesModel = await BusinessTypesService.existsById(id);
        if (!businessType) {
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.NOT_FOUND
            });
        }
        businessType = await BusinessTypesService.getOne({
            id: {[DBService.getClass().Op.not]: id},
            '': DBService.getClass().Sequelize.where(
                DBService.getClass().Sequelize.fn('LOWER', DBService.getClass().Sequelize.col('name')),
                {
                    [DBService.getClass().Op.like]: DBService.getClass().Sequelize.fn('LOWER', `%${name}%`)
                }
            )
        });
        if (businessType) {
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.BUSINESS_TYPE_ALREADY_EXISTS
            });
        }
        businessType = await BusinessTypesService.updateData({id}, {
            name, enabled
        });
        return helper.controllerResult({req, res, result: businessType, message: APP_MESSAGES.UPDATE_SUCCESS});
    } catch (e: Error | any) {
        return helper.controllerResult({req, res, result: e, message: e.message});
    }
}

export const deleteBusinessType = async (req: Request, res: Response): Promise<Response> => {
    try {
        BusinessTypesValidations.businessTypesIdParams(req);
        let {params: {id}} = req;
        let businessType: BusinessTypesModel = await BusinessTypesService.existsById(id);
        if (!businessType) {
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.NOT_FOUND
            });
        }
        await BusinessTypesService.deleteData({id});
        return helper.controllerResult({req, res, result: {}, message: APP_MESSAGES.DELETE_SUCCESS});
    } catch (e: Error | any) {
        return helper.controllerResult({req, res, result: e, message: e.message});
    }
}