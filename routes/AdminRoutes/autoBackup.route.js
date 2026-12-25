import express from "express";
import {
  verifyToken,
  isAdminPowerOrManager,
} from "../../Middleware/auth.middleware.js";

import { branchMiddleware } from "../../Middleware/branch.middleware.js";
import {
  getAutoBackupSettings,
  saveAutoBackupSettings,
} from "../../Controller/autoBackup.controller.js";

const router = express.Router();
router.use(
  verifyToken,
  branchMiddleware,
  isAdminPowerOrManager
);

// Get current settings
router.get("/", getAutoBackupSettings);

// Save settings
router.put("/", saveAutoBackupSettings);

export default router;