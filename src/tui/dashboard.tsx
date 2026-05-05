/* eslint-disable jsdoc/require-jsdoc */
import React from "react";
import { Box, Text, Spacer } from "ink";

// Props 接口
interface Props {
  config: {
    region: string;
    instanceType: string;
    spot: boolean;
    nasPath: string;
    imageCache: string;
  };
}

// Dashboard 组件 - 显示配置信息概览
export const Dashboard = ({ config }: Props) => {
  return (
    <Box flexDirection="column" padding={1}>
      <Box borderStyle="round" borderColor="cyan" flexDirection="column" padding={1}>
        <Text bold color="cyan">arm64-devops Dashboard</Text>
        <Spacer />
        <Text>  Region: {config.region}</Text>
        <Text>  Instance: {config.instanceType} {config.spot ? "(Spot)" : ""}</Text>
        <Text>  NAS: {config.nasPath}</Text>
        <Text>  ImageCache: {config.imageCache || "Not set"}</Text>
      </Box>
    </Box>
  );
};