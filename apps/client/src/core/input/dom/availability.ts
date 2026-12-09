import type { iInputDelivery, tInputResult, tRouteEligibility } from '../type';

// Only the owner-supplied connected root is eligible for custom input.
// Optional policies are synchronous trusted owner capabilities, not action maps.
export interface iDomAvailabilityOptions {
  readonly document: Document;
  readonly root: Element;
  readonly isNativeRoot?: (element: Element) => boolean;
  readonly allowCustom?: (target: Element, focused: Element) => boolean;
}

export interface iDomObservation {
  readonly composing: boolean;
  readonly focusBlocked: boolean;
  readonly event?: Event;
}

const maxAncestry = 128;
const nativeRoles = new Set([
  'button',
  'link',
  'checkbox',
  'radio',
  'switch',
  'textbox',
  'combobox',
  'listbox',
  'option',
  'menu',
  'menubar',
  'menuitem',
  'menuitemcheckbox',
  'menuitemradio',
  'slider',
  'spinbutton',
  'tab',
  'tree',
  'treeitem',
]);

function ownedElement(document: Document, value: unknown): value is Element {
  const view = document.defaultView;
  return (
    view !== null &&
    value instanceof view.Element &&
    value.ownerDocument === document &&
    value.isConnected
  );
}

function classifyAncestry(options: iDomAvailabilityOptions, start: Element): tRouteEligibility {
  const { document, root } = options;
  const view = document.defaultView;
  if (!view) return 'unavailable';
  let current: Element | null = start;
  let reachedRoot = false;
  let editable = false;
  let native = false;

  // This bounded slice deliberately excludes Shadow DOM/portal traversal.
  // Inspect ancestors above the root as well: an inert/hidden/native parent
  // cannot be bypassed by choosing a descendant as a custom root.
  for (let depth = 0; current !== null && depth < maxAncestry; depth++) {
    if (!ownedElement(document, current)) return 'rootBlocked';
    if (current === root) reachedRoot = true;
    const style = view.getComputedStyle(current);
    if (
      current.hasAttribute('hidden') ||
      current.hasAttribute('inert') ||
      current.hasAttribute('disabled') ||
      current.matches(':disabled') ||
      current.getAttribute('aria-disabled') === 'true' ||
      current.getAttribute('aria-hidden') === 'true' ||
      style.display === 'none' ||
      style.visibility === 'hidden' ||
      style.visibility === 'collapse' ||
      style.contentVisibility === 'hidden'
    )
      return 'rootBlocked';

    if (current instanceof view.HTMLElement && current.isContentEditable) editable = true;
    const contentEditable = current.getAttribute('contenteditable');
    if (
      contentEditable !== null &&
      ['', 'true', 'plaintext-only'].includes(contentEditable.toLowerCase())
    )
      editable = true;
    if (current.matches('input, textarea, select')) editable = true;

    const role = current.getAttribute('role');
    if (
      current.matches(
        'button, a[href], area[href], label, summary, audio[controls], video[controls]',
      ) ||
      (role !== null && role.split(/\s+/).some((value) => nativeRoles.has(value))) ||
      options.isNativeRoot?.(current) === true
    )
      native = true;

    if (current === document.documentElement)
      return !reachedRoot ? 'rootBlocked' : editable ? 'editable' : native ? 'native' : 'eligible';
    current = current.parentElement;
  }
  return 'rootBlocked';
}

function readEventTarget(options: iDomAvailabilityOptions, event: Event): Element | undefined {
  const { document, root } = options;
  const target = event.target;
  if (!ownedElement(document, target) || !root.contains(target)) return undefined;
  const path = event.composedPath();
  // Only an actual in-dispatch path for the selected ordinary DOM tree is
  // accepted. No retargeting through a foreign or closed root.
  if (
    path.length === 0 ||
    path.length > maxAncestry ||
    path[0] !== target ||
    !path.includes(root) ||
    !path.includes(document)
  )
    return undefined;
  return target;
}

// Read current facts, never infer eligibility from a missing target or focus.
// No DOM references or raw events escape in the returned category.
export function readDomAvailability(
  options: iDomAvailabilityOptions,
  observation: iDomObservation,
): tRouteEligibility {
  try {
    const { document, root } = options;
    if (!ownedElement(document, root) || !document.documentElement.contains(root))
      return 'rootBlocked';
    if (document.visibilityState !== 'visible') return 'unavailable';
    if (observation.focusBlocked || !document.hasFocus()) return 'focusBlocked';
    if (observation.composing) return 'composing';

    const focused = document.activeElement;
    if (!ownedElement(document, focused) || !root.contains(focused)) return 'focusBlocked';
    const focusEligibility = classifyAncestry(options, focused);
    if (focusEligibility !== 'eligible') return focusEligibility;

    const event = observation.event;
    const target = event === undefined ? focused : readEventTarget(options, event);
    if (!target) return 'rootBlocked';
    const targetEligibility =
      target === focused ? focusEligibility : classifyAncestry(options, target);
    if (targetEligibility !== 'eligible') return targetEligibility;
    if (options.allowCustom !== undefined && options.allowCustom(target, focused) !== true)
      return 'rootBlocked';
    return 'eligible';
  } catch {
    // Unexpected browser/owner observation failure is not permission.
    return 'unavailable';
  }
}

// Used synchronously by the selected source only. The caller must pass its
// latest route eligibility after dispatch/reentrant invalidation.
export function preventHandledDefault(
  event: Event,
  eligibility: tRouteEligibility,
  result: tInputResult<iInputDelivery>,
): boolean {
  if (
    eligibility !== 'eligible' ||
    result.kind !== 'ok' ||
    !result.value.handled ||
    !event.cancelable ||
    event.defaultPrevented
  )
    return false;
  event.preventDefault();
  return event.defaultPrevented;
}
