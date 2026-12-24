import Preview from "../../components/Preview";
import { getExample } from "../../examples";

export function Example({ path }) {
  const { Component, code } = getExample(path);
  return (
    <Preview code={code}>
      <Component />
    </Preview>
  );
}
