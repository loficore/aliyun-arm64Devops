/**
 * 应用错误基类，所有自定义错误的父类
 */
export class AppError extends Error {
  /** 错误代码 */
  code: string;
  /** 错误提示信息 */
  hint?: string;

  /**
   * 构造函数
   * @param {string} code - 错误代码
   * @param {string} message - 错误消息
   * @param {string} [hint] - 提示信息
   */
  constructor(code: string, message: string, hint?: string) {
    super(message);
    this.code = code;
    this.hint = hint;
    this.name = this.constructor.name;
  }
}

/**
 * 配置错误，配置文件缺失或格式错误时抛出
 */
export class ConfigError extends AppError {
  /**
   * 构造函数
   * @param {string} message - 错误消息
   * @param {string} [hint] - 提示信息
   */
  constructor(message: string, hint?: string) {
    super("CONFIG_ERROR", message, hint);
  }
}

/**
 * 凭证错误，AK/SK 未设置或无效时抛出
 */
export class CredentialError extends AppError {
  /**
   * 构造函数
   * @param {string} message - 错误消息
   * @param {string} [hint] - 提示信息
   */
  constructor(message: string, hint?: string) {
    super("CREDENTIAL_ERROR", message, hint);
  }
}

/**
 * 网络错误，超时或无法连接时抛出
 */
export class NetworkError extends AppError {
  /**
   * 构造函数
   * @param {string} message - 错误消息
   * @param {string} [hint] - 提示信息
   */
  constructor(message: string, hint?: string) {
    super("NETWORK_ERROR", message, hint);
  }
}

/**
 * API 错误，API 调用失败时抛出（频率限制、配额超限等）
 */
export class ApiError extends AppError {
  /**
   * 构造函数
   * @param {string} message - 错误消息
   * @param {string} [hint] - 提示信息
   */
  constructor(message: string, hint?: string) {
    super("API_ERROR", message, hint);
  }
}

/**
 * 验证凭证环境变量
 * @throws {CredentialError} 如果凭证未设置
 */
export function validateCredentials(): void {
  const accessKeyId = process.env.ALIBABA_CLOUD_ACCESS_KEY_ID;
  const accessKeySecret = process.env.ALIBABA_CLOUD_ACCESS_KEY_SECRET;

  if (!accessKeyId) {
    throw new CredentialError(
      "ALIBABA_CLOUD_ACCESS_KEY_ID environment variable is not set",
      "Please set it with: export ALIBABA_CLOUD_ACCESS_KEY_ID=your_key_id"
    );
  }

  if (!accessKeySecret) {
    throw new CredentialError(
      "ALIBABA_CLOUD_ACCESS_KEY_SECRET environment variable is not set",
      "Please set it with: export ALIBABA_CLOUD_ACCESS_KEY_SECRET=your_key_secret"
    );
  }
}

/**
 * 格式化错误消息
 * @param {unknown} error - 错误对象
 * @returns {string} 格式化的错误字符串
 */
export function formatError(error: unknown): string {
  if (error instanceof AppError) {
    const lines = [
      `Error [${error.code}]: ${error.message}`,
    ];
    if (error.hint) {
      lines.push(`Hint: ${error.hint}`);
    }
    return lines.join("\n");
  }

  if (error instanceof Error) {
    /**
     * 获取错误原因
     * @type {unknown}
     */
    const cause = (error as { /**
                               *
                               */
    cause?: unknown }).cause;
    if (cause) {
      return `Error: ${error.message}\nCause: ${formatError(cause)}`;
    }
    return `Error: ${error.message}`;
  }

  return String(error);
}

/**
 * 处理错误并退出
 * @param {unknown} error - 错误对象
 * @returns {never} 此函数不会返回
 */
export function handleError(error: unknown): never {
  console.error(formatError(error));
  process.exit(1);
}