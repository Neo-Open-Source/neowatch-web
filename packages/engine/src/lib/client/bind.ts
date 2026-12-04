type Teardown = () => void;
type Setup = (element: HTMLElement, signal: AbortSignal) => Teardown | undefined;

let controller = new AbortController();
const teardowns: Teardown[] = [];
const registrations: { selector: string; setup: Setup }[] = [];
let bound = new WeakMap<Element, Set<Setup>>();

const isBound = (element: Element, setup: Setup): boolean =>
  bound.get(element)?.has(setup) === true;

const markBound = (element: Element, setup: Setup): void => {
  const setups = bound.get(element);
  if (setups) setups.add(setup);
  else bound.set(element, new Set([setup]));
};

const run = (root: ParentNode): void => {
  for (const { selector, setup } of registrations) {
    for (const element of root.querySelectorAll<HTMLElement>(selector)) {
      if (isBound(element, setup)) continue;
      markBound(element, setup);
      const teardown = setup(element, controller.signal);
      if (teardown) teardowns.push(teardown);
    }
  }
};

const reset = (): void => {
  controller.abort();
  for (const teardown of teardowns.splice(0)) teardown();
  controller = new AbortController();
  bound = new WeakMap();
};

document.addEventListener("astro:before-swap", reset);
document.addEventListener("astro:page-load", () => run(document));

export function bindEach<T extends HTMLElement>(
  selector: string,
  setup: (element: T, signal: AbortSignal) => Teardown | undefined,
): void {
  registrations.push({ selector, setup: setup as Setup });
}

export function initBindings(root: ParentNode): void {
  run(root);
}
