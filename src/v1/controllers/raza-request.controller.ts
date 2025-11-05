import {Request, Response} from "express";
import * as helper from "../../utils/helpers"
import APP_MESSAGES from "../../utils/message"
import {
    DocumentsService,
    FormsService,
    JawabMasterService,
    RazaJawabService,
    RazaRequestDetailsService,
    RazaRequestService,
} from "../services";
import {
    DocumentsModel,
    FormsModel,
    RazaRequest,
    RazaRequestDocumentsModel
} from "../../utils";
import {RazaRequestsValidations} from "../validations";
import {DBService} from "../../connections";
import {RazaRequestDocumentsService} from "../services/raza_request_documents.service";
import {PdfService} from "../services/pdf.service";
import {v4 as uuidv4} from 'uuid';

export const getRazaRequest = async (req: Request | any, res: Response): Promise<Response> => {
    try {
        let {
            query: {page = 0, limit = 10, status, categoryId, subCategory},
            params: {id},
            user: {id: userId, role}
        } = req;
        if (id) {
            let filter: { id: string, user_id?: string } = {id: id};

            // Add user_id to the filter only if the role is not "SuperAdmin"
            if (!["SuperAdmin", 'Verifier'].includes(role.name)) {
                filter.user_id = userId.toString();
            }
            let forms: RazaRequest = await RazaRequestService.getOne(filter, {
                include: [
                    {
                        model: 'forms',
                        include: [{model: 'formQuestions'}, {model: 'subCategory'}, {model: 'childCategory'}]
                    },
                    {model: 'razaRequestDetails'}, {model: 'razaJawab', include: [{model: 'jawab'}]},
                    {model: 'razaRequestDocuments'},
                    {model: 'razaJawab'},
                    {model: 'category', include: [{model: 'jamaat'}, {model: 'jamiat'}]},
                ]
            });
            return helper.controllerResult({
                req,
                res,
                result: forms ? forms : 'invalid',
                message: forms ? APP_MESSAGES.SUCCESS : APP_MESSAGES.NOT_FOUND
            });
        } else {
            if (!status && (role.name === "SuperAdmin" || role.name === "Verifier")) {
                status = {[DBService.getClass().Op.not]: "draft"};
            }
            let filter = {
                ...(!["SuperAdmin", 'Verifier'].includes(role.name) ? {
                    user_id: userId,
                } : {}),
                ...((role.name == "SuperAdmin" || role.name == "Verifier") ? {
                    status: {[DBService.getClass().Op.not]: "draft"}
                } : {}),
                ...(status ? {
                    status: status,
                } : {}),
                ...(categoryId ? {
                    category_id: categoryId,
                } : {}),
                ...(subCategory ? {
                    sub_category_id: subCategory,
                } : {}),
            };
            let requests: RazaRequest[] = await RazaRequestService.getData(filter, {
                sort: [['createdAt', 'DESC']],
                paging: {
                    limit: Number(limit),
                    page: Number(page)
                },
                include: [
                    {model: 'forms', include: [{model: 'formQuestions'}]},
                    {model: 'category', include: [{model: 'jamaat'}, {model: 'jamiat'}]},
                    // {model: 'subCategory'},
                    {model: 'user'},
                ]
            })
            let count: number = await RazaRequestService.getCount(filter);
            return helper.controllerResult({req, res, result: {data: requests, count}, message: APP_MESSAGES.SUCCESS});
        }
    } catch (e: Error | any) {
        return helper.controllerResult({req, res, result: e, message: e.message});
    }
}

