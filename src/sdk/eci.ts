import ECI from "@alicloud/eci20180808";
import type { Config } from "../config/types";
import { NetworkError, ApiError, CredentialError } from "../errors";
import { validateCredentials as checkCredentials } from "../errors";

/**
 * 容器组信息
 */
export interface ContainerGroup {
  /** 容器组 ID */
  containerGroupId: string;
  /** 容器列表 */
  containers?: {
    /** 容器名称 */
    containerName: string;
    /** 镜像地址 */
    image: string;
    /** 启动命令 */
    commands?: string[];
    /** 参数列表 */
    args?: string[];
  }[];
  /** 地域 ID */
  regionId?: string;
  /** 状态 */
  state?: string;
  /** 创建时间 */
  createdTime?: string;
}

/**
 * 创建结果
 */
export interface CreateResult {
  /** 容器组 ID */
  containerGroupId: string;
  /** 请求 ID */
  requestId: string;
}

/**
 * 验证凭证环境变量
 */
export function validateCredentials(): void {
  checkCredentials();
}

/**
 * 创建 ECI 客户端
 * @param {Config} config - 配置对象
 * @returns {ECI} ECI 客户端实例
 */
function createClient(config: Config): ECI {
  validateCredentials();

  /* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-argument */
  return new ECI({
    accessKeyId: process.env.ALIBABA_CLOUD_ACCESS_KEY_ID!,
    accessKeySecret: process.env.ALIBABA_CLOUD_ACCESS_KEY_SECRET!,
    regionId: config.region,
  } as any);
  /* eslint-enable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-argument */
}

/**
 * 包装错误信息
 * @param {unknown} e - 错误对象
 * @param {string} context - 上下文描述
 * @returns {never} 总是抛出错误
 */
function wrapError(e: unknown, context: string): never {
  /**
   * 包装错误信息
   */
  if (e instanceof CredentialError) throw e;
  if (e instanceof ApiError) throw e;
  if (e instanceof NetworkError) throw e;

  const message = e instanceof Error ? e.message : String(e);

  if (message.includes("timeout") || message.includes("ECONNREFUSED") || message.includes("ENOTFOUND")) {
    throw new NetworkError(`${context} failed: ${message}`, "Check your network connection and proxy settings");
  }

  if (message.includes("InvalidAccessKeyId") || message.includes("SignatureDoesNotMatch") || message.includes("Forbidden")) {
    throw new CredentialError(`${context} failed: ${message}`, "Check your ALIBABA_CLOUD_ACCESS_KEY_ID and ALIBABA_CLOUD_ACCESS_KEY_SECRET");
  }

  if (message.includes("429") || message.includes("Throttling") || message.includes("Quota")) {
    throw new ApiError(`${context} failed: ${message}`, "Rate limit exceeded, please wait and retry");
  }

  if (message.includes("InvalidParameter") || message.includes("Malformed")) {
    throw new ApiError(`${context} failed: ${message}`, "Check your configuration and parameters");
  }

  throw new ApiError(`${context} failed: ${message}`, "Refer to the error message above");
}

/**
 * 创建容器组
 * @param {Config} config - 配置对象
 * @param {string} containerImage - 容器镜像
 * @param {string[]} [_commands] - 启动命令（暂未使用）
 * @returns {Promise<CreateResult>} 创建结果
 */
export async function createContainerGroup(
  config: Config,
  containerImage: string,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _commands?: string[]
): Promise<CreateResult> {
  try {
    const client = createClient(config);

    const now = new Date();
    const autoReleaseTime = new Date(now.getTime() + config.instance.autoReleaseMinutes * 60 * 1000);

    /* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-argument */
    /**
     * 创建容器组请求
     */
    const response = await client.createContainerGroup({
      regionId: config.region,
      containerGroupName: `arm64-devops-${Date.now()}`,
      image: containerImage,
      instanceType: config.instance.type,
      spotStrategy: config.instance.spot ? "SpotAsPriceGo" : undefined,
      autoReleaseTime: autoReleaseTime.toISOString().slice(0, 19).replace("T", " "),
      volumes: config.nas.mountPointId
        ? [
            {
              type: "NAS",
              nasContainerPath: config.container.scriptPath,
              nasDiskId: config.nas.mountPointId,
              nasFileSystemPath: config.nas.path,
            },
          ]
        : undefined,
    } as any);
    /* eslint-enable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-argument */

    return {
      containerGroupId: response.body?.containerGroupId ?? "",
      requestId: response.body?.requestId ?? "",
    };
  } catch (e) {
    wrapError(e, "Create container group");
  }
}

/**
 * 列出容器组
 * @param {Config} config - 配置对象
 * @returns {Promise<ContainerGroup[]>} 容器组列表
 */
export async function listContainerGroups(config: Config): Promise<ContainerGroup[]> {
  try {
    const client = createClient(config);

    /* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-argument */
    const response = await client.describeContainerGroups({
      regionId: config.region,
    } as any);
    /* eslint-enable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-argument */

    const groups = response.body?.containerGroups;
    if (!groups) return [] as ContainerGroup[];
    /**
     * 处理容器组列表
     */
    const groupList = Array.isArray(groups) ? groups : [groups];
    /**
     * 映射容器组
     * @type {ContainerGroup[]}
     */
    const mapped: ContainerGroup[] = groupList.flatMap(g => (g as { /**
                                                                     *
                                                                     */
    containerGroup?: ContainerGroup[] }).containerGroup ?? []);
    return mapped;
  } catch (e) {
    wrapError(e, "List container groups");
  }
}

/**
 * 删除容器组
 * @param {Config} config - 配置对象
 * @param {string} containerGroupId - 容器组 ID
 * @returns {Promise<void>}
 */
export async function deleteContainerGroup(config: Config, containerGroupId: string): Promise<void> {
  try {
    const client = createClient(config);

    /* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-argument */
    await client.deleteContainerGroup({
      regionId: config.region,
      containerGroupId,
    } as any);
    /* eslint-enable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-argument */
  } catch (e) {
    wrapError(e, "Delete container group");
  }
}

/**
 * 获取容器日志
 * @param {Config} config - 配置对象
 * @param {string} containerGroupId - 容器组 ID
 * @param {string} [containerName] - 容器名称，默认为 "default"
 * @returns {Promise<string>} 日志内容
 */
export async function getContainerLogs(
  config: Config,
  containerGroupId: string,
  containerName = "default"
): Promise<string> {
  try {
    const client = createClient(config);

    /* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-argument */
    const response = await client.describeContainerLog({
      regionId: config.region,
      containerGroupId,
      containerName,
    } as any);
    /* eslint-enable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-argument */

    return response.body?.content ?? "";
  } catch (e) {
    wrapError(e, "Get container logs");
  }
}