import { SignaturePad } from "narasphere-ui";

export default function SignaturePadTyped() {
  return (
    <form
      className="flex w-full max-w-md flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        console.log(String(data.get("signature")).slice(0, 40));
      }}
    >
      <SignaturePad name="signature" typed />
    </form>
  );
}
