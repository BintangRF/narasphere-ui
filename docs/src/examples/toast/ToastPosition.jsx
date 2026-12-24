import { Button, toast } from "narasphere-ui";

const positions = [
  "top-left",
  "top-center",
  "top-right",
  "bottom-left",
  "bottom-center",
  "bottom-right",
];

// Each toast picks its own corner. Toasts in different corners show together.
export default function ToastPosition() {
  return (
    <div className="grid w-full max-w-md grid-cols-2 gap-2 sm:grid-cols-3">
      {positions.map((position) => (
        <Button
          key={position}
          variant="outline"
          onClick={() => toast(`Toast at ${position}`, { position })}
        >
          {position}
        </Button>
      ))}
    </div>
  );
}
