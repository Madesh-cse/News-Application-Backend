import { Router } from "express";
import {createTopic,getUserTopics,updateTopic,toggleTopicStatus,deleteTopic,} from "../controllers/userTopic.controller.js";
import {createTopicSchema,updateTopicSchema,topicIdParamsSchema,} from "../validators/userTopic.validator.js";
import {validateBody,validateParams,} from "../middlewares/validate.middleware.js";
import { authenticate } from "../middlewares/auth.middleware.js";

const router = Router();
router.use(authenticate);

// Follow a new topic
router.post("/",validateBody(createTopicSchema),createTopic);
router.get("/",getUserTopics);
router.patch("/:topicId",validateParams(topicIdParamsSchema),validateBody(updateTopicSchema),updateTopic);
router.patch("/:topicId/status",validateParams(topicIdParamsSchema),toggleTopicStatus);
router.delete("/:topicId",validateParams(topicIdParamsSchema), deleteTopic);

export default router;
