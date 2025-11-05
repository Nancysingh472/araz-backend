import express from "express";
import * as subCategoryController from "../controllers/sub-category.controller"
import {authorize, authorizeModule} from "../middleware";

const router = express.Router();

/*
 Sub Category Routes
*/

router.get('/', authorize, authorizeModule('SubCategory', 'read'), subCategoryController.subCategoryList);
router.post('/', authorize, authorizeModule('SubCategory', 'write'), subCategoryController.addSubCategory);
router.put('/:id', authorize, authorizeModule('SubCategory', 'write'), subCategoryController.updateSubCategory);
router.delete('/:id', authorize, authorizeModule('SubCategory', 'delete'), subCategoryController.deleteSubCategory);

export const subCategoryRoutes = router;