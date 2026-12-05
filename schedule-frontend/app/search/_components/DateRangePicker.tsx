
"use client";

import { useEffect, useId, useRef, useState } from "react";
import { DayPicker, type DateRange } from "react-day-picker";
import { format, parseISO } from "date-fns";
import { ru } from "date-fns/locale";

import "react-day-picker/style.css";
import styles from "./DateRangePicker.module.css";

type DateRangePickerProps = {
  label: string;
  fromName: string;
  toName: string;
  initialFrom?: string;
  initialTo?: string;
};

export default function DateRangePicker({
  label,
  fromName,
  toName,
  initialFrom = "",
  initialTo = "",
}: DateRangePickerProps) {
  const [range, setRange] = useState<DateRange | undefined>(
    initialFrom || initialTo
      ? {
          from: initialFrom ? parseISO(initialFrom) : undefined,
          to: initialTo ? parseISO(initialTo) : undefined,
        }
      : undefined
  );

  const [isOpen, setIsOpen] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const id = useId();
  const calendarId = `${id}-calendar`;

  const from = range?.from
    ? format(range.from, "yyyy-MM-dd")
    : "";

  const to = range?.to
    ? format(range.to, "yyyy-MM-dd")
    : "";

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && isOpen) {
        setIsOpen(false);
        buttonRef.current?.focus();
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  function getDisplayValue() {
    if (range?.from && range?.to) {
      return (
        `${format(range.from, "dd.MM.yyyy")} — ` +
        `${format(range.to, "dd.MM.yyyy")}`
      );
    }

    if (range?.from) {
      return `С ${format(range.from, "dd.MM.yyyy")}`;
    }

    if (range?.to) {
      return `По ${format(range.to, "dd.MM.yyyy")}`;
    }

    return "Выберите период";
  }

  function handleClear() {
    setRange(undefined);
  }

  function handleApply() {
    setIsOpen(false);
    buttonRef.current?.focus();
  }

  return (
    <div ref={containerRef} className={styles.container}>
      <label htmlFor={id} className={styles.label}>
        {label}
      </label>

      <button
        ref={buttonRef}
        id={id}
        type="button"
        className={styles.trigger}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        aria-controls={calendarId}
        onClick={() => setIsOpen((previous) => !previous)}
      >
        <span
          className={
            range?.from || range?.to
              ? styles.value
              : styles.placeholder
          }
        >
          {getDisplayValue()}
        </span>

        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="3" y="5" width="18" height="16" rx="2" />
          <path d="M16 3v4M8 3v4M3 10h18" />
        </svg>
      </button>

      <input type="hidden" name={fromName} value={from} />
      <input type="hidden" name={toName} value={to} />

      {isOpen && (
        <div
          id={calendarId}
          className={styles.dropdown}
          role="dialog"
          aria-label={label}
        >
          <DayPicker
            mode="range"
            locale={ru}
            weekStartsOn={1}
            selected={range}
            onSelect={setRange}
            defaultMonth={range?.from ?? range?.to}
            numberOfMonths={1}
            resetOnSelect
            showOutsideDays
          />

          <div className={styles.summary}>
            <span>Выбранный период</span>
            <strong>{getDisplayValue()}</strong>
          </div>

          <div className={styles.actions}>
            <button
              type="button"
              className={styles.clearButton}
              onClick={handleClear}
            >
              Сбросить
            </button>

            <button
              type="button"
              className={styles.applyButton}
              onClick={handleApply}
            >
              Применить
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
