import express from "express";
import * as jamaatController from "../controllers/jamaat.controller"
import {authorize, authorizeModule} from "../middleware";

const router = express.Router();

/*
 Jamaat Routes
*/

router.get('/', authorize, authorizeModule('Jamaat', 'read'), jamaatController.jamaatList);
router.post('/', authorize, authorizeModule('Jamaat', 'write'), jamaatController.addJamaat);
router.put('/:id', authorize, authorizeModule('Jamaat', 'write'), jamaatController.updateJamaat);
router.delete('/:id', authorize, authorizeModule('Jamaat', 'delete'), jamaatController.deleteJamaat);

export const jamaatRoutes = router;