export const getRazaRequestForDashboard = async (req: Request | any, res: Response): Promise<Response> => {
    try {
        let {
            query: {page = 0, limit = 5, status, categoryId, subCategory},
            user: {id: userId, role}
        } = req;
        let filter = {
            ...(!["SuperAdmin", 'Verifier'].includes(role.name) ? {
                user_id: userId,
            } : {}),
            ...(status ? {
                status: {[DBService.getClass().Op.not]: "draft"},
            } : {}),
            ...(categoryId ? {
                category_id: categoryId,
            } : {}),
            ...(subCategory ? {
                sub_category_id: subCategory,
            } : {}),
        };
        let requests: RazaRequest[] = await RazaRequestService.getData(filter, {
            sort: [['createdAt', 'DESC']],
            paging: {
                limit: Number(limit),
                page: Number(page)
            },
            include: [
                {
                    model: 'forms',
                    include: [{model: 'formQuestions'}, {model: 'subCategory'}, {model: 'childCategory'}]
                },
                {model: 'razaRequestDetails'}, {model: 'razaJawab', include: [{model: 'jawab'}]},
                {model: 'razaRequestDocuments'},
                {model: 'razaJawab'},
                {model: 'category', include: [{model: 'jamaat'}, {model: 'jamiat'}]},
            ]
        })
        return helper.controllerResult({req, res, result: {data: requests}, message: APP_MESSAGES.SUCCESS});
    } catch (e: Error | any) {
        return helper.controllerResult({req, res, result: e, message: e.message});
    }
}

export const addRazaRequest = async (req: Request | any, res: Response): Promise<Response> => {
    let transaction = await DBService.getInstance()!.transaction();
    try {
        RazaRequestsValidations.addRazaRequest(req);
        let {
            body: {
                formId,
                its_id,
                contact,
                questionAnswers,
                status
            },
            user: {id: userId}
        } = req;
        let form: FormsModel = await FormsService.existsById(formId);
        if (!form) {
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.NOT_FOUND
            });
        }
        let razaRequest: RazaRequest = await RazaRequestService.createData({
            form_id: formId, its_id, contact, user_id: userId, category_id: form.category_id,
            sub_category_id: form.sub_category_id, child_category_id: form.child_category_id,
            ...(status ? {status} : {})
        }, {transaction, autoCommit: false});
        let bulkInsert = questionAnswers.map((item: any) => ({
            raza_request_id: razaRequest.id,
            question_id: item.questionId,
            question: item.question,
            questionType: item.questionType,
            answer: item.answer,
        }))
        await RazaRequestDetailsService.getModel().bulkCreate(bulkInsert, {transaction, autoCommit: false});
        await transaction.commit();
        return helper.controllerResult({req, res, result: razaRequest, message: APP_MESSAGES.ADD_SUCCESS});
    } catch (e: Error | any) {
        await transaction.rollback();
        return helper.controllerResult({req, res, result: e, message: e.message});
    }
}

export const updateRazaRequest = async (req: Request | any, res: Response): Promise<Response> => {
    let transaction = await DBService.getInstance()!.transaction();
    try {
        RazaRequestsValidations.razaRequestIdParams(req);
        RazaRequestsValidations.updateRazaRequest(req);
        let {
            body: {
                formId,
                its_id,
                contact,
                questionAnswers,
                status
            },
            user: {id: userId},
            params: {id}
        } = req;

        let razaRequest: RazaRequest = await RazaRequestService.getById(id);
        if (!razaRequest) {
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.NOT_FOUND
            });
        }
        if (razaRequest.user_id !== userId) {
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.RAZA_REQUEST_NOT_ALLOWED_TO_UPDATE
            });
        }
        if (razaRequest.status !== 'draft') {
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.RAZA_REQUEST_NOT_ALLOWED_TO_UPDATE
            });
        }
        let form: FormsModel = await FormsService.existsById(formId);
        if (!form) {
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.NOT_FOUND
            });
        }
        razaRequest = await RazaRequestService.updateData({id: id}, {
            form_id: formId, its_id, contact, user_id: userId, category_id: form.category_id,
            sub_category_id: form.sub_category_id, child_category_id: form.child_category_id,
            ...(status ? {status} : {status: 'pending'})
        }, {transaction, autoCommit: false});
        await Promise.all(questionAnswers.map((item: any) => RazaRequestDetailsService.updateData({id: item.id}, {answer: item.answer}, {transaction, autoCommit: false})));
        await transaction.commit();
        return helper.controllerResult({req, res, result: razaRequest, message: APP_MESSAGES.ADD_SUCCESS});
    } catch (e: Error | any) {
        await transaction.rollback();
        return helper.controllerResult({req, res, result: e, message: e.message});
    }
}

