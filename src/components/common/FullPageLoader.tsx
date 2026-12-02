import { Flex, Spin } from "antd";

const FullPageLoader = () => (
  <Flex justify="center" align="center" style={{ minHeight: 320 }}>
    <Spin size="large" />
  </Flex>
);

export default FullPageLoader;
