import { forwardRef, useCallback, useEffect, useRef, useState } from "react";
import { accent } from "../../lib/accent";
import { cn } from "../../lib/cn";
import { useControllableState } from "../../lib/hooks";
import Button from "../Button";
import { isNewRead, pickFormats, toRead } from "./reader";
import { mergeLabels, useLabels } from "../../lib/labels";

const defaultLabels = {
  start: "Start camera",
  stop: "Stop camera",
  image: "Scan an image",
  idle: "The camera is off",
  starting: "Starting the camera",
  scanning: "Point the camera at a code",
  read: "Read",
  noCode: "No code found in this image.",
  unsupported:
    "This browser cannot read codes with the camera. Use a barcode scanner or type the code.",
  denied: "The camera is blocked. Allow it in the settings of the browser.",
  noCamera: "No camera was found.",
  failed: "The camera could not be started.",
  label: "Camera",
};

/** The words for a camera error. */
function explain(error, text) {
  const name = error?.name;
  if (name === "NotAllowedError" || name === "SecurityError")
    return text.denied;
  if (name === "NotFoundError" || name === "OverconstrainedError")
    return text.noCamera;
  return text.failed;
}

/**
 * Builds the function that reads codes from a video frame or an image: yours
 * (`detector`), or the browser's BarcodeDetector. Null when there is none.
 */
async function makeDetector(detector, formats) {
  if (typeof detector === "function") return detector;
  if (typeof window === "undefined" || !("BarcodeDetector" in window))
    return null;
  let supported;
  try {
    supported = await window.BarcodeDetector.getSupportedFormats?.();
  } catch {
    supported = undefined;
  }
  const list = pickFormats(formats, supported);
  if (!list.length) return null;
  const native = new window.BarcodeDetector({ formats: list });
  return (source) => native.detect(source);
}

/**
 * Scanner: reads QR codes and barcodes with the camera. It opens the camera
 * when it is started (a person presses Start, or `defaultActive`), looks at
 * the picture a few times a second, and calls `onScan({ value, format })` for
 * each code it reads. `className` lands on the box with the picture;
 * `wrapperClassName` on the root, with the buttons and the status line.
 *
 * It reads with the BarcodeDetector of the browser, which Chrome on Android
 * and on a Mac has, and many others do not yet (Firefox, Safari, Chrome on
 * Windows). Where there is none it shows `fallback`, or a message. Give your
 * own `detector(source)` (it gets a <video> or an image and returns a promise of
 * `[{ rawValue, format }]`) to read with a library such as ZXing instead. A
 * barcode scanner that types (USB or Bluetooth) needs none of this: use
 * `useKeyboardScanner`.
 *
 * `formats` is what to look for (QR code, Code 128 and the usual product
 * codes by default; the ones the browser cannot read are dropped). The same
 * code is not reported again for `repeatDelay` ms (1500), and `once` stops the
 * camera after the first code. `facingMode` is "environment" (the back
 * camera, the default) or "user". `allowImage` adds a button to read a code
 * from a picture. `active` + `onActiveChange`, or `defaultActive`, control the
 * camera from outside. `onError(error)` hears what went wrong, and `labels`
 * renames every word. The camera needs https or localhost, and stops by itself
 * when the component goes away.
 *
 * State attributes (on the root): data-status ("idle", "starting", "scanning"
 * or "error").
 */
