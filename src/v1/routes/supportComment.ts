import express from "express";
import * as supportCommentController from "../controllers/support-comment.controller"
import {authorize, authorizeModule} from "../middleware";

const router = express.Router();

/*
 Support Comment Routes
*/

router.get('/:supportId', authorize, authorizeModule('SupportComment', 'read'), supportCommentController.getSupportComments);
router.post('/', authorize, authorizeModule('SupportComment', 'write'), supportCommentController.addSupportComment);
router.delete('/:id', authorize, authorizeModule('SupportComment', 'delete'), supportCommentController.deleteSupportComment);
export const supportCommentRoutes = router;
