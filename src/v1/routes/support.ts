import express from "express";
import * as supportController from "../controllers/support.controller"
import {authorize, authorizeModule} from "../middleware";

const router = express.Router();

/*
 Support Routes
*/

router.get('/', authorize, authorizeModule('Support', 'read'), supportController.getSupportTickets);
router.get('/:id', authorize, authorizeModule('Support', 'read'), supportController.getSupportTickets);
router.post('/', authorize, authorizeModule('Support', 'write'), supportController.addSupport);
router.put('/:id', authorize, authorizeModule('Support', 'write'), supportController.updateSupport);
export const supportRoutes = router;
