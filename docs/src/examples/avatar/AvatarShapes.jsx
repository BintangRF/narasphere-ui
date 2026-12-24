import { Avatar } from "narasphere-ui";

export default function AvatarShapes() {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <Avatar name="Ada Lovelace" />
      <Avatar name="Narasphere UI" shape="square" />
      <Avatar name="Ada Lovelace" className="size-16 text-xl" />
    </div>
  );
}
