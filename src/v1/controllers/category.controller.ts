import {Request, Response} from "express";
import * as helper from "../../utils/helpers"
import APP_MESSAGES from "../../utils/message"
import {CategoryService, JamaatService, JamiatService} from "../services";
import {CategoryValidations} from "../validations";
import {CategoryModel} from "../../utils";
import {DBService} from "../../connections";

export const categoryList = async (req: Request, res: Response): Promise<Response> => {
    try {
        let {query: {page = 0, limit = 10, search, status}} = req;
        let filter = {
            ...(search ? {
                '': DBService.getClass().Sequelize.where(
                    DBService.getClass().Sequelize.fn('LOWER', DBService.getClass().Sequelize.col('category.name')),
                    {
                        [DBService.getClass().Op.like]: DBService.getClass().Sequelize.fn('LOWER', `%${search}%`)
                    }
                )
            } : {}),
            ...(status ? {
                enabled: status,
            } : {})
        };
        let categories: CategoryModel[] = await CategoryService.getData(filter, {
            paging: {
                limit: Number(limit),
                page: Number(page)
            }, sort: [['createdAt', 'DESC']], include: [{model: 'jamaat'}, {model: 'jamiat'}]
        });
        let count: number = await CategoryService.getCount(filter);
        return helper.controllerResult({req, res, result: {count, data: categories}, message: APP_MESSAGES.SUCCESS});
    } catch (e: Error | any) {
        return helper.controllerResult({req, res, result: e, message: e.message});
    }
}

export const addCategory = async (req: Request, res: Response): Promise<Response> => {
    try {
        CategoryValidations.addCategory(req);
        let {body: {name, enabled, jamiat, jamaat}} = req;
        let category: CategoryModel = await CategoryService.existsByName(name);
        if (category) {
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.CATEGORY_ALREADY_EXISTS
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
        let jamaatData = await JamaatService.existsById(jamaat);
        if (!jamaatData) {
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.JAMAAT_NOT_EXISTS
            });
        }
        category = await CategoryService.createData({
            name, enabled, jamiat_id: jamiat, jamaat_id: jamaat
        });
        return helper.controllerResult({req, res, result: category, message: APP_MESSAGES.ADD_SUCCESS});
    } catch (e: Error | any) {
        return helper.controllerResult({req, res, result: e, message: e.message});
    }
}

export const updateCategory = async (req: Request, res: Response): Promise<Response> => {
    try {
        CategoryValidations.categoryIdParams(req);
        CategoryValidations.updateCategory(req);
        let {body: {name, enabled, jamiat, jamaat}, params: {id}} = req;
        let category: CategoryModel = await CategoryService.existsById(id);
        if (!category) {
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.NOT_FOUND
            });
        }
        category = await CategoryService.getOne({
            id: {[DBService.getClass().Op.not]: id},
            '': DBService.getClass().Sequelize.where(
                DBService.getClass().Sequelize.fn('LOWER', DBService.getClass().Sequelize.col('name')),
                {
                    [DBService.getClass().Op.like]: DBService.getClass().Sequelize.fn('LOWER', `%${name}%`)
                }
            )
        });
        if (category) {
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.CATEGORY_ALREADY_EXISTS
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
        let jamaatData = await JamaatService.existsById(jamaat);
        if (!jamaatData) {
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.JAMAAT_NOT_EXISTS
            });
        }
        category = await CategoryService.updateData({id}, {
            name, enabled, jamiat_id: jamiat, jamaat_id: jamaat
        });
        return helper.controllerResult({req, res, result: category, message: APP_MESSAGES.UPDATE_SUCCESS});
    } catch (e: Error | any) {
        return helper.controllerResult({req, res, result: e, message: e.message});
    }
}

export const deleteCategory = async (req: Request, res: Response): Promise<Response> => {
    try {
        CategoryValidations.categoryIdParams(req);
        let {params: {id}} = req;
        let category: CategoryModel = await CategoryService.existsById(id);
        if (!category) {
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.NOT_FOUND
            });
        }
        await CategoryService.deleteData({id});
        return helper.controllerResult({req, res, result: {}, message: APP_MESSAGES.DELETE_SUCCESS});
    } catch (e: Error | any) {
        return helper.controllerResult({req, res, result: e, message: e.message});
    }
}