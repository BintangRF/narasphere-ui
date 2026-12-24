import { Avatar } from "narasphere-ui";

export default function AvatarFallback() {
  return (
    <div className="flex items-center gap-4">
      {/* Initials of the name */}
      <Avatar name="Ada Lovelace" />
      {/* No name: a person icon */}
      <Avatar />
      {/* Your own fallback */}
      <Avatar fallback="NS" alt="Narasphere" />
      {/* A picture that fails to load falls back to the initials */}
      <Avatar src="/missing.png" name="Grace Hopper" />
    </div>
  );
}
