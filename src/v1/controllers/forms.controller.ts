import {Request, Response} from "express";
import * as helper from "../../utils/helpers"
import APP_MESSAGES from "../../utils/message"
import {CategoryService, ChildCategoryService, FormsService, SubCategoryService} from "../services";
import {FormsValidations} from "../validations";
import {CategoryModel, ChildCategoryModel, FormsModel, SubCategoryModel} from "../../utils";
import {DBService} from "../../connections";

export const formsList = async (req: Request, res: Response): Promise<Response> => {
    try {
        let {query: {page = 0, limit = 10, search, status}, params: {id}} = req;
        if (id) {
            let forms: FormsModel = await FormsService.getById(id, {
                include: [{model: 'formQuestions'}]
            });
            return helper.controllerResult({
                req,
                res,
                result: forms ? forms : 'invalid',
                message: forms ? APP_MESSAGES.SUCCESS : APP_MESSAGES.NOT_FOUND
            });
        } else {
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
            let forms: FormsModel[] = await FormsService.getData(filter, {
                sort: [['createdAt', 'DESC']],
                paging: {
                    limit: Number(limit),
                    page: Number(page)
                },
                include: [{
                    model: 'category',
                    include: [{model: 'jamiat'}, {model: 'jamaat'}]
                }, {model: 'subCategory'}, {model: 'childCategory'}]
            })
            let count: number = await FormsService.getCount(filter);
            return helper.controllerResult({req, res, result: {data: forms, count}, message: APP_MESSAGES.SUCCESS});
        }
    } catch (e: Error | any) {
        return helper.controllerResult({req, res, result: e, message: e.message});
    }
}

export const getByCategory = async (req: Request, res: Response): Promise<Response> => {
    try {
        let {params: {category, subCategory, childCategory}} = req;
        let forms: FormsModel = await FormsService.getOne({
            category_id: category, sub_category_id: subCategory,
            child_category_id: childCategory
        }, {
            include: [{model: 'formQuestions'}]
        });
        return helper.controllerResult({
            req,
            res,
            result: forms ? forms : 'invalid',
            message: forms ? APP_MESSAGES.SUCCESS : APP_MESSAGES.NOT_FOUND
        });
    } catch (e: Error | any) {
        return helper.controllerResult({req, res, result: e, message: e.message});
    }
}

export const addForm = async (req: Request, res: Response): Promise<Response> => {
    try {
        FormsValidations.addForm(req);
        let {body: {name, enabled, categoryId, subCategoryId, childCategoryId}} = req;
        let form: FormsModel = await FormsService.existsByName(name);
        if (form) {
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.FORM_ALREADY_EXISTS
            });
        }
        form = await FormsService.getOne({
            category_id: categoryId, sub_category_id: subCategoryId, child_category_id: childCategoryId
        });
        if (form) {
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.FORM_ALREADY_EXISTS
            });
        }
        let parentCategory: CategoryModel = await CategoryService.getById(categoryId);
        if (!parentCategory) {
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.PARENT_CATEGORY_NOT_FOUND
            });
        }
        let subCategory: SubCategoryModel = await SubCategoryService.getById(subCategoryId);
        if (!subCategory) {
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.SUB_CATEGORY_NOT_FOUND
            });
        }
        let childCategory: ChildCategoryModel = await ChildCategoryService.getById(childCategoryId);
        if (!childCategory) {
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.CHILD_CATEGORY_NOT_FOUND
            });
        }
        form = await FormsService.createData({
            name, enabled, category_id: categoryId, sub_category_id: subCategoryId, child_category_id: childCategoryId
        });
        return helper.controllerResult({req, res, result: form, message: APP_MESSAGES.ADD_SUCCESS});
    } catch (e: Error | any) {
        return helper.controllerResult({req, res, result: e, message: e.message});
    }
}

export const updateForm = async (req: Request, res: Response): Promise<Response> => {
    try {
        FormsValidations.formsIdParams(req);
        FormsValidations.updateForm(req);
        let {body: {name, enabled, categoryId, subCategoryId, childCategoryId}, params: {id}} = req;
        let form: FormsModel = await FormsService.getById(id);
        if (!form) {
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.NOT_FOUND
            });
        }
        form = await FormsService.getOne({
            id: {[DBService.getClass().Op.not]: id},
            '': DBService.getClass().Sequelize.where(
                DBService.getClass().Sequelize.fn('LOWER', DBService.getClass().Sequelize.col('name')),
                {
                    [DBService.getClass().Op.like]: DBService.getClass().Sequelize.fn('LOWER', `%${name}%`)
                }
            )
        });
        if (form) {
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.FORM_ALREADY_EXISTS
            });
        }
        form = await FormsService.getOne({
            id: {[DBService.getClass().Op.not]: id},
            category_id: categoryId, sub_category_id: subCategoryId, child_category_id: childCategoryId
        });
        if (form) {
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.FORM_ALREADY_EXISTS
            });
        }
        let parentCategory: CategoryModel = await CategoryService.getById(categoryId);
        if (!parentCategory) {
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.PARENT_CATEGORY_NOT_FOUND
            });
        }
        let subCategory: SubCategoryModel = await SubCategoryService.getById(subCategoryId);
        if (!subCategory) {
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.SUB_CATEGORY_NOT_FOUND
            });
        }
        let childCategory: ChildCategoryModel = await ChildCategoryService.getById(childCategoryId);
        if (!childCategory) {
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.CHILD_CATEGORY_NOT_FOUND
            });
        }
        form = await FormsService.updateData({id}, {
            name, enabled, category_id: categoryId, sub_category_id: subCategoryId, child_category_id: childCategoryId
        });
        return helper.controllerResult({req, res, result: form, message: APP_MESSAGES.UPDATE_SUCCESS});
    } catch (e: Error | any) {
        return helper.controllerResult({req, res, result: e, message: e.message});
    }
}

export const deleteForm = async (req: Request, res: Response): Promise<Response> => {
    try {
        FormsValidations.formsIdParams(req);
        let {params: {id}} = req;
        let form: FormsModel = await FormsService.getById(id);
        if (!form) {
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.NOT_FOUND
            });
        }
        await FormsService.deleteData({id});
        return helper.controllerResult({req, res, result: {}, message: APP_MESSAGES.DELETE_SUCCESS});
    } catch (e: Error | any) {
        return helper.controllerResult({req, res, result: e, message: e.message});
    }
}
