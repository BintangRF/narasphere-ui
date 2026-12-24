import { Splitter } from "narasphere-ui";

export default function SplitterBasic() {
  return (
    <Splitter
      className="h-48 rounded-lg border"
      defaultPosition={35}
      min={20}
      max={80}
    >
      <ul className="m-0 list-none p-3">
        <li>Invoice 1001</li>
        <li>Invoice 1002</li>
        <li>Invoice 1003</li>
      </ul>
      <div className="p-3">Details of the invoice you pick go here.</div>
    </Splitter>
  );
}
