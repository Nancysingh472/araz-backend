import express from "express";
import * as razaCommentController from "../controllers/raza-comment.controller"
import {authorize, authorizeModule} from "../middleware";

const router = express.Router();

/*
 Raza Comment Routes
*/

router.get('/:id', authorize, authorizeModule('RazaComment', 'read'), razaCommentController.getRazaComments);
router.post('/', authorize, authorizeModule('RazaComment', 'write'), razaCommentController.addRazaComment);
router.delete('/:id', authorize, authorizeModule('RazaComment', 'delete'), razaCommentController.deleteRazaComment);
export const razaCommentRoutes = router;