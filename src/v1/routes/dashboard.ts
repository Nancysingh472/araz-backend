import express from "express";
import * as razaRequestController from "../controllers/raza-request.controller"
import {authorize, authorizeModule} from "../middleware";

const router = express.Router();

/*
 Dashboard Routes
*/

router.get('/', authorize, authorizeModule('RazaRequest', 'read'), razaRequestController.getRazaRequestForDashboard);

export const dashboardRequestRoutes = router;
