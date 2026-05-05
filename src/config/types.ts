/**
 * 主配置接口
 */
export interface Config {
  /** 阿里云地域 ID */
  region: string;
  /** ECS 实例配置 */
  instance: InstanceConfig;
  /** NAS 存储配置 */
  nas: NasConfig;
  /** 镜像缓存配置 */
  imageCache: ImageCacheConfig;
  /** 容器配置 */
  container: ContainerConfig;
}

/**
 * ECS 实例配置
 */
export interface InstanceConfig {
  /** 实例规格 */
  type: string;
  /** 是否使用抢占式实例 */
  spot: boolean;
  /** 自动释放时间（分钟） */
  autoReleaseMinutes: number;
}

/**
 * NAS 存储配置
 */
export interface NasConfig {
  /** NAS 挂载点 ID */
  mountPointId: string;
  /** NAS 路径 */
  path: string;
}

/**
 * 镜像缓存配置
 */
export interface ImageCacheConfig {
  /** 镜像缓存 ID */
  id: string;
}

/**
 * 容器配置
 */
export interface ContainerConfig {
  /** 容器脚本路径 */
  scriptPath: string;
}

/**
 * 默认配置
 */
export const DEFAULT_CONFIG: Config = {
  region: "cn-hangzhou",
  instance: {
    type: "ecs.g8y.medium",
    spot: true,
    autoReleaseMinutes: 120,
  },
  nas: {
    mountPointId: "",
    path: "/arm64-devops",
  },
  imageCache: {
    id: "",
  },
  container: {
    scriptPath: "/arm64-devops/scripts",
  },
};