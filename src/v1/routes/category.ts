import express from "express";
import * as categoryController from "../controllers/category.controller"
import {authorize, authorizeModule} from "../middleware";

const router = express.Router();

/*
 Category Routes
*/

router.get('/', authorize, authorizeModule('Category', 'read'), categoryController.categoryList);
router.post('/', authorize, authorizeModule('Category', 'write'), categoryController.addCategory);
router.put('/:id', authorize, authorizeModule('Category', 'write'), categoryController.updateCategory);
router.delete('/:id', authorize, authorizeModule('Category', 'delete'), categoryController.deleteCategory);

export const categoryRoutes = router;