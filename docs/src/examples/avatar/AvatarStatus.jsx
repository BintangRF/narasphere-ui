import { Avatar } from "narasphere-ui";

export default function AvatarStatus() {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <Avatar name="Ada Lovelace" status="online" />
      <Avatar name="Grace Hopper" status="away" />
      <Avatar name="Alan Turing" status="busy" />
      <Avatar name="Edsger Dijkstra" status="offline" />
      <Avatar name="Narasphere UI" shape="square" status="online" />
    </div>
  );
}
