import {Request, Response} from "express";
import * as helper from "../../utils/helpers"
import APP_MESSAGES from "../../utils/message"
import {SubCategoryService, ChildCategoryService} from "../services";
import {ChildCategoryValidations} from "../validations";
import {SubCategoryModel, ChildCategoryModel} from "../../utils";
import {DBService} from "../../connections";

export const childCategoryList = async (req: Request, res: Response): Promise<Response> => {
    try {
        let {query: {page = 0, limit = 10, search, status, subCategoryId}} = req;
        let filter = {
            ...(search ? {
                '': DBService.getClass().Sequelize.where(
                    DBService.getClass().Sequelize.fn('LOWER', DBService.getClass().Sequelize.col('childCategory.name')),
                    {
                        [DBService.getClass().Op.like]: DBService.getClass().Sequelize.fn('LOWER', `%${search}%`)
                    }
                )
            } : {}),
            ...(status ? {
                enabled: status,
            } : {}),
            ...(subCategoryId ? {
                sub_category_id: subCategoryId,
            } : {})
        };
        let categories: ChildCategoryModel[] = await ChildCategoryService.getData(filter, {
            paging: {
                limit: Number(limit),
                page: Number(page)
            },
            sort: [['createdAt', 'DESC']],
            include: [{
                model: 'subCategory',
                include: [{model: 'category', include: [{model: 'jamiat'}, {model: 'jamaat'}]}]
            }]
        });
        let count: number = await ChildCategoryService.getCount(filter);
        return helper.controllerResult({req, res, result: {count, data: categories}, message: APP_MESSAGES.SUCCESS});
    } catch (e: Error | any) {
        return helper.controllerResult({req, res, result: e, message: e.message});
    }
}

export const addChildCategory = async (req: Request, res: Response): Promise<Response> => {
    try {
        ChildCategoryValidations.addChildCategory(req);
        let {body: {name, enabled, subCategoryId}} = req;
        let category: ChildCategoryModel = await ChildCategoryService.existsByName(name);
        if (category) {
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.CATEGORY_ALREADY_EXISTS
            });
        }
        let parentCategory: SubCategoryModel = await SubCategoryService.existsById(subCategoryId);
        if (!parentCategory) {
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.PARENT_CATEGORY_NOT_FOUND
            });
        }
        category = await ChildCategoryService.createData({
            name, enabled, sub_category_id: subCategoryId
        });
        return helper.controllerResult({req, res, result: category, message: APP_MESSAGES.ADD_SUCCESS});
    } catch (e: Error | any) {
        return helper.controllerResult({req, res, result: e, message: e.message});
    }
}

export const updateChildCategory = async (req: Request, res: Response): Promise<Response> => {
    try {
        ChildCategoryValidations.childCategoryIdParams(req);
        ChildCategoryValidations.updateChildCategory(req);
        let {body: {name, enabled, subCategoryId}, params: {id}} = req;
        let category: SubCategoryModel = await ChildCategoryService.existsById(id);
        if (!category) {
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.NOT_FOUND
            });
        }
        category = await ChildCategoryService.getOne({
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
        let parentCategory: SubCategoryModel = await SubCategoryService.existsById(subCategoryId);
        if (!parentCategory) {
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.PARENT_CATEGORY_NOT_FOUND
            });
        }
        category = await ChildCategoryService.updateData({id}, {
            name, enabled, sub_category_id: subCategoryId
        });
        return helper.controllerResult({req, res, result: category, message: APP_MESSAGES.UPDATE_SUCCESS});
    } catch (e: Error | any) {
        return helper.controllerResult({req, res, result: e, message: e.message});
    }
}

export const deleteChildCategory = async (req: Request, res: Response): Promise<Response> => {
    try {
        ChildCategoryValidations.childCategoryIdParams(req);
        let {params: {id}} = req;
        let category: ChildCategoryModel = await ChildCategoryService.existsById(id);
        if (!category) {
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.NOT_FOUND
            });
        }
        await ChildCategoryService.deleteData({id});
        return helper.controllerResult({req, res, result: {}, message: APP_MESSAGES.DELETE_SUCCESS});
    } catch (e: Error | any) {
        return helper.controllerResult({req, res, result: e, message: e.message});
    }
}