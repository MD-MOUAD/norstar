import { apiClient } from "./apiClient";

async function parseResponse(response, fallbackMessage) {
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || fallbackMessage);
  }

  return data.data || data;
}

export async function getProfile() {
  const result = await parseResponse(
    await apiClient("/users/me"),
    "We could not load your profile.",
  );
  return result.user || result;
}

export async function getSessions() {
  const result = await parseResponse(
    await apiClient("/auth/sessions"),
    "We could not load your active sessions.",
  );
  return result.sessions || [];
}

export async function terminateSession(sessionId) {
  await parseResponse(
    await apiClient(`/auth/sessions/${encodeURIComponent(sessionId)}`, {
      method: "DELETE",
    }),
    "We could not terminate that session.",
  );
}

export async function terminateOtherSessions() {
  // not implemented yet
  console.log("Not implemented yet");
}
