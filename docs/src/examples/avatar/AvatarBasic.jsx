import { Avatar } from "narasphere-ui";

// A small picture drawn inline, so this example needs no network.
const photo =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' fill='%23a5b4fc'/%3E%3Ccircle cx='32' cy='26' r='12' fill='%23eef2ff'/%3E%3Cpath d='M10 64c2-16 14-22 22-22s20 6 22 22' fill='%23eef2ff'/%3E%3C/svg%3E";

export default function AvatarBasic() {
  return <Avatar src={photo} name="Ada Lovelace" />;
}
