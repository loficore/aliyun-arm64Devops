import { loadConfig } from "../config/loader";
import { createContainerGroup } from "../sdk/eci";
import { validateCredentials } from "../sdk/eci";
import { handleError } from "../errors";
import inquirer from "inquirer";

/**
 * 创建容器组
 */
export async function create(): Promise<void> {
  try {
    validateCredentials();
    const config = loadConfig();

    const { containerImage, commands } = await inquirer.prompt([
      {
        type: "input",
        name: "containerImage",
        message: "Container image:",
      },
      {
        type: "input",
        name: "commands",
        message: "Startup commands (comma-separated, optional):",
      },
    ]);

    const cmdArray = commands
      ? String(commands).split(",").map((s: string) => s.trim()).filter(s => s.length > 0)
      : undefined;

    console.log("Creating container group...");

    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    const result = await createContainerGroup(config, containerImage, cmdArray);

    console.log(`Container group created: ${result.containerGroupId}`);
  } catch (e) {
    handleError(e);
  }
}