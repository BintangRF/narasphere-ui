import { Button, Dialog } from "narasphere-ui";

const paragraphs = Array.from({ length: 14 }, (_, i) => (
  <p key={i} className="m-0 mb-3">
    Paragraph {i + 1}. When the content is taller than the screen, the whole
    dialog scrolls and the page behind it stays where it is.
  </p>
));

export default function DialogScroll() {
  return (
    <Dialog
      trigger={<Button>Open a long dialog</Button>}
      title="Release notes"
      footer={<Button>Got it</Button>}
    >
      {paragraphs}
    </Dialog>
  );
}
