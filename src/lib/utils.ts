import type * as React from "react";
export { clsx as cn } from "clsx";

/** Joins refs, so a component can keep its own ref on an element while honouring the caller's. */
export function mergeRefs<T>(...refs: (React.Ref<T> | undefined)[]): React.RefCallback<T> {
  return (node) => {
    for (const ref of refs) {
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    }
  };
}
