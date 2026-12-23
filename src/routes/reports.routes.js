import { Router } from "express";

import ReportsController from "../controllers/reports.controller.js";

import checkRole from "../middlewares/checkRole.middleware.js";
import verifyFirebaseToken from "../middlewares/verifyFirebaseToken.middlewaare.js";
import loadUser from "../middlewares/loadUser.middleware.js";

const router = Router();

router.get('/pending', verifyFirebaseToken, loadUser, checkRole(['MODERATOR', 'ADMIN']), ReportsController.getPending);

router.get('/', verifyFirebaseToken, loadUser, checkRole(['MODERATOR', 'ADMIN']), ReportsController.getReports);

router.post('/', verifyFirebaseToken, loadUser, ReportsController.postReport);

router.patch('/resolve', verifyFirebaseToken, loadUser, checkRole(['MODERATOR', 'ADMIN']), ReportsController.resolveReports);

export default router;