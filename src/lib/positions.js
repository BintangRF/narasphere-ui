// Where the layers of floating messages (the Toaster) sit on the
// screen. Top layers stack upwards (column-reverse) and bottom layers
// downwards, so the newest message is always the one nearest the screen edge.
// Plain strings, so Tailwind finds the classes.
export const positions = {
  "top-left": "top-0 left-0 flex-col-reverse",
  "top-center": "top-0 left-1/2 -translate-x-1/2 flex-col-reverse",
  "top-right": "top-0 right-0 flex-col-reverse",
  "bottom-left": "bottom-0 left-0 flex-col",
  "bottom-center": "bottom-0 left-1/2 -translate-x-1/2 flex-col",
  "bottom-right": "bottom-0 right-0 flex-col",
};
