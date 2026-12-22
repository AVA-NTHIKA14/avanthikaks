"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Accessibility } from "lucide-react";
import { ICON } from "./icon-sizes";
import { defaultPrefs, type AccessibilityPrefs } from "../lib/accessibility-prefs";

const SWITCHES: { key: keyof AccessibilityPrefs; label: string; hint: string }[] = [
  { key: "highContrast", label: "High contrast", hint: "Stronger text, borders and focus outlines." },
  { key: "largeText", label: "Larger text", hint: "Scales the type on desktop windows by 25%." },
  { key: "reducedMotion", label: "Reduce motion", hint: "Turns off window and hover animations." },
];

export default function AccessibilityPanel({
  prefs,
  onChange,
}: {
  prefs: AccessibilityPrefs;
  onChange: (next: AccessibilityPrefs) => void;
}) {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const firstSwitchRef = useRef<HTMLButtonElement>(null);
  const wrapperRef = useRef<HTMLSpanElement>(null);
  const titleId = useId();

  const close = (returnFocus: boolean) => {
    setOpen(false);
    if (returnFocus) buttonRef.current?.focus();
  };

  useEffect(() => {
    if (!open) return;
    firstSwitchRef.current?.focus();
    const onPointerDown = (event: PointerEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) close(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  return (
    <span className="a11y-panel" ref={wrapperRef}>
      <button
        ref={buttonRef}
        type="button"
        className="a11y-panel__toggle"
        aria-expanded={open}
        aria-controls="desktop-a11y-dialog"
        aria-label="Accessibility settings"
        onClick={() => (open ? close(true) : setOpen(true))}
      >
        <Accessibility size={ICON.sm} aria-hidden="true" />
      </button>
      {open && (
        <div
          id="desktop-a11y-dialog"
          ref={dialogRef}
          className="a11y-panel__dialog"
          role="dialog"
          aria-labelledby={titleId}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              // Escape closes this panel only, not the window behind it.
              event.stopPropagation();
              close(true);
            }
          }}
        >
          <h2 id={titleId} className="a11y-panel__title">Accessibility</h2>
          <p className="a11y-panel__note">Your choices are saved on this device.</p>
          <ul className="a11y-panel__list">
            {SWITCHES.map((item, index) => {
              const checked = prefs[item.key];
              return (
                <li key={item.key}>
                  <button
                    ref={index === 0 ? firstSwitchRef : undefined}
                    type="button"
                    role="switch"
                    aria-checked={checked}
                    aria-describedby={`${titleId}-${item.key}`}
                    className="a11y-switch"
                    onClick={() => onChange({ ...prefs, [item.key]: !checked })}
                  >
                    <span className="a11y-switch__text">
                      <span className="a11y-switch__label">{item.label}</span>
                      <span id={`${titleId}-${item.key}`} className="a11y-switch__hint">{item.hint}</span>
                    </span>
                    <span className="a11y-switch__track" aria-hidden="true"><span /></span>
                  </button>
                </li>
              );
            })}
          </ul>
          <button
            type="button"
            className="a11y-panel__reset"
            onClick={() => onChange(defaultPrefs())}
          >
            Reset to defaults
          </button>
        </div>
      )}
    </span>
  );
}
