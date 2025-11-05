import {Request, Response} from "express";
import * as helper from "../../utils/helpers"
import APP_MESSAGES from "../../utils/message"
import {
    CategoryService,
    ChildCategoryService,
    DocumentsService,
    RazaRequestService,
    SubCategoryService
} from "../services";
import {DocumentValidations} from "../validations";
import {CategoryModel, ChildCategoryModel, DocumentsModel, RazaRequest, SubCategoryModel} from "../../utils";
import {DBService} from "../../connections";
import {PdfService} from "../services/pdf.service";

export const documentsList = async (req: Request, res: Response): Promise<Response> => {
    try {
        let {query: {page = 0, limit = 10, search, status, type}, params: {id}} = req;
        if (id) {
            let document: DocumentsModel = await DocumentsService.getById(id, {
                include: [
                    {model: 'category', include: [{model: 'jamaat'}, {model: 'jamiat'}]},
                    {model: 'subCategory'},
                    {model: 'childCategory'}
                ]
            });
            return helper.controllerResult({
                req,
                res,
                result: document ? document : 'invalid',
                message: document ? APP_MESSAGES.SUCCESS : APP_MESSAGES.NOT_FOUND
            });
        } else {
            let filter = {
                type: type || 'form',
                ...(search ? {
                    '': DBService.getClass().Sequelize.where(
                        DBService.getClass().Sequelize.fn('LOWER', DBService.getClass().Sequelize.col('documents.name')),
                        {
                            [DBService.getClass().Op.like]: DBService.getClass().Sequelize.fn('LOWER', `%${search}%`)
                        }
                    )
                } : {}),
                ...(status ? {
                    enabled: status,
                } : {})
            };
            let documents: any = await DocumentsService.getData(filter, {
                paging: {
                    limit: Number(limit),
                    page: Number(page)
                }, sort: [['createdAt', 'DESC']], include: [
                    {model: 'category', include: [{model: 'jamaat'}, {model: 'jamiat'}]},
                    {model: 'subCategory'},
                    {model: 'childCategory'}
                ]
            });
            let documentsCount: any = await DocumentsService.getCount(filter);
            return helper.controllerResult({
                req,
                res,
                result: {count: documentsCount, data: documents},
                message: APP_MESSAGES.SUCCESS
            });
        }
    } catch (e: Error | any) {
        return helper.controllerResult({req, res, result: e, message: e.message});
    }
}

export const previewDocument = async (req: Request | any, res: Response): Promise<Response> => {
    try {
        let {params: {id}, user, query: {onlyHtml, withReplace}} = req;
        let document: DocumentsModel = await DocumentsService.getById(id, {
            include: [
                {model: 'category', include: [{model: 'jamaat'}, {model: 'jamiat'}]},
                {model: 'subCategory'},
                {model: 'childCategory'}
            ]
        }, null);
        let html: any = await PdfService.generateHtmlForDocument(document, user, withReplace);
        if (!onlyHtml) {
            html = await PdfService.buildPdf(html);
        }
        return helper.controllerResult({
            req,
            res,
            result: html,
            message: document ? APP_MESSAGES.SUCCESS : APP_MESSAGES.NOT_FOUND
        });
    } catch (e: Error | any) {
        console.log('DDD', e);
        return helper.controllerResult({req, res, result: e, message: e.message});
    }
}

export const previewDocumentRaza = async (req: Request | any, res: Response): Promise<Response> => {
    try {
        let {params: {id}, user, query: {onlyHtml}} = req;
        let razaRequest: RazaRequest = await RazaRequestService.getById(id, {
            include: [{model: 'razaRequestDetails'}]
        });
        if (!razaRequest) {
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.NOT_FOUND
            });
        }
        let document: DocumentsModel = await DocumentsService.getOne({
            category_id: razaRequest.category_id, sub_category_id: razaRequest.sub_category_id,
            child_category_id: razaRequest.child_category_id
        }, {
            include: [
                {model: 'category', include: [{model: 'jamaat'}, {model: 'jamiat'}]},
                {model: 'subCategory'},
                {model: 'childCategory'}
            ]
        }, null);
        let html: any = await PdfService.generateHtmlForRazaDocument(document, user, razaRequest);
        if (!onlyHtml) {
            html = await PdfService.buildPdf(html);
        }
        return helper.controllerResult({
            req,
            res,
            result: html,
            message: document ? APP_MESSAGES.SUCCESS : APP_MESSAGES.NOT_FOUND
        });
    } catch (e: Error | any) {
        console.log('DDD', e);
        return helper.controllerResult({req, res, result: e, message: e.message});
    }
}

