import axios from "axios";
import { toast } from "react-toastify";

// Create a centralized instance
const api = axios.create({
  // All requests will be prefixed with /gateway, which Vite proxies to your Node Hub
  baseURL: import.meta.env.VITE_GATEWAY_URL || "/gateway", 
  // This is CRITICAL to send and receive the 7-day HttpOnly JWT cookie [cite: 2928, 2931]
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },

});

/**
 * Global Response Interceptor
 * This handles "Segregation of Errors" at a system level.
 */

export default api;