import express from "express";
import * as jamiatController from "../controllers/jamiat.controller"
import {authorize, authorizeModule} from "../middleware";

const router = express.Router();

/*
 Jamiat Routes
*/

router.get('/', authorize, authorizeModule('Jamiat', 'read'), jamiatController.jamiatList);
router.post('/', authorize, authorizeModule('Jamiat', 'write'), jamiatController.addJamiat);
router.put('/:id', authorize, authorizeModule('Jamiat', 'write'), jamiatController.updateJamiat);
router.delete('/:id', authorize, authorizeModule('Jamiat', 'delete'), jamiatController.deleteJamiat);
router.post('/sync', authorize, authorizeModule('Jamiat', 'write'), authorizeModule('Jammat', 'write'), jamiatController.syncJamiatJammat);

export const jamiatRoutes = router;