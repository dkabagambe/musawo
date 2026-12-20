"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import { ChevronDown, Check } from "lucide-react";

export interface CustomSelectOption {
  value: string;
  label: string;
}

interface CustomSelectProps {
  id: string;
  name: string;
  value: string;
  onChange: (value: string) => void;
  options: CustomSelectOption[];
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
  /** Optional icon rendered at the left of each option row. */
  renderOptionIcon?: (value: string) => React.ReactNode;
}

/**
 * Styled replacement for a native <select>.
 *
 * Contract preserved from the native control it replaces:
 * - same id / name (labels and form association keep working)
 * - same option values and labels
 * - same onChange payload (string option value)
 * - same `required` behaviour (a visually-hidden native select keeps
 *   native form validation intact; it is never display:none so the
 *   constraint validation API still runs on submit)
 * - no data model, API or validation changes.
 *
 * Only the visuals differ: custom trigger + custom portal-rendered menu,
 * no native blue highlight anywhere.
 */
export default function CustomSelect({
  id,
  name,
  value,
  onChange,
  options,
  placeholder,
  required = false,
  disabled = false,
  className = "",
  renderOptionIcon,
}: CustomSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [menuPos, setMenuPos] = useState<{ top: number; left: number; width: number } | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const listboxId = `${id}-listbox`;

  const fallbackPlaceholder =
    placeholder ?? options.find((o) => o.value === "")?.label ?? "";

  const selectedOption = options.find((opt) => opt.value === value);
  const displayText = selectedOption
    ? selectedOption.label
    : value
      ? value
      : fallbackPlaceholder;
  const isPlaceholder = !selectedOption && !value;

  const updateMenuPosition = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const rect = trigger.getBoundingClientRect();
    const width = rect.width;
    const margin = 8;
    let left = rect.left;
    const maxLeft = window.innerWidth - width - margin;
    if (left > maxLeft) left = Math.max(margin, maxLeft);
    setMenuPos({ top: rect.bottom + 6, left, width });
  }, []);

  useEffect(() => {
    if (!isOpen) {
      setActiveIndex(-1);
      setMenuPos(null);
      return;
    }
    updateMenuPosition();
    setActiveIndex(Math.max(0, options.findIndex((o) => o.value === value)));

    const handlePointerDown = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Node;
      if (
        containerRef.current?.contains(target) ||
        menuRef.current?.contains(target)
      ) {
        return;
      }
      setIsOpen(false);
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };
    const handleReposition = () => updateMenuPosition();

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", handleReposition);
    window.addEventListener("scroll", handleReposition, true);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", handleReposition);
      window.removeEventListener("scroll", handleReposition, true);
    };
  }, [isOpen, options, value, updateMenuPosition]);

  const openMenu = () => {
    if (disabled) return;
    setIsOpen((prev) => !prev);
  };

  const handleSelect = (optionValue: string) => {
    onChange(optionValue);
    setIsOpen(false);
    triggerRef.current?.focus();
  };

  const handleTriggerKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp" || e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (!isOpen) {
        setIsOpen(true);
        return;
      }
      const dir = e.key === "ArrowUp" ? -1 : 1;
      setActiveIndex((prev) => {
        const next = prev + dir;
        if (next < 0) return options.length - 1;
        if (next >= options.length) return 0;
        return next;
      });
    } else if (e.key === "Escape") {
      setIsOpen(false);
    }
  };

  const handleMenuKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const dir = e.key === "ArrowUp" ? -1 : 1;
      setActiveIndex((prev) => {
        const next = prev + dir;
        if (next < 0) return options.length - 1;
        if (next >= options.length) return 0;
        return next;
      });
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      const option = options[activeIndex];
      if (option) handleSelect(option.value);
    } else if (e.key === "Home") {
      setActiveIndex(0);
    } else if (e.key === "End") {
      setActiveIndex(options.length - 1);
    } else if (e.key === "Escape") {
      setIsOpen(false);
      triggerRef.current?.focus();
    }
  };

  useEffect(() => {
    if (!isOpen || activeIndex < 0) return;
    const node = menuRef.current?.querySelector<HTMLElement>(
      `[data-option-index="${activeIndex}"]`,
    );
    node?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, isOpen]);

  const menu =
    isOpen && menuPos ? (
      <div
        ref={menuRef}
        className="custom-select-dropdown"
        style={{ top: menuPos.top, left: menuPos.left, width: menuPos.width }}
        role="listbox"
        id={listboxId}
        aria-labelledby={id}
        onKeyDown={handleMenuKeyDown}
        tabIndex={-1}
      >
        {options.map((option, index) => {
          const isSelected = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              role="option"
              data-option-index={index}
              aria-selected={isSelected}
              onClick={() => handleSelect(option.value)}
              className={`custom-select-option${isSelected ? " selected" : ""}${
                index === activeIndex ? " active" : ""
              }`}
            >
              {renderOptionIcon ? (
                <span className="custom-select-option-icon" aria-hidden="true">
                  {renderOptionIcon(option.value)}
                </span>
              ) : null}
              <span className="custom-select-option-label">{option.label}</span>
              {isSelected && (
                <Check className="custom-select-check" aria-hidden="true" />
              )}
            </button>
          );
        })}
      </div>
    ) : null;

  return (
    <div ref={containerRef} className={`custom-select-container ${className}`.trim()}>
      {/* Visually hidden native select: keeps id/name/label association and
          native required validation. Never display:none (that would disable
          constraint validation). The custom UI below is what the user sees. */}
      <select
        id={id}
        name={name}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={required}
        disabled={disabled}
        className="custom-select-native"
        tabIndex={-1}
        aria-hidden="true"
        onFocus={() => triggerRef.current?.focus()}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>

      {/* Custom styled trigger */}
      <button
        ref={triggerRef}
        type="button"
        onClick={openMenu}
        disabled={disabled}
        className={`custom-select-trigger${disabled ? " disabled" : ""}${
          isPlaceholder ? " placeholder" : ""
        }`}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        aria-controls={listboxId}
        aria-labelledby={`${id}-label`}
      >
        <span className="custom-select-value">{displayText}</span>
        <ChevronDown
          className={`custom-select-icon${isOpen ? " open" : ""}`}
          aria-hidden="true"
        />
      </button>

      {typeof document !== "undefined" && menu
        ? createPortal(menu, document.body)
        : menu}
    </div>
  );
}
