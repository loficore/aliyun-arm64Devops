import { readFileSync, existsSync, writeFileSync } from "fs";
import { parse, stringify } from "yaml";
import { DEFAULT_CONFIG } from "./types";
import type { Config } from "./types";
import { resolve } from "path";

const CONFIG_FILE = ".arm64-devops.yaml";

/**
 * 向上查找配置文件
 * @returns {string | null} 配置文件路径，未找到则返回 null
 */
export function findConfig(): string | null {
  let dir = process.cwd();
  while (dir !== "/") {
    const path = resolve(dir, CONFIG_FILE);
    if (existsSync(path)) return path;
    dir = resolve(dir, "..");
  }
  return null;
}

/**
 * 加载配置文件
 * @returns {Config} 配置对象
 * @throws {Error} 如果配置文件不存在
 */
export function loadConfig(): Config {
  const path = findConfig();
  if (!path) {
    throw new Error(`No ${CONFIG_FILE} found. Run 'arm64-devops init' to create one.`);
  }
  return parse(readFileSync(path, "utf-8")) as Config;
}

/**
 * 检查配置文件是否存在
 * @returns {boolean} 是否存在
 */
export function configExists(): boolean {
  return findConfig() !== null;
}

/**
 * 创建模板配置
 * @returns {Config} 默认配置对象
 */
export function createTemplateConfig(): Config {
  return { ...DEFAULT_CONFIG };
}

/**
 * 保存配置到文件
 * @param {Config} config - 配置对象
 * @param {string} [path] - 可选路径
 * @returns {void}
 */
export function saveConfig(config: Config, path?: string): void {
  const target = path ?? resolve(process.cwd(), CONFIG_FILE);
  writeFileSync(target, stringify(config), "utf-8");
}