import { Button } from "narasphere-ui";

// Use className for layout (width, margin, alignment) and for the corners.
// For colors, use the color prop or the theme CSS variables instead.
export default function ButtonCustom() {
  return (
    <>
      <Button className="w-full sm:w-auto">Full width on mobile</Button>
      <Button variant="outline" className="min-w-40">
        Min width
      </Button>
      <Button className="rounded-full">Pill</Button>
    </>
  );
}
