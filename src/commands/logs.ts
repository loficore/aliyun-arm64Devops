import { loadConfig } from "../config/loader";
import { listContainerGroups, getContainerLogs, validateCredentials } from "../sdk/eci";
import { handleError } from "../errors";
import inquirer from "inquirer";

/**
 * 获取容器组日志
 * @param {string} [containerGroupId] - 可选的容器组ID，不提供则交互式选择
 * @returns {void}
 */
export async function logs(containerGroupId?: string): Promise<void> {
  try {
    validateCredentials();
    const config = loadConfig();

    let targetId: string;
    if (!containerGroupId) {
      const groups = await listContainerGroups(config);

      if (groups.length === 0) {
        console.log("No container groups found.");
        return;
      }

      const { selected } = await inquirer.prompt([
        {
          type: "list",
          name: "selected",
          message: "Select a container group:",
          choices: groups.map((g) => ({
            name: `${g.containerGroupId} (${g.state})`,
            value: g.containerGroupId,
          })),
        },
      ]);

      targetId = selected;
    } else {
      targetId = containerGroupId;
    }

    console.log(`Fetching logs for ${targetId}...`);

    const content = await getContainerLogs(config, targetId);

    console.log("\n" + content);
  } catch (e) {
    handleError(e);
  }
}