import { Badge } from "narasphere-ui";

export default function BadgeDot() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Badge variant="success" dot>
        Online
      </Badge>
      <Badge variant="danger" dot>
        Offline
      </Badge>
      <Badge variant="primary" appearance="solid">
        12
      </Badge>
    </div>
  );
}
