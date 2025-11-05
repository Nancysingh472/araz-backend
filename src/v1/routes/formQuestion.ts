import express from "express";
import * as formQuestionsController from "../controllers/form-questions.controller"
import {authorize, authorizeModule} from "../middleware";

const router = express.Router();

/*
 Form Question Routes
*/

router.post('/', authorize, authorizeModule('Form', 'write'), formQuestionsController.addFormQuestion);
router.put('/:id', authorize, authorizeModule('Forms', 'write'), formQuestionsController.updateFormQuestion);
router.delete('/:id', authorize, authorizeModule('Forms', 'delete'), formQuestionsController.deleteFormQuestion);

export const formQuestionsRoutes = router;