import express from "express";
import * as razaRequestController from "../controllers/raza-request.controller"
import {authorize, authorizeModule} from "../middleware";
import {previewBulkRequestData} from "../controllers/raza-request.controller";

const router = express.Router();

/*
 Raza Request Routes
*/

router.get('/', authorize, authorizeModule('RazaRequest', 'read'), razaRequestController.getRazaRequest);
router.get('/:id', authorize, authorizeModule('RazaRequest', 'read'), razaRequestController.getRazaRequest);
router.post('/', authorize, authorizeModule('RazaRequest', 'write'), razaRequestController.addRazaRequest);
router.put('/bulk-preview', authorize, authorizeModule('RazaRequest', 'write'), razaRequestController.previewBulkRequestData);
router.put('/update-bulk-status', authorize, authorizeModule('RazaRequest', 'write'), razaRequestController.updateBulkRazaRequestStatus);
router.put('/add-jawab', authorize, razaRequestController.addRazaRequestJawab);
router.put('/:id', authorize, authorizeModule('RazaRequest', 'write'), razaRequestController.updateRazaRequest);
router.delete('/:id', authorize, authorizeModule('RazaRequest', 'delete'), razaRequestController.deleteRazaRequest);
router.put('/update-status/:id', authorize, authorizeModule('RazaRequest', 'write'), razaRequestController.updateRazaRequestStatus);
router.put('/reject/:id', authorize, authorizeModule('RazaRequest', 'write'), razaRequestController.rejectRazaRequestStatus);
router.put('/mark-all-completed', authorize, authorizeModule('RazaRequest', 'write'), razaRequestController.markAllCompleted);

//
router.get('/preview-raza-document/:id', authorize, razaRequestController.previewRazaRequestDocument);
router.get('/generate-documents/:id', authorize, razaRequestController.generateDocuments);
router.get('/generate-document/:id', authorize, razaRequestController.documentsList);
router.put('/generate-document/:id', authorize, razaRequestController.updateDocument);
router.delete('/generate-documents/:id', authorize, razaRequestController.deleteRazaRequestGenerateDocuments);

router.get('/download/:id', authorize, razaRequestController.downloadAllDocuments);

router.get('/report/stats', authorize, razaRequestController.getRazaReport);

export const razaRequestRoutes = router;
