import { loadConfig } from "../config/loader";
import { listContainerGroups, validateCredentials } from "../sdk/eci";
import { handleError } from "../errors";

/**
 * 列出所有容器组
 */
export async function list(): Promise<void> {
  try {
    validateCredentials();
    const config = loadConfig();

  console.log("Fetching container groups...");

  const groups = await listContainerGroups(config);

  if (groups.length === 0) {
    console.log("No container groups found.");
    return;
  }

  console.log("\nContainer Groups:");
  console.log("─".repeat(80));
  for (const group of groups) {
    console.log(`  ID: ${group.containerGroupId}`);
    console.log(`  Region: ${group.regionId}`);
    console.log(`  State: ${group.state}`);
    console.log(`  Created: ${group.createdTime}`);
    console.log("─".repeat(80));
  }
  } catch (e) {
    handleError(e);
  }
}