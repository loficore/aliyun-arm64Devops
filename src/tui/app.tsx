/* eslint-disable jsdoc/require-jsdoc */
import React, { useState } from "react";
import { Box, Text, Spacer, useInput } from "ink";
import { Dashboard } from "./dashboard";

// Props 接口
interface Props {
  config: {
    region: string;
    instanceType: string;
    spot: boolean;
    nasPath: string;
    imageCache: string;
  };
  onSelect: (action: "create" | "list" | "delete" | "logs" | "quit") => void;
}

// TUI 应用组件 - 提供交互式命令行界面
export const App = ({ config, onSelect }: Props) => {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const items = ["CREATE", "LIST", "DELETE", "LOGS", "QUIT"];

  useInput((input, key) => {
    if (key.upArrow) {
      setSelectedIndex((prev) => (prev === 0 ? items.length - 1 : prev - 1));
    } else if (key.downArrow) {
      setSelectedIndex((prev) => (prev === items.length - 1 ? 0 : prev + 1));
    } else if (key.return) {
      const item = items[selectedIndex];
      if (!item) return;
      const action = item.toLowerCase() as "create" | "list" | "delete" | "logs" | "quit";
      if (action === "quit") {
        process.exit(0);
      }
      onSelect(action);
    }
  });

  return (
    <Box flexDirection="column">
      <Dashboard config={config} />
      <Spacer />
      <Box flexDirection="column" padding={1}>
        {items.map((item, index) => (
          <Box key={item}>
            <Text color={selectedIndex === index ? "cyan" : "white"}>
              {selectedIndex === index ? "❯ " : "  "}{item}
            </Text>
          </Box>
        ))}
      </Box>
      <Spacer />
      <Text dimColor>Use ↑↓ to navigate, Enter to select</Text>
    </Box>
  );
};