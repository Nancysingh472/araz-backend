import express from "express";
import * as authController from "../controllers/auth.controller"
import {authorize, authorizeModule} from "../middleware";

const router = express.Router();

/*
 Delete Account Routes
*/

router.delete('/', authorize, authorizeModule('RazaRequest', 'read'), authController.deleteAccount);

export const userRoutes = router;
