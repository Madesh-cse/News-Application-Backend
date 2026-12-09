import mongoose, { isValidObjectId } from "mongoose";
import UserTopicModel from "../models/userTopic.model.js";
import ApiError from "../utils/ApiError.js";

class UserTopicService{
    async createTopic(userId: string, data:  { topic: string, keywords?: string[]}){
        if(!mongoose.isValidObjectId(userId)){
            throw new ApiError(400, "Invalid user ID");
        }
        const topic = data.topic.trim();
        const existingTopic = await UserTopicModel.findOne({
            userId,
            topic: {
                $regex: `^${topic.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, $options: "i"
            }
        })
        if(existingTopic){
            throw new ApiError(409, "You are already following this topic");
        }
        return UserTopicModel.create({
            userId, topic, keywords: data.keywords ?? []
        })
    }

    // Get the topic
    async getUserTopic(userId: string){
        return UserTopicModel.find({userId}).sort({createdAt: -1}).lean()
    }

    // update a topic and keywords
    async updatedTopic(userId: string, topicId: string, data:{ topic: string, keywords?: string[] }){
        if(!mongoose.isValidObjectId(userId)){
            throw new ApiError(400, "Invalid user ID");
        }
        const updateData: Record<string, unknown> = {};
        if(data.topic !== undefined){
            updateData.topic = data.topic.trim();
        }
        if(data.keywords !== undefined){
            updateData.keywords = data.keywords;
        }
        const updatedTopic = await UserTopicModel.findOneAndUpdate({
            _id: topicId, userId
        },{
            $set: updateData
        },{
            new: true, runValidators: true 
        });

        if(!updatedTopic){
            throw new ApiError(404, "Topic not found");
        }

        return updatedTopic;
    }

    // Pause or Resume a Topic
    async toogleTopicStatus(userId: string, topicId: string){
        if(!mongoose.isValidObjectId(topicId)){
            throw new ApiError(400, "Invalid user ID");
        }
        const topic = await UserTopicModel.findOne({
            _id: topicId,
            userId
        })
        if(!topic){
            throw new ApiError(404, "Topic not found");
        }
        // topic status
        topic.isActive = !topic.isActive;
        await topic.save();
        return topic;
    }

    // unfollow a topic
    async deleteTopic(userId: string, topicId: string) {
        if (!mongoose.isValidObjectId(topicId)) {
           throw new ApiError(400, "Invalid topic ID");
        }

        const deletedTopic = await UserTopicModel.findOneAndDelete({
           _id: topicId,
            userId,
        });

        if (!deletedTopic) {
            throw new ApiError(404, "Topic not found");
        }

        return deletedTopic;
    }
}

const userTopicService = new UserTopicService();
export default userTopicService;