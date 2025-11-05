import express from "express";
import * as staffController from "../controllers/staff.controller"
import {authorize, authorizeModule} from "../middleware";

const router = express.Router();

/*
 Staff Routes
*/

router.get('/', authorize, authorizeModule('Staff', 'read'), staffController.getStaff);
router.post('/', authorize, authorizeModule('Staff', 'write'), staffController.addStaff);
router.put('/:id', authorize, authorizeModule('Staff', 'write'), staffController.updateStaff);
router.delete('/:id', authorize, authorizeModule('Staff', 'delete'), staffController.deleteStaff);

export const staffRoutes = router;