export const deleteRazaRequest = async (req: Request | any, res: Response): Promise<Response> => {
    try {
        RazaRequestsValidations.razaRequestIdParams(req);
        let {params: {id}, user} = req;
        let razaRequest: RazaRequest = await RazaRequestService.existsById(id);
        if (!razaRequest) {
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.NOT_FOUND
            });
        }
        if (user.role.name === "SuperAdmin") {
            await RazaRequestService.deleteData({id});
            return helper.controllerResult({req, res, result: {}, message: APP_MESSAGES.ADD_SUCCESS});
        }
        if (razaRequest.user_id === user.id && razaRequest.status === 'draft') {
            await RazaRequestService.deleteData({id});
            return helper.controllerResult({req, res, result: {}, message: APP_MESSAGES.ADD_SUCCESS});
        }
        return helper.controllerResult({
            req,
            res,
            result: 'invalid',
            message: APP_MESSAGES.CANNOT_DELETE_RAZA
        });
    } catch (e: Error | any) {
        return helper.controllerResult({req, res, result: e, message: e.message});
    }
}

export const updateRazaRequestStatus = async (req: Request | any, res: Response): Promise<Response> => {
    try {
        RazaRequestsValidations.razaRequestIdParams(req);
        RazaRequestsValidations.updateRazaRequestStatus(req);
        let {params: {id}, body: {status}} = req;
        let razaRequest: RazaRequest = await RazaRequestService.existsById(id);
        if (!razaRequest) {
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.NOT_FOUND
            });
        }
        if (razaRequest.status === 'rejected' || razaRequest.status === 'completed') {
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.RAZA_REQUEST_NOT_ALLOWED_TO_UPDATE
            });
        }
        await RazaRequestService.updateData({id}, {
            status
        });
        return helper.controllerResult({req, res, result: {}, message: APP_MESSAGES.UPDATE_SUCCESS});
    } catch (e: Error | any) {
        return helper.controllerResult({req, res, result: e, message: e.message});
    }
}

export const updateBulkRazaRequestStatus = async (req: Request | any, res: Response): Promise<Response> => {
    try {
        RazaRequestsValidations.razaBulkApproveRequest(req);
        let {body: {status, ids}} = req;
        let razaRequest: RazaRequest[] = await RazaRequestService.getData({id: {[DBService.getClass().Op.in]: ids}});

        if (!ids.length || ids.length !== razaRequest.length || !!razaRequest.find(item => item.status === 'rejected' || item.status === 'completed')) {
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.RAZA_REQUEST_NOT_ALLOWED_TO_UPDATE
            });
        }
        await RazaRequestService.updateData({id: {[DBService.getClass().Op.in]: ids}}, {
            status, bulk_group: uuidv4() // to determine in future which records are grouped
        }, {updateMany: true});
        return helper.controllerResult({req, res, result: {}, message: APP_MESSAGES.UPDATE_SUCCESS});
    } catch (e: Error | any) {
        return helper.controllerResult({req, res, result: e, message: e.message});
    }
}

export const previewBulkRequestData = async (req: Request | any, res: Response): Promise<Response> => {
    try {
        RazaRequestsValidations.bulkPreviewRequests(req);
        let {body: {requestIds, pdf = false, isBulk = false}} = req;
        let razaRequest: RazaRequest[] = [];
        if (!isBulk) {
            razaRequest = await RazaRequestService.getData({id: {[DBService.getClass().Op.in]: requestIds}}, {
                sort: [['createdAt', 'DESC']],
                include: [{model: 'subCategory'}]
            })
        } else {
            razaRequest = await RazaRequestService.getData({bulk_group: {[DBService.getClass().Op.in]: requestIds}}, {
                sort: [['createdAt', 'DESC']],
                include: [{model: 'subCategory'}]
            })
        }
        let content: any = await PdfService.generateHtmlForBulkPreviewRazaRequestDocument(razaRequest, true);
        if (pdf) {
            content = await PdfService.buildPdf(content);
        }
        return helper.controllerResult({req, res, result: content, message: APP_MESSAGES.SUCCESS});
    } catch (e: Error | any) {
        return helper.controllerResult({req, res, result: e, message: e.message});
    }
}

