import express from "express";
import * as uploadController from "../controllers/upload.controller"
import {authorize} from "../middleware";

const router = express.Router();

/*
 Upload Routes
*/

router.post('/get-upload-signed-url', authorize, uploadController.getUploadSignedUrl);
router.post('/get-download-signed-url', authorize, uploadController.getDownloadSignedUrl);

export const uploadsRoutes = router;