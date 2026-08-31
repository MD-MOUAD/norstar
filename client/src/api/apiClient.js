import { API_URL } from "./config";
import { getAccessToken, setAccessToken } from "../auth/tokenManager";
import { refreshAccessToken } from "./authApi";

export async function apiClient(path, options = {}) {
  const token = getAccessToken();

  const headers = {
    ...options.headers,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  });

  // Access token may have expired
  if (response.status === 401) {
    const newAccessToken = await refreshAccessToken();
    setAccessToken(newAccessToken);

    // Retry the original request
    const retryHeaders = {
      ...options.headers,
      Authorization: `Bearer ${newAccessToken}`,
    };

    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: retryHeaders,
    });
  }

  return response;
}
