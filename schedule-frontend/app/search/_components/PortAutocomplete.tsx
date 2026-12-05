"use client";

import { useEffect, useId, useRef, useState } from "react";

import type { PortOption, PortsResponse } from "../../../lib/api";
import { getPortFullName } from "../../../data/ports";

import styles from "./PortAutocomplete.module.css";

type PortAutocompleteProps = {
  id: string;
  name: string;
  label: string;
  initialCode?: string;
  onSelect?: (code: string) => void;
};

export default function PortAutocomplete({
  id,
  name,
  label,
  initialCode = "",
  onSelect,
}: PortAutocompleteProps) {
  const [query, setQuery] = useState(initialCode);
  const [selectedCode, setSelectedCode] = useState(initialCode);

  const [ports, setPorts] = useState<PortOption[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [activeIndex, setActiveIndex] = useState(-1);

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listId = useId();
  const [previousInitialCode, setPreviousInitialCode] = useState(initialCode);

  if (previousInitialCode !== initialCode) {
    setPreviousInitialCode(initialCode);

    if (initialCode !== selectedCode) {
      setSelectedCode(initialCode);
      setQuery(initialCode);
      setActiveIndex(-1);
      setPorts([]);
      setError("");
      setIsOpen(false);
    }
  }

  useEffect(() => {
    const controller = new AbortController();

    const timeout = setTimeout(async () => {
      setIsLoading(true);
      setError("");

      try {
        const params = new URLSearchParams({
          q: selectedCode || query,
          limit: "20",
        });

        const response = await fetch(`/api/ports?${params.toString()}`, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("Ошибка загрузки портов");
        }

        const data = (await response.json()) as PortsResponse;

        setPorts(data.items);

        // Показываем название выбранного порта
        const selected = data.items.find((port) => port.code === selectedCode);

        if (selected && query === selectedCode) {
          setQuery(getPortFullName(selected.code, selected.name));
        }
      } catch {
        if (!controller.signal.aborted) {
          setPorts([]);
          setError("Не удалось загрузить порты");
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }, 300);

    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [query, selectedCode]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  function handleClear() {
    setQuery("");
    setSelectedCode("");
    setActiveIndex(-1);
    setError("");
    setPorts([]);
    setIsOpen(true);

    onSelect?.("");

    inputRef.current?.focus();
  }

  function handleSelect(port: PortOption) {
    setSelectedCode(port.code);
    setQuery(getPortFullName(port.code, port.name));
    setActiveIndex(-1);
    setIsOpen(false);

    // Передаём выбранный порт родительскому компоненту
    onSelect?.(port.code);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Tab") {
      setIsOpen(false);
      setActiveIndex(-1);
      return;
    }

    if (event.key === "Escape") {
      setIsOpen(false);
      setActiveIndex(-1);
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setIsOpen(true);

      setActiveIndex((previous) => {
        const next = Math.min(previous + 1, ports.length - 1);

        if (next >= 0) {
          document
            .getElementById(`${listId}-${next}`)
            ?.scrollIntoView({ block: "nearest" });
        }

        return next;
      });

      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      setIsOpen(true);

      setActiveIndex((previous) => {
        const next = Math.max(previous - 1, 0);

        document
          .getElementById(`${listId}-${next}`)
          ?.scrollIntoView({ block: "nearest" });

        return next;
      });

      return;
    }

    if (
      event.key === "Enter" &&
      isOpen &&
      activeIndex >= 0 &&
      ports[activeIndex]
    ) {
      event.preventDefault();
      handleSelect(ports[activeIndex]);
    }
  }

  return (
    <div ref={containerRef} className={styles.container}>
      <label htmlFor={id}>{label}</label>

      <div className={styles.inputWrapper}>
        <input
          ref={inputRef}
          id={id}
          className={styles.input}
          type="text"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={isOpen}
          aria-controls={listId}
          aria-activedescendant={
            activeIndex >= 0 ? `${listId}-${activeIndex}` : undefined
          }
          value={query}
          placeholder="Введите порт или код"
          autoComplete="off"
          required
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          onChange={(event) => {
            setQuery(event.target.value);
            setSelectedCode("");
            setActiveIndex(-1);
            setIsOpen(true);

            onSelect?.("");
          }}
        />

        {query && (
          <button
            type="button"
            className={styles.clearButton}
            onClick={handleClear}
            aria-label={`Очистить поле «${label}»`}
            title="Очистить поле"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M6 6L18 18M18 6L6 18" />
            </svg>
          </button>
        )}
      </div>

      <input type="hidden" name={name} value={selectedCode} />

      {isOpen && (
        <div id={listId} className={styles.dropdown} role="listbox">
          {isLoading && <p className={styles.message}>Поиск...</p>}

          {error && (
            <p className={`${styles.message} ${styles.error}`}>{error}</p>
          )}

          {!isLoading &&
            !error &&
            ports.map((port, index) => (
              <button
                key={port.code}
                id={`${listId}-${index}`}
                type="button"
                tabIndex={-1}
                role="option"
                aria-selected={index === activeIndex}
                className={`${styles.option} ${
                  index === activeIndex ? styles.optionActive : ""
                }`}
                onMouseEnter={() => setActiveIndex(index)}
                onClick={() => handleSelect(port)}
              >
                {getPortFullName(port.code, port.name)}
              </button>
            ))}

          {!isLoading && !error && ports.length === 0 && (
            <p className={styles.message}>Порты не найдены</p>
          )}
        </div>
      )}
    </div>
  );
}
