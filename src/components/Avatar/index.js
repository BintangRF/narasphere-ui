import { Avatar as AvatarBase, AvatarGroup as AvatarGroupBase } from "./Avatar";
import { withErrorBoundary } from "../ErrorBoundary/ErrorBoundary";

export const Avatar = /* @__PURE__ */ withErrorBoundary(AvatarBase, "Avatar");
export const AvatarGroup = /* @__PURE__ */ withErrorBoundary(
  AvatarGroupBase,
  "AvatarGroup",
);
