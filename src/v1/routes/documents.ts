import express from "express";
import * as documentsController from "../controllers/documents.controller"
import {authorize, authorizeModule} from "../middleware";

const router = express.Router();

/*
 Documents Routes
*/

router.get('/', authorize, authorizeModule('Documents', 'read'), documentsController.documentsList);
router.get('/:id', authorize, authorizeModule('Documents', 'read'), documentsController.documentsList);
router.get('/preview/:id', authorize, authorizeModule('Documents', 'read'), documentsController.previewDocument);
router.get('/preview-raza/:id', authorize, authorizeModule('Documents', 'read'), documentsController.previewDocumentRaza);
router.get('/:category/:subCategory/:childCategory/:type', authorize, authorizeModule('Documents', 'read'), documentsController.getByCategory);
router.post('/', authorize, authorizeModule('Documents', 'write'), documentsController.addDocument);
router.put('/:id', authorize, authorizeModule('Documents', 'write'), documentsController.updateDocument);
router.put('/bulk/:id', authorize, authorizeModule('Documents', 'write'), documentsController.updateBulkDocument);
router.delete('/:id', authorize, authorizeModule('Documents', 'delete'), documentsController.deleteDocument);

export const documentsRoutes = router;
