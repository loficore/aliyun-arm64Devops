import { loadConfig } from "../config/loader";
import { listContainerGroups, deleteContainerGroup, validateCredentials } from "../sdk/eci";
import { handleError } from "../errors";
import inquirer from "inquirer";

/**
 * 删除容器组
 * @param {string} [containerGroupId] - 可选的容器组ID，不提供则交互式选择
 * @returns {void}
 */
export async function remove(containerGroupId?: string): Promise<void> {
  try {
    validateCredentials();
    const config = loadConfig();

  let targetId: string;
  if (!containerGroupId) {
    const groups = await listContainerGroups(config);

    if (groups.length === 0) {
      console.log("No container groups to delete.");
      return;
    }

    const { selected } = await inquirer.prompt([
      {
        type: "list",
        name: "selected",
        message: "Select a container group to delete:",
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

  const { confirmed } = await inquirer.prompt([
    {
      type: "confirm",
      name: "confirmed",
      message: `Delete container group ${targetId}?`,
      default: false,
    },
  ]);

  if (!confirmed) {
    console.log("Cancelled.");
    return;
  }

  await deleteContainerGroup(config, targetId);
  console.log(`Container group ${targetId} deleted.`);
  } catch (e) {
    handleError(e);
  }
}