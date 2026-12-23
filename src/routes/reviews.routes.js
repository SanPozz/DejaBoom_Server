import { Router } from "express";

import ReviewsController from "../controllers/reviews.controller.js";

import checkRole from "../middlewares/checkRole.middleware.js";
import verifyFirebaseToken from "../middlewares/verifyFirebaseToken.middlewaare.js";
import loadUser from "../middlewares/loadUser.middleware.js";

const router = Router();

router.post('/create', verifyFirebaseToken, loadUser, checkRole(['USER']), ReviewsController.create);

router.get('/popular', ReviewsController.getPopular);

router.get('/:reviewId', verifyFirebaseToken, loadUser, checkRole(['USER', 'ADMIN', 'MODERATOR']), ReviewsController.getByReviewId);

router.put('/like', verifyFirebaseToken, loadUser, checkRole(['USER']), ReviewsController.like);
router.put('/unlike', verifyFirebaseToken, loadUser, checkRole(['USER']), ReviewsController.unlike);

router.delete('/:reviewId', verifyFirebaseToken, loadUser, checkRole(['USER', 'ADMIN', 'MODERATOR']), ReviewsController.delete);

export default router;