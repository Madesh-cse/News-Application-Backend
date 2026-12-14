
import "dotenv/config";
import "./dns.js";

import app from "./app.js";
import { connectDb } from "./config/database.js";
import newsSchedulerService from "./services/newsScheduler.service.js";

const port = process.env.PORT || 5000;

const startServer = async (): Promise<void> => {
  try {
    // Connect to MongoDB first
    await connectDb();

    // Start Express server
    app.listen(Number(port), "0.0.0.0", () => {
      console.log(`Server running on port ${port}`);

      console.log(
        "JWT secret loaded:",
        Boolean(process.env.JWT_ACCESS_SECRET)
      );

      // Start automatic news synchronization
      newsSchedulerService.startScheduler();
      void(async ()=>{
        try{
          console.log("[News Scheduler] Running initial news synchronization");
          await newsSchedulerService.syncAllCategory();
          await newsSchedulerService.syncTamilNaduNews();
          console.log("[News Scheduler] Initial synchronization finished");
        }
        catch(error){
          console.error("[News Scheduler] Initial synchronization failed:",error);
        }
      })()
    });
  } catch (error: unknown) {
    console.error("Server startup failed:", error);
    process.exit(1);
  }
};

startServer();
