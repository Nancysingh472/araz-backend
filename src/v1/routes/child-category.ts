import express from "express";
import * as childCategoryController from "../controllers/child-category.controller"
import {authorize, authorizeModule} from "../middleware";

const router = express.Router();

/*
 Child Category Routes
*/

router.get('/', authorize, authorizeModule('ChildCategory', 'read'), childCategoryController.childCategoryList);
router.post('/', authorize, authorizeModule('ChildCategory', 'write'), childCategoryController.addChildCategory);
router.put('/:id', authorize, authorizeModule('ChildCategory', 'write'), childCategoryController.updateChildCategory);
router.delete('/:id', authorize, authorizeModule('ChildCategory', 'delete'), childCategoryController.deleteChildCategory);

export const childCategoryRoutes = router;