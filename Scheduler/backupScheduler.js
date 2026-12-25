
import cron from "node-cron";
import AutoBackup from "../Model/autoBackup.model.js";
import Branch from "../Model/branch.model.js";
import { createScheduledBackup } from "../Controller/backup.controller.js";

console.log("✅ Backup Scheduler Started");

let isBackupRunning = false;

cron.schedule("* * * * *", async () => {
  if (isBackupRunning) {
    console.log("Previous backup process is still running.");
    return;
  }

  isBackupRunning = true;

  try {
    console.log("⏰ Checking scheduler...");

    const allSettings = await AutoBackup.find({
      enabled: true,
    }).lean();

    if (!allSettings.length) {
      console.log("Automatic backup disabled or settings not found");
      return;
    }

    const now = new Date();

    const currentTime = `${String(now.getHours()).padStart(2, "0")}:${String(
      now.getMinutes()
    ).padStart(2, "0")}`;

    const currentDay = now.getDay(); // Thursday = 4
    const currentDate = now.getDate();

    for (const settings of allSettings) {
      const branchRecord = await Branch.findOne({
        branch: settings.branch,
      }).lean();

      if (!branchRecord) {
        console.log(`Branch not found: ${settings.branch}`);
        continue;
      }

      let shouldRun = false;

      if (settings.frequency === "daily") {
        shouldRun = true;
      } else if (
        settings.frequency === "weekly" &&
        currentDay === 4
      ) {
        shouldRun = true;
      } else if (
        settings.frequency === "monthly" &&
        currentDate === 1
      ) {
        shouldRun = true;
      }

      if (!shouldRun || currentTime !== settings.time) {
        continue;
      }

      console.log(`📦 Backing up branch: ${settings.branch}`);

      await createScheduledBackup("System", settings.branch);

      console.log(`✅ Backup completed: ${settings.branch}`);
    }

    console.log("✅ Scheduler check completed");
  } catch (err) {
    console.error("Scheduled backup error:", err);
  } finally {
    isBackupRunning = false;
  }
});
