
import axios from "axios";
import ApiError from "../utils/ApiError.js";

const baseURL =
  process.env.AI_SERVICE_BASE_URL || "http://127.0.0.1:8001";

const aiServiceClient = axios.create({
  baseURL,
  timeout: 130000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

// Centralized FastAPI error handling
aiServiceClient.interceptors.response.use(
  (response) => response,

  (error: unknown) => {
    if (!axios.isAxiosError(error)) {
      return Promise.reject(error);
    }
    // Request timeout
    if (
      error.code === "ECONNABORTED" ||
      error.code === "ETIMEDOUT"
    ) {
      return Promise.reject(
        new ApiError(
          504,
          "AI service request timed out. Please try again."
        )
      );
    }
    if (!error.response) {
      return Promise.reject(
        new ApiError(
          503,
          "AI service is currently unavailable. Please try again later."
        )
      );
    }

    const status = error.response.status;
    if (status === 400 || status === 422) {
      return Promise.reject(
        new ApiError(
          422,
          "AI service rejected the request."
        )
      );
    }
    if (status === 429) {
      return Promise.reject(
        new ApiError(
          503,
          "AI service is temporarily busy. Please try again later."
        )
      );
    }
    //All other upstream failures
    return Promise.reject(
      new ApiError(
        502,
        "Unable to process the AI request. Please try again later."
      )
    );
  }
);

export default aiServiceClient;


// AI Controller
//      |
//      v
// AI Service
//      |
//      v
// Axios request
//      |
//      v
// FastAPI returns 504
//      |
//      v
// Axios interceptor
//      |
//      v
// ApiError(504, message)
//      |
//      v
// Global errorMiddleware
//      |
//      v
// Frontend receives JSON response
