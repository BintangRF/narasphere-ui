import { forwardRef, useEffect, useRef, useState } from "react";
import Input from "../Input/Input";
import { cn } from "../../lib/cn";
import {
  setNativeValue,
  useDebouncedCallback,
  useMergedRef,
  useSyncFromDom,
} from "../../lib/hooks";
import { SearchIcon, XIcon } from "../../lib/icons";
import { iconButtonClass } from "../../lib/styles";
import { useLabels } from "../../lib/labels";

/**
 * Search field with icon, clear button and debounced `onSearch`.
 * Enter searches immediately, Escape clears. Works with `register()`.
 *
 * State attributes: data-invalid and data-disabled on root and frame.
 */
const SearchInput = /* @__PURE__ */ forwardRef(function SearchInput(
  {
    onSearch,
    debounce = 300,
    clearable = true,
    value,
    defaultValue,
    onChange,
    onKeyDown,
    placeholder,
    clearLabel,
    disabled,
    className,
    ...props
  },
  ref,
) {
  const t = useLabels(
    "SearchInput",
    { placeholder: "Search…", clearLabel: "Clear search" },
    { placeholder, clearLabel },
  );
  const inputRef = useRef(null);
  const mergedRef = useMergedRef(ref, inputRef);
  const [text, setText] = useState(String(value ?? defaultValue ?? ""));
  const debouncedSearch = useDebouncedCallback(onSearch, debounce);

  useEffect(() => {
    if (value !== undefined) setText(String(value ?? ""));
  }, [value]);
  useSyncFromDom(inputRef, (el) => el.value, text, setText);

  function handleChange(e) {
    setText(e.target.value);
    onChange?.(e);
    debouncedSearch(e.target.value);
  }

  function clear() {
    const el = inputRef.current;
    if (!el) return;
    setNativeValue(el, "");
    debouncedSearch.cancel();
    onSearch?.("");
    el.focus();
  }

  function handleKeyDown(e) {
    if (e.key === "Enter") {
      e.preventDefault();
      debouncedSearch.cancel();
      onSearch?.(e.currentTarget.value);
    } else if (e.key === "Escape" && text) {
      e.preventDefault();
      clear();
    }
    onKeyDown?.(e);
  }

  return (
    <Input
      ref={mergedRef}
      type="search"
      role="searchbox"
      autoComplete="off"
      placeholder={t.placeholder}
      disabled={disabled}

      value={value === undefined ? undefined : (value ?? "")}
      defaultValue={defaultValue}
      onChange={handleChange}
      onKeyDown={handleKeyDown}
      prefix={<SearchIcon className="max-sm:size-3.5 sm:size-4" />}
      suffix={
        clearable && text && !disabled ? (
          <button
            type="button"
            onClick={clear}
            aria-label={t.clearLabel}
            className={iconButtonClass}
          >
            <XIcon />
          </button>
        ) : null
      }
      className={cn(
        "[&_input::-webkit-search-cancel-button]:appearance-none",
        className,
      )}
      {...props}
    />
  );
});

export default SearchInput;
