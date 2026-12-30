'use client';

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
} from 'react';
import { cn } from '@/lib/utils';
import { CheckIcon, ChevronDownIcon } from './icons';

export type SelectOption = {
  value: string;
  label: string;
  disabled?: boolean;
};

type SelectProps = {
  options: SelectOption[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  variant?: 'default' | 'pill';
  className?: string;
  menuClassName?: string;
  id?: string;
  'aria-label'?: string;
};

export function Select({
  options,
  value,
  onChange,
  placeholder = 'Selecciona una opción',
  disabled = false,
  variant = 'default',
  className,
  menuClassName,
  id,
  'aria-label': ariaLabel,
}: SelectProps) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const listId = useId();
  const optionIdPrefix = `${listId}-option`;

  const selectedIndex = options.findIndex((option) => option.value === value);
  const selectedOption = selectedIndex >= 0 ? options[selectedIndex] : undefined;

  const firstEnabledIndex = useCallback(
    () => options.findIndex((option) => !option.disabled),
    [options],
  );

  const lastEnabledIndex = useCallback(() => {
    for (let index = options.length - 1; index >= 0; index -= 1) {
      if (!options[index].disabled) return index;
    }
    return -1;
  }, [options]);

  const findEnabledFrom = useCallback(
    (start: number, step: 1 | -1) => {
      if (options.length === 0) return -1;
      let index = start;
      for (let attempts = 0; attempts < options.length; attempts += 1) {
        if (index < 0) index = options.length - 1;
        if (index >= options.length) index = 0;
        if (!options[index].disabled) return index;
        index += step;
      }
      return -1;
    },
    [options],
  );

  const openMenu = useCallback(
    (preferredIndex?: number) => {
      if (disabled) return;
      const fallback = selectedIndex >= 0 ? selectedIndex : firstEnabledIndex();
      setActiveIndex(preferredIndex ?? fallback);
      setOpen(true);
    },
    [disabled, firstEnabledIndex, selectedIndex],
  );

  const closeMenu = (restoreFocus = true) => {
    setOpen(false);
    if (restoreFocus) triggerRef.current?.focus();
  };

  const selectOption = (option: SelectOption | undefined) => {
    if (!option || option.disabled) return;
    onChange(option.value);
    setOpen(false);
    triggerRef.current?.focus();
  };

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [open]);

  useEffect(() => {
    if (!open || activeIndex < 0) return;
    const activeOption = listRef.current?.querySelector<HTMLElement>(
      `#${CSS.escape(`${optionIdPrefix}-${activeIndex}`)}`,
    );
    activeOption?.scrollIntoView({ block: 'nearest' });
  }, [open, activeIndex, optionIdPrefix]);

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const { key, altKey, ctrlKey, metaKey } = event;

    switch (key) {
      case 'ArrowDown': {
        event.preventDefault();
        if (!open) {
          openMenu(selectedIndex >= 0 ? selectedIndex : firstEnabledIndex());
        } else {
          setActiveIndex((current) => findEnabledFrom(current + 1, 1));
        }
        return;
      }
      case 'ArrowUp': {
        event.preventDefault();
        if (!open) {
          openMenu(selectedIndex >= 0 ? selectedIndex : lastEnabledIndex());
        } else {
          setActiveIndex((current) => findEnabledFrom(current - 1, -1));
        }
        return;
      }
      case 'Home': {
        if (!open) return;
        event.preventDefault();
        setActiveIndex(firstEnabledIndex());
        return;
      }
      case 'End': {
        if (!open) return;
        event.preventDefault();
        setActiveIndex(lastEnabledIndex());
        return;
      }
      case 'Enter':
      case ' ': {
        event.preventDefault();
        if (open) {
          selectOption(options[activeIndex]);
        } else {
          openMenu(selectedIndex >= 0 ? selectedIndex : firstEnabledIndex());
        }
        return;
      }
      case 'Escape': {
        if (!open) return;
        event.preventDefault();
        event.stopPropagation();
        closeMenu();
        return;
      }
      case 'Tab': {
        if (open) setOpen(false);
        return;
      }
      default: {
        if (altKey || ctrlKey || metaKey || key.length !== 1) return;
        if (!/^[a-zA-Z0-9áéíóúüñ ]$/i.test(key)) return;
        const query = key.toLowerCase();
        const start = open && activeIndex >= 0 ? activeIndex + 1 : 0;
        for (let offset = 0; offset < options.length; offset += 1) {
          const index = (start + offset) % options.length;
          const option = options[index];
          if (!option.disabled && option.label.toLowerCase().startsWith(query)) {
            event.preventDefault();
            if (!open) setOpen(true);
            setActiveIndex(index);
            return;
          }
        }
      }
    }
  };

  const isPill = variant === 'pill';

  return (
    <div ref={rootRef} className={cn('relative inline-block align-middle', className)}>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={
          open && activeIndex >= 0 ? `${optionIdPrefix}-${activeIndex}` : undefined
        }
        aria-label={ariaLabel}
        disabled={disabled}
        onClick={() => (open ? closeMenu(false) : openMenu())}
        onKeyDown={handleKeyDown}
        className={cn(
          'inline-flex items-center justify-between gap-2 border text-left outline-none transition focus-visible:border-brand-400 focus-visible:ring-2 focus-visible:ring-brand-200/70 disabled:cursor-not-allowed disabled:opacity-60',
          isPill
            ? 'h-9 rounded-full border-brand-200 bg-card/70 pl-3.5 pr-3 text-xs font-medium text-ink-700'
            : 'h-11 w-full rounded-xl border-brand-200 bg-card/85 px-3.5 text-sm text-ink-900',
          open && 'border-brand-400 ring-2 ring-brand-200/70',
        )}
      >
        <span
          className={cn(
            'min-w-0 truncate',
            !selectedOption && 'font-normal text-ink-400',
          )}
        >
          {selectedOption?.label ?? placeholder}
        </span>
        <ChevronDownIcon
          className={cn(
            'h-4 w-4 shrink-0 text-ink-500 transition-transform duration-200',
            open && 'rotate-180',
          )}
        />
      </button>

      {open ? (
        <ul
          ref={listRef}
          id={listId}
          role="listbox"
          aria-label={ariaLabel}
          className={cn(
            'absolute left-0 top-full z-50 mt-2 max-h-60 w-max min-w-full max-w-[min(22rem,85vw)] overflow-y-auto rounded-2xl border border-brand-100 bg-cream p-1.5 shadow-2xl animate-fade-in',
            menuClassName,
          )}
        >
          {options.length === 0 ? (
            <li className="px-3 py-2 text-sm text-ink-400">Sin opciones disponibles</li>
          ) : (
            options.map((option, index) => {
              const isSelected = option.value === value;
              const isActive = index === activeIndex;
              return (
                <li
                  key={option.value}
                  id={`${optionIdPrefix}-${index}`}
                  role="option"
                  aria-selected={isSelected}
                  aria-disabled={option.disabled || undefined}
                  onMouseDown={(event) => event.preventDefault()}
                  onMouseEnter={() => {
                    if (!option.disabled) setActiveIndex(index);
                  }}
                  onClick={() => selectOption(option)}
                  className={cn(
                    'flex cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2 text-sm transition',
                    option.disabled && 'cursor-not-allowed opacity-40',
                    isActive
                      ? 'bg-brand-100 text-brand-700'
                      : isSelected
                        ? 'bg-brand-50 text-brand-700'
                        : 'text-ink-700 hover:bg-brand-50',
                  )}
                >
                  <span className="truncate">{option.label}</span>
                  {isSelected ? <CheckIcon className="h-4 w-4 shrink-0" /> : null}
                </li>
              );
            })
          )}
        </ul>
      ) : null}
    </div>
  );
}