export const addDocument = async (req: Request, res: Response): Promise<Response> => {
    try {
        DocumentValidations.addDocument(req);
        let {body: {name, enabled, categoryId, subCategoryId, childCategoryId, type}} = req;
        if (!type) {
            type = 'form';
        }
        let document: DocumentsModel = await DocumentsService.getOne({
            '': DBService.getClass().Sequelize.where(
                DBService.getClass().Sequelize.fn('LOWER', DBService.getClass().Sequelize.col('name')),
                {
                    [DBService.getClass().Op.like]: DBService.getClass().Sequelize.fn('LOWER', `%${name}%`)
                }
            ),
            type
        });
        if (document) {
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.DOCUMENT_ALREADY_EXISTS
            });
        }
        document = await DocumentsService.getOne({
            category_id: categoryId, sub_category_id: subCategoryId, child_category_id: childCategoryId, type, is_bulk: false
        });
        if (document) {
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.DOCUMENT_ALREADY_EXISTS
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
        document = await DocumentsService.createData({
            name,
            enabled,
            category_id: categoryId,
            sub_category_id: subCategoryId,
            child_category_id: childCategoryId,
            type
        });
        return helper.controllerResult({req, res, result: document, message: APP_MESSAGES.ADD_SUCCESS});
    } catch (e: Error | any) {
        return helper.controllerResult({req, res, result: e, message: e.message});
    }
}

export const updateDocument = async (req: Request, res: Response): Promise<Response> => {
    try {
        DocumentValidations.documentsIdParams(req);
        DocumentValidations.updateDocument(req);
        let {
            body: {
                name,
                enabled,
                categoryId,
                subCategoryId,
                childCategoryId,
                headerImage,
                footerImage,
                watermarkImage,
                content,
                signature, type
            }, params: {id}
        } = req;
        let document: DocumentsModel = await DocumentsService.getById(id);
        if (!document) {
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.NOT_FOUND
            });
        }
        if (!type) {
            type = document.type || 'form';
        }
        document = await DocumentsService.getOne({
            id: {[DBService.getClass().Op.not]: id},
            '': DBService.getClass().Sequelize.where(
                DBService.getClass().Sequelize.fn('LOWER', DBService.getClass().Sequelize.col('name')),
                {
                    [DBService.getClass().Op.like]: DBService.getClass().Sequelize.fn('LOWER', `%${name}%`)
                }
            ),
            type
        });
        if (document) {
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.DOCUMENT_ALREADY_EXISTS
            });
        }
        document = await DocumentsService.getOne({
            id: {[DBService.getClass().Op.not]: id},
            category_id: categoryId, sub_category_id: subCategoryId, child_category_id: childCategoryId, type, is_bulk: false
        });
        if (document) {
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.DOCUMENT_ALREADY_EXISTS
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
        document = await DocumentsService.updateData({id}, {
            name, enabled, category_id: categoryId, sub_category_id: subCategoryId, child_category_id: childCategoryId,
            headerImage, footerImage, watermarkImage, content, signature, type
        });
        return helper.controllerResult({req, res, result: document, message: APP_MESSAGES.UPDATE_SUCCESS});
    } catch (e: Error | any) {
        return helper.controllerResult({req, res, result: e, message: e.message});
    }
}

export const updateBulkDocument = async (req: Request, res: Response): Promise<Response> => {
    try {
        DocumentValidations.documentsIdParams(req);
        let {
            body: {
                content
            }, params: {id}
        } = req;
        let document: DocumentsModel = await DocumentsService.getById(id);
        if (!document) {
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.NOT_FOUND
            });
        }
        document = await DocumentsService.updateData({id}, {
            content
        });
        return helper.controllerResult({req, res, result: document, message: APP_MESSAGES.UPDATE_SUCCESS});
    } catch (e: Error | any) {
        return helper.controllerResult({req, res, result: e, message: e.message});
    }
}

export const deleteDocument = async (req: Request, res: Response): Promise<Response> => {
    try {
        DocumentValidations.documentsIdParams(req);
        let {params: {id}} = req;
        let document: DocumentsModel = await DocumentsService.getById(id);
        if (!document) {
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.NOT_FOUND
            });
        }
        await DocumentsService.deleteData({id});
        return helper.controllerResult({req, res, result: {}, message: APP_MESSAGES.DELETE_SUCCESS});
    } catch (e: Error | any) {
        return helper.controllerResult({req, res, result: e, message: e.message});
    }
}

export const getByCategory = async (req: Request, res: Response): Promise<Response> => {
    try {
        let {params: {category, subCategory, childCategory, type}} = req;
        let document: DocumentsModel = await DocumentsService.getOne({
            category_id: category, sub_category_id: subCategory,
            child_category_id: childCategory, type
        });
        return helper.controllerResult({
            req,
            res,
            result: document ? document : 'invalid',
            message: document ? APP_MESSAGES.SUCCESS : `Document ${APP_MESSAGES.NOT_FOUND}`
        });
    } catch (e: Error | any) {
        return helper.controllerResult({req, res, result: e, message: e.message});
    }
}
