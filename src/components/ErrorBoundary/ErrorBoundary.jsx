import { Component, forwardRef } from "react";
import { AlertIcon } from "../../lib/icons";
import { useLabels } from "../../lib/labels";

let globalErrorHandler = null;

/**
 * Register one function that receives every error caught by a Narasphere UI
 * component, e.g. to send it to Sentry. Pass null to remove it.
 */
export function setErrorHandler(handler) {
  globalErrorHandler = typeof handler === "function" ? handler : null;
}

const changed = (a = [], b = []) =>
  a.length !== b.length || a.some((v, i) => !Object.is(v, b[i]));

/**
 * Small inline box shown in place of a component that crashed.
 *
 */
function DefaultFallback({ name, label, error, reset }) {
  const t = useLabels("ErrorBoundary", {
    message: (what) => `${what} could not be displayed.`,
    retryText: "Try again",
    component: "This component",
  });
  return (
    <div
      role="alert"
      data-error-boundary={name}
      title={error?.message}
      className="box-border flex max-w-full items-center gap-2 rounded-[0.5rem] border border-dashed border-(--ui-danger)/40 bg-(--ui-danger)/5 px-3 py-2 max-sm:text-xs text-(--ui-fg-muted) sm:text-sm"
    >
      <AlertIcon className="max-sm:size-3.5 shrink-0 text-(--ui-danger) sm:size-4" />
      <span className="min-w-0 flex-1">
        {t.message(label || name || t.component)}
      </span>
      <button
        type="button"
        onClick={reset}
        className="m-0 shrink-0 cursor-pointer rounded-[0.25rem] border-0 bg-transparent p-0 font-[inherit] max-sm:text-xs font-medium text-(--ui-primary) sm:text-sm hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ui-primary)"
      >
        {t.retryText}
      </button>
    </div>
  );
}

/**
 * Catches errors thrown while rendering its children, so one broken
 * component doesn't take down the whole page.
 *
 * name:      component name, sent to error handlers and used in the default message
 * label:     text shown in the default message instead of name (e.g. a field's label)
 * fallback:  ReactNode, or ({ error, reset, name, label }) => ReactNode
 * onError:   (error, info) => void
 * resetKeys: array; when any item changes, the boundary tries again
 */
export class ErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    const details = { ...info, component: this.props.name };
    this.props.onError?.(error, details);
    globalErrorHandler?.(error, details);
  }

  componentDidUpdate(prevProps) {
    if (this.state.error && changed(prevProps.resetKeys, this.props.resetKeys))
      this.reset();
  }

  reset = () => {
    this.setState({ error: null });
    this.props.onReset?.();
  };

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;

    const { fallback, label, name } = this.props;
    if (typeof fallback === "function")
      return fallback({
        error,
        reset: this.reset,
        name: name ?? "This component",
        label,
      });
    if (fallback !== undefined) return fallback;
    return (
      <DefaultFallback
        name={name}
        label={label}
        error={error}
        reset={this.reset}
      />
    );
  }
}

/**
 * Wrap a component in its own ErrorBoundary. The ref is forwarded, and two
 * extra props are supported on the wrapped component:
 *   errorFallback     – custom fallback (node or render function)
 *   onComponentError  – called with (error, info) when it crashes
 * The boundary retries automatically when a primitive prop changes.
 */
export function withErrorBoundary(WrappedComponent, name) {
  const Wrapped = /* @__PURE__ */ forwardRef(function Wrapped(
    { errorFallback, onComponentError, ...props },
    ref,
  ) {
    const resetKeys = Object.values(props).filter(
      (v) => v === null || (typeof v !== "object" && typeof v !== "function"),
    );
    // Show the field's own label instead of the code name
    // when the component has a plain-text label.
    const label = typeof props.label === "string" ? props.label.trim() : "";
    return (
      <ErrorBoundary
        name={name}
        label={label}
        fallback={errorFallback}

        onError={onComponentError}
        resetKeys={resetKeys}
      >
        <WrappedComponent ref={ref} {...props} />
      </ErrorBoundary>
    );
  });
  Wrapped.displayName = name;
  return Wrapped;
}
