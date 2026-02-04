const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

if (!API_BASE_URL) {
  throw new Error(" VITE_API_BASE_URL is not defined");
}

export const API_CONFIG = {
  BASE_URL: API_BASE_URL,
  API_URL: `${API_BASE_URL}/api`,
  CHAT_HUB: `${API_BASE_URL}/hubs/chat`,
};
