import { cloneElement, useCallback, useEffect, useId, useRef, useState } from 'react';
import { Check } from 'lucide-react';

const ALIGN_STYLES = { start: 'left-0', end: 'right-0' };
const SIDE_STYLES = { bottom: 'top-full mt-1', top: 'bottom-full mb-1' };

const isSeparator = (item) => typeof item === 'string';

/**
 * Menu — a small, dependency-free popover menu.
 *
 * Behaviour follows the WAI-ARIA menu-button pattern:
 *   - the trigger owns aria-haspopup / aria-expanded / aria-controls
 *   - opening moves focus onto the first (or last) enabled item
 *   - Arrow keys wrap between enabled items, Home/End jump to the ends
 *   - Escape closes and restores focus to the trigger; Tab closes and moves on
 *   - a pointer press outside the menu closes it
 *
 * @param {React.ReactElement} trigger  Element used as the trigger; it is
 *   cloned so Menu can attach ref/click/keydown/aria props. Use Button or
 *   IconButton (both forward refs) for the cleanest result.
 * @param {(object|'separator')[]} items  Menu entries. Any string is rendered
 *   as a separator. Item shape:
 *   { id, label, icon, onSelect, disabled, danger, selected }. Supplying
 *   `selected` on any item turns the menu into a radio group (menuitemradio)
 *   with a visible check on the active row.
 * @param {string} [label]  Accessible name for the menu.
 * @param {'start'|'end'} [align]  Horizontal edge the popover aligns to.
 * @param {'bottom'|'top'} [side]  Which side of the trigger to open on.
 */
export default function Menu({
  trigger,
  items = [],
  label,
  align = 'end',
  side = 'bottom',
  className = '',
}) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const itemRefs = useRef([]);
  const pendingFocus = useRef(null);
  const menuId = `menu-${useId().replace(/:/g, '')}`;

  const enabledIndexes = items.reduce((acc, item, index) => {
    if (!isSeparator(item) && !item.disabled) acc.push(index);
    return acc;
  }, []);
  const firstEnabled = enabledIndexes[0] ?? -1;
  const lastEnabled = enabledIndexes[enabledIndexes.length - 1] ?? -1;

  const close = useCallback((returnFocus = true) => {
    setOpen(false);
    setActiveIndex(-1);
    pendingFocus.current = null;
    if (returnFocus) triggerRef.current?.focus?.();
  }, []);

  const openAt = useCallback((index) => {
    pendingFocus.current = index;
    setActiveIndex(index);
    setOpen(true);
  }, []);

  // Move real focus into the menu once it is on screen. Kept separate from
  // activeIndex so hover can highlight a row without stealing focus.
  useEffect(() => {
    if (!open) return;
    const index = pendingFocus.current;
    pendingFocus.current = null;
    if (index != null && index >= 0) itemRefs.current[index]?.focus();
  }, [open]);

  // Outside press closes the menu (and does not steal focus back).
  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (event) => {
      if (!rootRef.current?.contains(event.target)) close(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    return () => document.removeEventListener('mousedown', onPointerDown);
  }, [open, close]);

  // Escape works even if focus has drifted off the menu itself.
  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') close(true);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, close]);

  const focusItem = (index) => {
    if (index < 0) return;
    setActiveIndex(index);
    itemRefs.current[index]?.focus();
  };

  // Step through items in `direction`, skipping separators and disabled rows.
  const step = (from, direction) => {
    const total = items.length;
    if (!total || !enabledIndexes.length) return -1;
    let index = from;
    for (let guard = 0; guard < total; guard += 1) {
      index = (index + direction + total) % total;
      const item = items[index];
      if (!isSeparator(item) && !item.disabled) return index;
    }
    return -1;
  };

  const onMenuKeyDown = (event) => {
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        focusItem(step(activeIndex < 0 ? -1 : activeIndex, 1));
        break;
      case 'ArrowUp':
        event.preventDefault();
        focusItem(step(activeIndex < 0 ? items.length : activeIndex, -1));
        break;
      case 'Home':
        event.preventDefault();
        focusItem(firstEnabled);
        break;
      case 'End':
        event.preventDefault();
        focusItem(lastEnabled);
        break;
      case 'Tab':
        // Let focus leave naturally, just make sure the popover is gone.
        close(false);
        break;
      default:
        break;
    }
  };

  const triggerElement = cloneElement(trigger, {
    ref: (node) => {
      triggerRef.current = node;
    },
    'aria-haspopup': 'menu',
    'aria-expanded': open,
    'aria-controls': open ? menuId : undefined,
    onClick: (event) => {
      trigger.props.onClick?.(event);
      if (event.defaultPrevented) return;
      if (open) close(true);
      else openAt(firstEnabled);
    },
    onKeyDown: (event) => {
      trigger.props.onKeyDown?.(event);
      if (event.defaultPrevented) return;
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        openAt(firstEnabled);
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        openAt(lastEnabled);
      }
    },
  });

  return (
    <span ref={rootRef} className={['relative inline-flex', className].join(' ')}>
      {triggerElement}

      {open ? (
        <div
          id={menuId}
          role="menu"
          aria-label={label}
          aria-orientation="vertical"
          onKeyDown={onMenuKeyDown}
          className={[
            'scroll-slim absolute z-40 max-h-[280px] min-w-[184px] overflow-y-auto rounded-lg border border-line bg-surface py-1 shadow-md',
            SIDE_STYLES[side] ?? SIDE_STYLES.bottom,
            ALIGN_STYLES[align] ?? ALIGN_STYLES.end,
          ].join(' ')}
        >
          {items.map((item, index) => {
            if (isSeparator(item)) {
              return (
                <div
                  key={`separator-${index}`}
                  role="separator"
                  className="my-1 border-t border-line"
                />
              );
            }

            const Icon = item.icon;
            // Items that carry a `selected` flag behave as a radio group, so
            // assistive tech announces which value is currently active.
            const isRadio = item.selected !== undefined;
            return (
              <button
                key={item.id ?? index}
                ref={(node) => {
                  itemRefs.current[index] = node;
                }}
                type="button"
                role={isRadio ? 'menuitemradio' : 'menuitem'}
                aria-checked={isRadio ? Boolean(item.selected) : undefined}
                tabIndex={-1}
                disabled={item.disabled}
                aria-disabled={item.disabled || undefined}
                onMouseEnter={() => setActiveIndex(index)}
                onClick={() => {
                  if (item.disabled) return;
                  item.onSelect?.(item);
                  close(true);
                }}
                className={[
                  'flex w-full items-center gap-2 px-2.5 py-1.5 text-left text-[13px] transition-colors focus-visible:outline-none focus:bg-surface-muted',
                  item.disabled ? 'cursor-not-allowed opacity-50' : '',
                  item.danger
                    ? 'text-priority-high hover:text-priority-high'
                    : item.selected
                      ? 'text-ink'
                      : 'text-ink-soft hover:text-ink',
                  !item.disabled ? 'hover:bg-surface-muted' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
              >
                {Icon ? <Icon size={14} aria-hidden="true" /> : null}
                <span className="min-w-0 flex-1 truncate">{item.label}</span>
                {isRadio ? (
                  <Check
                    size={14}
                    aria-hidden="true"
                    className={
                      item.selected ? 'shrink-0 text-accent-strong' : 'shrink-0 opacity-0'
                    }
                  />
                ) : null}
              </button>
            );
          })}
        </div>
      ) : null}
    </span>
  );
}