export const rejectRazaRequestStatus = async (req: Request | any, res: Response): Promise<Response> => {
    try {
        RazaRequestsValidations.razaRequestIdParams(req);
        RazaRequestsValidations.rejectRazaRequestStatus(req);
        let {params: {id}, body: {rejectReason}} = req;
        let razaRequest: RazaRequest = await RazaRequestService.existsById(id);
        if (!razaRequest) {
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.NOT_FOUND
            });
        }
        await RazaRequestService.updateData({id}, {
            rejectReason, status: 'rejected'
        });
        return helper.controllerResult({req, res, result: {}, message: APP_MESSAGES.UPDATE_SUCCESS});
    } catch (e: Error | any) {
        return helper.controllerResult({req, res, result: e, message: e.message});
    }
}

export const documentsList = async (req: Request, res: Response): Promise<Response> => {
    try {
        let {query: {page = 0, limit = 10, search, status}, params: {id}} = req;
        if (id) {
            let document: RazaRequestDocumentsModel = await RazaRequestDocumentsService.getById(id);
            return helper.controllerResult({
                req,
                res,
                result: document ? document : 'invalid',
                message: document ? APP_MESSAGES.SUCCESS : APP_MESSAGES.NOT_FOUND
            });
        } else {
            let filter = {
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
            let documents: any = await RazaRequestDocumentsService.getData(filter, {
                paging: {
                    limit: Number(limit),
                    page: Number(page)
                }, sort: [['createdAt', 'DESC']]
            });
            let documentsCount: any = await RazaRequestDocumentsService.getCount(filter);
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

export const updateDocument = async (req: Request, res: Response): Promise<Response> => {
    try {
        RazaRequestsValidations.documentsIdParams(req);
        RazaRequestsValidations.updateDocument(req);
        let {
            body: {
                name,
                headerImage,
                footerImage,
                watermarkImage,
                content,
                signature
            }, params: {id}
        } = req;
        let document: RazaRequestDocumentsModel = await RazaRequestDocumentsService.getById(id);
        if (!document) {
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.NOT_FOUND
            });
        }

        document = await RazaRequestDocumentsService.updateData({id}, {
            name, headerImage, footerImage, watermarkImage, content, signature
        });
        return helper.controllerResult({req, res, result: document, message: APP_MESSAGES.UPDATE_SUCCESS});
    } catch (e: Error | any) {
        return helper.controllerResult({req, res, result: e, message: e.message});
    }
}


export const generateDocuments = async (req: Request | any, res: Response): Promise<Response> => {
    let transaction = await DBService.getInstance()!.transaction();

    try {
        RazaRequestsValidations.razaRequestIdParams(req);

        let {params: {id}} = req;
        let razaRequest: RazaRequest = await RazaRequestService.existsById(id);

        if (!razaRequest) {
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.NOT_FOUND,
            });
        }

        // Fetch existing documents for the raza_request_id
        const existingDocuments = await RazaRequestDocumentsService.getModel().findAll({
            where: {raza_request_id: razaRequest.id},
        });

        const existingTypes = existingDocuments.map((doc: any) => doc.type);

        // Determine which documents are missing
        const missingDocuments: string[] = [];
        if (!existingTypes.includes("manzoori")) missingDocuments.push("manzoori");
        if (!existingTypes.includes("istershaad")) missingDocuments.push("istershaad");

        if (missingDocuments.length === 0) {
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: "Both Manzoori and Istershaad documents already exist for this request.",
            });
        }

        // Fetch documents only for missing types
        let documentsToSave: any[] = [];
        if (missingDocuments.includes("manzoori")) {
            let manzooriDocument = await DocumentsService.getOne({
                category_id: razaRequest.category_id,
                sub_category_id: razaRequest.sub_category_id,
                child_category_id: razaRequest.child_category_id,
                type: "manzoori",
            });

            if (manzooriDocument) {
                documentsToSave.push({
                    raza_request_id: razaRequest.id,
                    headerImage: manzooriDocument.headerImage,
                    footerImage: manzooriDocument.footerImage,
                    watermarkImage: manzooriDocument.watermarkImage,
                    content: manzooriDocument.content,
                    signature: manzooriDocument.signature,
                    type: "manzoori",
                    name: manzooriDocument.name,
                });
            }
        }

        if (missingDocuments.includes("istershaad")) {
            let istershaadDocument = await DocumentsService.getOne({
                category_id: razaRequest.category_id,
                sub_category_id: razaRequest.sub_category_id,
                child_category_id: razaRequest.child_category_id,
                type: "istershaad",
            });

            if (istershaadDocument) {
                documentsToSave.push({
                    raza_request_id: razaRequest.id,
                    headerImage: istershaadDocument.headerImage,
                    footerImage: istershaadDocument.footerImage,
                    watermarkImage: istershaadDocument.watermarkImage,
                    content: istershaadDocument.content,
                    signature: istershaadDocument.signature,
                    type: "istershaad",
                    name: istershaadDocument.name,
                });
            }
        }

        if (documentsToSave.length > 0) {
            // Save only the missing documents
            await RazaRequestDocumentsService.getModel().bulkCreate(documentsToSave, {transaction});
            // await RazaRequestService.updateData({id: razaRequest.id}, {status: 'generated'}, {transaction});
            await transaction.commit();
            // Generate a message specifying which documents were created
            const createdDocumentTypes = documentsToSave.map(doc => doc.type).join(" and ");
            return helper.controllerResult({
                req,
                res,
                result: {message: `Documents (${createdDocumentTypes}) generated and saved successfully.`},
                message: APP_MESSAGES.SUCCESS,
            });
        } else {
            await transaction.rollback();
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: "Required document templates are not available for this request. Please ensure all templates exist.",
            });
        }
    } catch (e: Error | any) {
        await transaction.rollback();
        return helper.controllerResult({
            req,
            res,
            result: e,
            message: e.message,
        });
    }
};

