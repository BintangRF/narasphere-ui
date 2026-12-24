import { Button } from "narasphere-ui";

// The size of a button is set inside it. To change one, put classes in className.
export default function ButtonCustomSize() {
  return (
    <>
      <Button className="h-8 px-3 text-xs">Smaller</Button>
      <Button>Default</Button>
      <Button className="h-12 px-8 text-base">Larger</Button>
    </>
  );
}
