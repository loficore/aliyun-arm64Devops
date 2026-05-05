#!/usr/bin/env bun
import cac from "cac";
import { loadConfig } from "./config/loader";
import { validateCredentials } from "./sdk/eci";
import { handleError } from "./errors";
import { init } from "./commands/init";
import { create } from "./commands/create";
import { list } from "./commands/list";
import { remove } from "./commands/delete";
import { logs } from "./commands/logs";
import { render } from "ink";
import React from "react";
import { App } from "./tui/app";

const cli = cac("arm64-devops");

cli
  .command("init [path]", "Initialize configuration")
  .example("arm64-devops init")
  .example("arm64-devops init /path/to/config.yaml")
  .action(async (path?: string) => {
    await init(path);
  });

cli
  .command("create", "Create a new container group")
  .example("arm64-devops create")
  .action(async () => {
    await create();
  });

cli
  .command("list", "List all container groups")
  .example("arm64-devops list")
  .action(async () => {
    await list();
  });

cli
  .command("delete [id]", "Delete a container group")
  .example("arm64-devops delete cg-xxx")
  .action(async (id?: string) => {
    await remove(id);
  });

cli
  .command("logs [id]", "Get logs from a container group")
  .example("arm64-devops logs cg-xxx")
  .action(async (id?: string) => {
    await logs(id);
  });

cli
  .command("tui", "Launch TUI dashboard")
  .example("arm64-devops tui")
  .action(() => {
    // 启动 TUI 界面
    try {
      validateCredentials();
      const config = loadConfig();
      render(React.createElement(App, {
        config: {
          region: config.region,
          instanceType: config.instance.type,
          spot: config.instance.spot,
          nasPath: `${config.nas.mountPointId} → ${config.nas.path}`,
          imageCache: config.imageCache.id,
        },
        /**
         * 用户选择操作时的回调
         * @param {string} action - 操作类型
         */
        onSelect: (action) => {
          console.log("Selected:", action);
        },
      }));
    } catch (e) {
      handleError(e);
    }
  });

cli.help();
cli.version("1.0.0");

cli.parse();