export const previewRazaRequestDocument = async (req: Request | any, res: Response): Promise<Response> => {
    try {
        let {params: {id}, user, query: {onlyHtml, withReplace}} = req;
        let document: RazaRequestDocumentsModel = await RazaRequestDocumentsService.getById(id);
        if (!document) {
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.NOT_FOUND,
            });
        }
        let razaRequest: RazaRequest = await RazaRequestService.existsById(document?.raza_request_id ? document.raza_request_id.toString() : "");
        let html: any = await PdfService.generateHtmlForRazaRequestDocument(document, user, razaRequest, withReplace);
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
        return helper.controllerResult({req, res, result: e, message: e.message});
    }
}

export const downloadAllDocuments = async (req: Request | any, res: Response): Promise<Response> => {
    try {
        let {params: {id}, user, query: {onlyHtml, withReplace}} = req;
        let razaRequest: RazaRequest = await RazaRequestService.getById(id, {
            include: [{model: 'razaRequestDetails'}]
        });
        if (!razaRequest) {
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.NOT_FOUND,
            });
        }
        let documents: RazaRequestDocumentsModel[] = await RazaRequestDocumentsService.getData({raza_request_id: id});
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
        let documentHtml: any = await PdfService.generateHtmlForRazaDocument(document, user, razaRequest);
        for (let i = 0; i < documents.length; i++) {
            documentHtml += await PdfService.generateHtmlForRazaRequestDocument(documents[i], user, razaRequest, withReplace);
        }
        if (!onlyHtml) {
            documentHtml = await PdfService.buildPdf(documentHtml);
        }
        return helper.controllerResult({
            req,
            res,
            result: documentHtml,
            message: document ? APP_MESSAGES.SUCCESS : APP_MESSAGES.NOT_FOUND
        });
    } catch (e: Error | any) {
        return helper.controllerResult({req, res, result: e, message: e.message});
    }
}

export const deleteRazaRequestGenerateDocuments = async (req: Request | any, res: Response): Promise<Response> => {
    try {
        RazaRequestsValidations.razaRequestIdParams(req);
        let {params: {id}} = req;
        let docs: RazaRequestDocumentsModel = await RazaRequestDocumentsService.existsById(id);
        if (!docs) {
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.NOT_FOUND
            });
        }
        await RazaRequestDocumentsService.deleteData({id});
        return helper.controllerResult({req, res, result: {}, message: APP_MESSAGES.ADD_SUCCESS});

    } catch (e: Error | any) {
        return helper.controllerResult({req, res, result: e, message: e.message});
    }
}


