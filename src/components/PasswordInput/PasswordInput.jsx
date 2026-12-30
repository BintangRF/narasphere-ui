import { forwardRef, useState } from "react";
import Input from "../Input/Input";
import { EyeIcon, EyeOffIcon } from "../../lib/icons";
import { iconButtonClass } from "../../lib/styles";
import { useLabels } from "../../lib/labels";

/**
 * Password input with a show / hide toggle. Works with `register()`.
 *
 * State attributes: data-invalid and data-disabled on root and frame.
 */
const PasswordInput = /* @__PURE__ */ forwardRef(function PasswordInput(
  {
    disabled,
    toggleable = true,
    showPasswordLabel,
    hidePasswordLabel,
    ...props
  },
  ref,
) {
  const [visible, setVisible] = useState(false);
  const t = useLabels(
    "PasswordInput",
    { showPasswordLabel: "Show password", hidePasswordLabel: "Hide password" },
    { showPasswordLabel, hidePasswordLabel },
  );

  return (
    <Input
      ref={ref}
      type={visible ? "text" : "password"}
      autoComplete="current-password"
      disabled={disabled}

      suffix={
        toggleable && (
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            disabled={disabled}
            aria-label={visible ? t.hidePasswordLabel : t.showPasswordLabel}
            aria-pressed={visible}
            className={iconButtonClass}
          >
            {visible ? <EyeOffIcon /> : <EyeIcon />}
          </button>
        )
      }
      {...props}
    />
  );
});

export default PasswordInput;
