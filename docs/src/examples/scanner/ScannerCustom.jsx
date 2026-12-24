import { Input, Scanner } from "narasphere-ui";

// For browsers with no BarcodeDetector: read with your own library (ZXing,
// for example) and keep a field to type the code.
async function detect(source) {
  // return [{ rawValue: "…", format: "qr_code" }] from `source`
  void source;
  return [];
}

export default function ScannerCustom() {
  return (
    <Scanner
      detector={detect}
      fallback={<Input label="Type the code" />}
      onScan={(read) => console.log(read.value)}
    />
  );
}