export const addRazaRequestJawab = async (req: Request | any, res: Response): Promise<Response> => {
    let transaction = await DBService.getInstance()!.transaction();
    try {
        RazaRequestsValidations.addRazaRequestJawab(req);
        let {body: {raza_ids, jawab_answers, jawab_recommanded_service, jawab_additional}} = req;
        if (!Array.isArray(raza_ids)) {
            raza_ids = [raza_ids];
        }
        let razaRequest: number = await RazaRequestService.getCount({
            id: {[DBService.getClass().Op.in]: raza_ids}
        });
        if (raza_ids.length !== razaRequest) {
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.ONE_OF_RAZA_REQUEST_NOT_FOUND
            });
        }
        await RazaRequestService.updateData({id: {[DBService.getClass().Op.in]: raza_ids}}, {
            jawab_additional
        }, {updateMany: true});
        let jawabMasters: number = await JawabMasterService.getCount({
            id: {[DBService.getClass().Op.in]: jawab_answers}, type: 'answer'
        });

        if (jawabMasters !== jawab_answers.length) {
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.ONE_OF_JAWAB_MASTER_NOT_FOUND
            });
        }
        jawabMasters = await JawabMasterService.getCount({
            id: {[DBService.getClass().Op.in]: jawab_recommanded_service}, type: 'service'
        });
        if (jawabMasters !== jawab_recommanded_service.length) {
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.ONE_OF_JAWAB_MASTER_NOT_FOUND
            });
        }
        let jawabs = [...jawab_answers, ...jawab_recommanded_service];
        let bulkInsert: any[] = [];
        raza_ids.forEach((item: any) => {
            jawabs.forEach((jawab: any) => {
                bulkInsert.push({
                    raza_request_id: item,
                    jawab
                })
            })
        });
        await RazaJawabService.getModel().bulkCreate(bulkInsert, {transaction});
        await transaction.commit();
        return helper.controllerResult({req, res, result: {}, message: APP_MESSAGES.UPDATE_SUCCESS});
    } catch (e: Error | any) {
        await transaction.rollback();
        return helper.controllerResult({req, res, result: e, message: e.message});
    }
}

export const markAllCompleted = async (req: Request | any, res: Response): Promise<Response> => {
    try {
        RazaRequestsValidations.markRazaRequestComplete(req);
        let {body: {raza_ids}} = req;
        if (!Array.isArray(raza_ids)) {
            raza_ids = [raza_ids];
        }
        let razaRequest: number = await RazaRequestService.getCount({
            id: {[DBService.getClass().Op.in]: raza_ids}
        });
        if (raza_ids !== razaRequest) {
            return helper.controllerResult({
                req,
                res,
                result: 'invalid',
                message: APP_MESSAGES.ONE_OF_RAZA_REQUEST_NOT_FOUND
            });
        }
        await RazaRequestService.updateData({id: {[DBService.getClass().Op.in]: raza_ids}}, {
            status: 'completed'
        }, {updateMany: true});
        return helper.controllerResult({req, res, result: {}, message: APP_MESSAGES.UPDATE_SUCCESS});
    } catch (e: Error | any) {
        return helper.controllerResult({req, res, result: e, message: e.message});
    }
}

export const getRazaReport = async (req: Request | any, res: Response): Promise<Response> => {
    try {
        // Count requests by the different statuses without any filters
        const counts = await Promise.all([
            RazaRequestService.getCount({status: 'pending'}),      // New Raza Requests
            RazaRequestService.getCount({status: 'progress'}),     // In-Progress Raza Requests
            RazaRequestService.getCount({status: 'rejected'}),     // Rejected Raza Requests
            RazaRequestService.getCount({status: 'completed'})     // Completed Raza Requests
        ]);


        // Return the counts
        return helper.controllerResult({
            req,
            res,
            result: {
                newRazaRequestCount: counts[0],
                inProgressRazaRequestCount: counts[1],
                rejectedRazaRequestCount: counts[2],
                completedRazaRequestCount: counts[3]
            },
            message: APP_MESSAGES.SUCCESS
        });
    } catch (e: Error | any) {
        return helper.controllerResult({req, res, result: e, message: e.message});
    }
};
