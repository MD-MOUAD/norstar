import authController from "./authController.js";

export const getAll = authController.getSessions;
export const revoke = authController.revokeSession;
export const revokeAll = authController.logoutAll;
