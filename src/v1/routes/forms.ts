import express from "express";
import * as formsController from "../controllers/forms.controller"
import {authorize, authorizeModule} from "../middleware";

const router = express.Router();

/*
 Forms Routes
*/

router.get('/', authorize, authorizeModule('Forms', 'read'), formsController.formsList);
router.get('/:id', authorize, authorizeModule('Forms', 'read'), formsController.formsList);
router.get('/:category/:subCategory/:childCategory', authorize, authorizeModule('Forms', 'read'), formsController.getByCategory);
router.post('/', authorize, authorizeModule('Forms', 'write'), formsController.addForm);
router.put('/:id', authorize, authorizeModule('Forms', 'write'), formsController.updateForm);
router.delete('/:id', authorize, authorizeModule('Forms', 'delete'), formsController.deleteForm);

export const formsRoutes = router;