const Scanner = /* @__PURE__ */ forwardRef(function Scanner(
  {
    onScan,
    formats,
    detector,
    active,
    defaultActive = false,
    onActiveChange,
    facingMode = "environment",
    once = false,
    repeatDelay = 1500,
    allowImage = false,
    showResult = true,
    fallback,
    onError,
    labels,
    label,
    className = "",
    wrapperClassName = "",
    color,
    style,
    ...props
  },
  ref,
) {
  const text = useLabels(
    "Scanner",
    defaultLabels,
    mergeLabels(labels, { label }),
  );
  const [isActive, setActive] = useControllableState({
    value: active,
    defaultValue: defaultActive,
    onChange: onActiveChange,
  });
  const [status, setStatus] = useState("idle");
  const [message, setMessage] = useState("");
  const [lastRead, setLastRead] = useState(null);
  // null: not known yet, false: nothing can read codes here.
  const [canRead, setCanRead] = useState(null);

  const video = useRef(null);
  const fileInput = useRef(null);
  const detect = useRef(null);
  const last = useRef(null);
  const callbacks = useRef({});
  callbacks.current = { onScan, onError, once, repeatDelay, setActive };

  // Is there something to read with? (the formats the browser reads are asked once)
  const formatKey = Array.isArray(formats) ? formats.join(",") : "";
  useEffect(() => {
    let alive = true;
    detect.current = null;
    makeDetector(detector, formats).then(
      (fn) => {
        if (!alive) return;
        detect.current = fn;
        setCanRead(Boolean(fn));
      },
      () => alive && setCanRead(false),
    );
    return () => {
      alive = false;
    };
    // formatKey stands for formats (a new array each render must not restart it).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [detector, formatKey]);

  const report = useCallback((read) => {
    const {
      onScan: fn,
      repeatDelay: delay,
      once: stopAfter,
      setActive: set,
    } = callbacks.current;
    const now = Date.now();
    if (!isNewRead(last.current, read.value, now, delay)) return false;
    last.current = { value: read.value, time: now };
    setLastRead(read);
    fn?.(read);
    if (stopAfter) set(false);
    return true;
  }, []);

  // The camera: on while `isActive`, off (and released) otherwise.
  useEffect(() => {
    if (!isActive || canRead !== true) return undefined;
    let stopped = false;
    let stream = null;
    let timer = 0;
    setStatus("starting");
    setMessage("");

    const fail = (error) => {
      if (stopped) return;
      setStatus("error");
      setMessage(explain(error, text));
      callbacks.current.onError?.(error);
      callbacks.current.setActive(false);
    };

    const loop = async () => {
      const el = video.current;
      if (stopped || !el) return;
      if (el.readyState >= 2 && detect.current) {
        try {
          const found = await detect.current(el);
          for (const item of found ?? []) {
            const read = toRead(item);
            if (read && report(read)) break;
          }
        } catch {
          // One frame that cannot be read is not an error: try the next.
        }
      }
      if (!stopped) timer = setTimeout(loop, 150);
    };

    (async () => {
      if (!navigator.mediaDevices?.getUserMedia) {
        fail(
          Object.assign(new Error("No camera API"), { name: "NotFoundError" }),
        );
        return;
      }
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: facingMode } },
          audio: false,
        });
        if (stopped) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        const el = video.current;
        el.srcObject = stream;
        await el.play();
        setStatus("scanning");
        loop();
      } catch (error) {
        fail(error);
      }
    })();

    return () => {
      stopped = true;
      clearTimeout(timer);
      stream?.getTracks().forEach((t) => t.stop());
      if (video.current) video.current.srcObject = null;
      setStatus((s) => (s === "error" ? s : "idle"));
    };
    // text: the words do not restart the camera.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isActive, canRead, facingMode, report]);

  async function readImage(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || !detect.current) return;
    setMessage("");
    try {
      const bitmap = await createImageBitmap(file);
      const found = await detect.current(bitmap);
      bitmap.close?.();
      const reads = (found ?? []).map(toRead).filter(Boolean);
      if (!reads.length) setMessage(text.noCode);
      // A picture is read on purpose: the same code again is wanted.
      else {
        last.current = null;
        report(reads[0]);
      }
    } catch (error) {
      setMessage(text.noCode);
      callbacks.current.onError?.(error);
    }
  }

  if (canRead === false) {
    return (
      fallback ?? (
        <p
          ref={ref}
          role="status"
          className={cn(
            "m-0 rounded-[0.5rem] border border-dashed border-(--ui-border) p-3 text-(--ui-fg-muted) max-sm:text-xs sm:text-sm",
            wrapperClassName,
          )}
        >
          {text.unsupported}
        </p>
      )
    );
  }

  const live = status === "scanning" || status === "starting";
  const line =
    message ||
    (lastRead && showResult
      ? `${text.read}: ${lastRead.value}`
      : status === "scanning"
        ? text.scanning
        : status === "starting"
          ? text.starting
          : text.idle);

  return (
    <div
      ref={ref}
      data-status={status}
      className={cn("flex max-w-full flex-col gap-3", wrapperClassName)}
      {...accent(color, style)}
      {...props}
    >
      <div
        className={cn(
          "relative box-border aspect-square w-full overflow-hidden rounded-[0.75rem] border border-solid border-(--ui-border) bg-black max-sm:max-w-full sm:max-w-80",
          className,
        )}
      >
        <video
          ref={video}
          aria-label={text.label}
          playsInline
          muted
          className={cn("size-full object-cover", !live && "invisible")}
        />
        {live && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-[15%] rounded-[0.75rem] border-2 border-solid border-white/70"
          />
        )}
        {!live && (
          <span className="absolute inset-0 flex items-center justify-center p-4 text-center text-white/70 max-sm:text-xs sm:text-sm">
            {text.idle}
          </span>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          variant={isActive ? "outline" : "primary"}
          disabled={canRead !== true}
          onClick={() => setActive(!isActive)}
        >
          {isActive ? text.stop : text.start}
        </Button>
        {allowImage && (
          <>
            <Button
              type="button"
              variant="outline"
              disabled={canRead !== true}
              onClick={() => fileInput.current?.click()}
            >
              {text.image}
            </Button>
            <input
              ref={fileInput}
              type="file"
              accept="image/*"
              tabIndex={-1}
              aria-hidden="true"
              onChange={readImage}
              className="hidden"
            />
          </>
        )}
      </div>
      <p
        role="status"
        className={cn(
          "m-0 wrap-anywhere max-sm:text-xs sm:text-sm",
          status === "error" || message === text.noCode
            ? "text-(--ui-danger)"
            : "text-(--ui-fg-muted)",
        )}
      >
        {line}
      </p>
    </div>
  );
});

export default Scanner;
