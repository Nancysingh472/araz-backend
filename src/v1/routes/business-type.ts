import express from "express";
import * as businessTypeController from "../controllers/business-types.controller"
import {authorize, authorizeModule} from "../middleware";

const router = express.Router();

/*
 Business Type Routes
*/

router.get('/', authorize, authorizeModule('BusinessType', 'read'), businessTypeController.businessTypesList);
router.post('/', authorize, authorizeModule('BusinessType', 'write'), businessTypeController.addBusinessType);
router.put('/:id', authorize, authorizeModule('BusinessType', 'write'), businessTypeController.updateBusinessType);
router.delete('/:id', authorize, authorizeModule('BusinessType', 'delete'), businessTypeController.deleteBusinessType);

export const businessTypeRoutes = router;