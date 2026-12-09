import type { Request, Response, NextFunction } from "express";
import userTopicService from "../services/userTopic.service.js";
import ApiError from "../utils/ApiError.js";

export const createTopic =  async( req: Request, res: Response, next: NextFunction)=>{
    try{
        const userId = req.user?.sub;
        if (!userId) {
            return res.status(401).json({ message: "Unauthorized" });
        }
        const topic = await userTopicService.createTopic(userId, req.body);
        return res.status(201).json({
            success: true,
            message: "Topic followed successfully",
            data: topic,
        })
    }
    catch(err:any){
        next(err)
    }
}

export const getUserTopics = async(req: Request, res: Response, next: NextFunction)=>{
    try{
        const userId = req.user?.sub;
        if(!userId){
            throw new ApiError(404, "UserId not found")
        }
        const topics = await userTopicService.getUserTopic(userId);
        return res.status(201).json({
            success: true,
            count: topics.length,
           data: topics,
        })
    }
    catch(err:any){
        next(err)
    }
}

export const updateTopic = async (req: Request,res: Response,next: NextFunction) => {
  try {
    const userId = req.user?.sub;
    if(!userId){
        throw new ApiError(404, "UserId not found")
    }
    const topicId = typeof req.params.topicId === "string" ? req.params.topicId : req.params.topicId[0];
    const topic = await userTopicService.updatedTopic(userId,topicId,req.body);
    return res.status(200).json({
      success: true,
      message: "Topic updated successfully",
      data: topic,
    });
  } 
  catch (error) {
    next(error);
  }
};

// Pause or resume the topic
export const toggleTopicStatus = async (req: Request,res: Response,next: NextFunction) => {
    try{
        const userId = req.user?.sub;
        if(!userId){
            throw new ApiError(404, "UserId not found")
        }
        const topicId =typeof req.params.topicId === "string"? req.params.topicId: req.params.topicId[0];
        const topic = await userTopicService.toogleTopicStatus(userId,topicId);
        return res.status(200).json({
          success: true,
          message: `Topic monitoring ${topic.isActive ? "resumed" : "paused"} successfully`,
          data: topic,
        });
    }
    catch(err:any){
        next(err)
    }
}

export const deleteTopic = async ( req: Request,res: Response,next: NextFunction) => {
    try{
        const userId = req.user?.sub;
        if(!userId){
            throw new ApiError(404, "UserId not found")
        }
        const topicId = typeof req.params.topicId === "string"? req.params.topicId: req.params.topicId[0];
        await userTopicService.deleteTopic(userId, topicId);
        return res.status(200).json({
            success: true,
            message: "Topic unfollowed successfully",
        });
    }
    catch(err:any){
        next(err)
    }
}