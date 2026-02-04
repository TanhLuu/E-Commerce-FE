// src/shared/api/axiosClient.ts
import axios from "axios";

const axiosClient = axios.create({
  baseURL: "https://localhost:7019/api",
  headers: {
    "Content-Type": "application/json",
  },
});

export default axiosClient;
