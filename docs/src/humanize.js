/**
 * Turn a component name into a readable label:
 * "PasswordInput" → "Password Input", "OTPInput" → "OTP Input".
 * Code (imports, JSX) keeps the original name.
 */
export function humanize(name) {
  return name
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2");
}
