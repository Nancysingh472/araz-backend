import {Request, Response} from "express";
import * as helper from "../../utils/helpers"
import APP_MESSAGES from "../../utils/message"
import {CategoryService, SubCategoryService} from "../services";
import {SubCategoryValidations} from "../validations";
import {CategoryModel, SubCategoryModel} from "../../utils";
import {DBService} from "../../connections";

export const subCategoryList = async (req: Request, res: Response): Promise<Response> => {
    try {
        let {query: {page = 0, limit = 10, search, status, categoryId}} = req;
        let filter = {
            ...(search ? {
                '': DBService.getClass().Sequelize.where(
                    DBService.getClass().Sequelize.fn('LOWER', DBService.getClass().Sequelize.col('subCategory.name')),
                    {
                        [DBService.getClass().Op.like]: DBService.getClass().Sequelize.fn('LOWER', `%${search}%`)
                    }
                )
            } : {}),
            ...(status ? {
                enabled: status,
            } : {}),
            ...(categoryId ? {
                category_id: categoryId,
            } : {})
        };
        let categories: SubCategoryModel[] = await SubCategoryService.getData(filter, {
            paging: {
                limit: Number(limit),
                page: Number(page)
            },
            sort: [['createdAt', 'DESC']],
            include: [{
                model: 'category',
                include: [{model: 'jamaat'}, {model: 'jamiat'}]
            }]
        });
        let count: number = await SubCategoryService.getCount(filter);
        return helper.controllerResult({req, res, result: {count, data: categories}, message: APP_MESSAGES.SUCCESS});
    } catch (e: Error | any) {
        return helper.controllerResult({req, res, result: e, message: e.message});
    }
}

export const addSubCategory = async (req: Request, res: Response): Promise<Response> => {
    try {
        SubCategoryValidations.addSubCategory(req);
        let {body: {name, enabled, categoryId}} = req;
        let category: SubCategoryModel = await SubCategoryService.existsByName(name);
        if (category) {
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.CATEGORY_ALREADY_EXISTS
            });
        }
        let parentCategory: CategoryModel = await CategoryService.existsById(categoryId);
        if (!parentCategory) {
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.PARENT_CATEGORY_NOT_FOUND
            });
        }
        category = await SubCategoryService.createData({
            name, enabled, category_id: categoryId
        });
        return helper.controllerResult({req, res, result: category, message: APP_MESSAGES.ADD_SUCCESS});
    } catch (e: Error | any) {
        return helper.controllerResult({req, res, result: e, message: e.message});
    }
}

export const updateSubCategory = async (req: Request, res: Response): Promise<Response> => {
    try {
        SubCategoryValidations.subCategoryIdParams(req);
        SubCategoryValidations.updateSubCategory(req);
        let {body: {name, enabled, categoryId}, params: {id}} = req;
        let category: SubCategoryModel = await SubCategoryService.existsById(id)
        if (!category) {
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.NOT_FOUND
            });
        }
        category = await SubCategoryService.getOne({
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
        let parentCategory: CategoryModel = await CategoryService.existsById(categoryId);
        if (!parentCategory) {
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.PARENT_CATEGORY_NOT_FOUND
            });
        }
        category = await SubCategoryService.updateData({id}, {
            name, enabled, category_id: categoryId
        });
        return helper.controllerResult({req, res, result: category, message: APP_MESSAGES.UPDATE_SUCCESS});
    } catch (e: Error | any) {
        return helper.controllerResult({req, res, result: e, message: e.message});
    }
}

export const deleteSubCategory = async (req: Request, res: Response): Promise<Response> => {
    try {
        SubCategoryValidations.subCategoryIdParams(req);
        let {params: {id}} = req;
        let category: SubCategoryModel = await SubCategoryService.existsById(id);
        if (!category) {
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.NOT_FOUND
            });
        }
        await SubCategoryService.deleteData({id});
        return helper.controllerResult({req, res, result: {}, message: APP_MESSAGES.DELETE_SUCCESS});
    } catch (e: Error | any) {
        return helper.controllerResult({req, res, result: e, message: e.message});
    }
}