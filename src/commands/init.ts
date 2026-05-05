import { stringify } from "yaml";
import { writeFileSync } from "fs";
import { resolve } from "path";
import { DEFAULT_CONFIG } from "../config/types";
import type { Config } from "../config/types";
import inquirer from "inquirer";

const CONFIG_FILE = ".arm64-devops.yaml";

/**
 * 初始化配置文件
 * @param {string} [configPath] - 可选的配置文件路径，默认为当前目录的 .arm64-devops.yaml
 * @returns {void}
 */
export async function init(configPath?: string): Promise<void> {
  const targetPath = configPath ?? resolve(process.cwd(), CONFIG_FILE);

  const { mode } = await inquirer.prompt([
    {
      type: "list",
      name: "mode",
      message: "How would you like to initialize the configuration?",
      choices: [
        { name: "Interactive: Answer questions to generate config", value: "interactive" },
        { name: "Template: Generate a template file for manual editing", value: "template" },
      ],
    },
  ]);

  if (mode === "template") {
    writeFileSync(targetPath, stringify(DEFAULT_CONFIG), "utf-8");
    console.log(`Template config created at: ${targetPath}`);
    console.log("Please edit the file and fill in your values.");
    return;
  }

  const { region, instanceType, spot, autoReleaseMinutes, nasMountPointId, nasPath, imageCacheId, scriptPath } =
    await inquirer.prompt([
      {
        type: "input",
        name: "region",
        message: "Region (e.g., cn-hangzhou):",
        default: DEFAULT_CONFIG.region,
      },
      {
        type: "input",
        name: "instanceType",
        message: "Instance type (e.g., ecs.g8y.medium):",
        default: DEFAULT_CONFIG.instance.type,
      },
      {
        type: "confirm",
        name: "spot",
        message: "Use Spot instance?",
        default: DEFAULT_CONFIG.instance.spot,
      },
      {
        type: "number",
        name: "autoReleaseMinutes",
        message: "Auto release after (minutes):",
        default: DEFAULT_CONFIG.instance.autoReleaseMinutes,
      },
      {
        type: "input",
        name: "nasMountPointId",
        message: "NAS Mount Point ID:",
      },
      {
        type: "input",
        name: "nasPath",
        message: "NAS Path:",
        default: DEFAULT_CONFIG.nas.path,
      },
      {
        type: "input",
        name: "imageCacheId",
        message: "Image Cache ID:",
      },
      {
        type: "input",
        name: "scriptPath",
        message: "Container script path:",
        default: DEFAULT_CONFIG.container.scriptPath,
      },
    ]);

  const config: Config = {
    region,
    instance: {
      type: instanceType,
      spot,
      autoReleaseMinutes,
    },
    nas: {
      mountPointId: nasMountPointId,
      path: nasPath,
    },
    imageCache: {
      id: imageCacheId,
    },
    container: {
      scriptPath,
    },
  };

  writeFileSync(targetPath, stringify(config), "utf-8");
  console.log(`Config saved to: ${targetPath}`);
}