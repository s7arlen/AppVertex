import React, { useState, useRef, useEffect } from 'react';

export default function CustomSelect({
  id,
  name,
  value,
  onChange,
  options = [],
  placeholder = 'Select an option',
  className = '',
  required = false,
  hasError = false,
  errorMessage = 'Please select an option.'
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [interacted, setInteracted] = useState(false);
  const wrapperRef = useRef(null);
  const dropdownRef = useRef(null);
  const prevValueRef = useRef(value);
  const userClearedRef = useRef(false);

  const selectedOption = options.find((opt) => opt.value === value);
  const displayLabel = selectedOption ? selectedOption.label : placeholder;
  const isPlaceholder = !selectedOption || selectedOption.value === '';
  const isEmpty = !value || String(value).trim() === '';
  const showError = Boolean(required && isEmpty && (hasError || interacted));
  const errorId = id ? `${id}-error` : name ? `${name}-error` : undefined;
  const listboxId = id ? `${id}-listbox` : name ? `${name}-listbox` : undefined;

  useEffect(() => {
    const wasFilled = prevValueRef.current && String(prevValueRef.current).trim() !== '';
    const nowEmpty = !value || String(value).trim() === '';
    if (wasFilled && nowEmpty && !userClearedRef.current) {
      setInteracted(false);
    }
    userClearedRef.current = false;
    prevValueRef.current = value;
  }, [value]);

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (id) {
        const associatedLabel = e.target.closest?.(`label[for="${id}"]`);
        if (associatedLabel) return;
      }
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setIsOpen((prev) => {
          if (prev && required && isEmpty) {
            setInteracted(true);
          }
          return false;
        });
      }
    };
    document.addEventListener('click', handleOutsideClick);
    return () => document.removeEventListener('click', handleOutsideClick);
  }, [id, required, isEmpty]);

  useEffect(() => {
    if (isOpen && dropdownRef.current) {
      const selectedEl = dropdownRef.current.querySelector('.is-selected');
      if (selectedEl) {
        selectedEl.scrollIntoView({ block: 'nearest' });
      }
    }
  }, [isOpen]);

  const handleKeyDown = (e) => {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      setIsOpen((prev) => !prev);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!isOpen) {
        setIsOpen(true);
      } else {
        const currentIndex = options.findIndex((opt) => opt.value === value);
        const nextIndex = Math.min(options.length - 1, Math.max(0, currentIndex + 1));
        if (options[nextIndex]) {
          onChange({ target: { name, value: options[nextIndex].value } });
        }
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!isOpen) {
        setIsOpen(true);
      } else {
        const currentIndex = options.findIndex((opt) => opt.value === value);
        const prevIndex = Math.max(0, currentIndex - 1);
        if (options[prevIndex]) {
          onChange({ target: { name, value: options[prevIndex].value } });
        }
      }
    } else if (e.key === 'Home') {
      e.preventDefault();
      if (!isOpen) setIsOpen(true);
      if (options[0]) {
        onChange({ target: { name, value: options[0].value } });
      }
    } else if (e.key === 'End') {
      e.preventDefault();
      if (!isOpen) setIsOpen(true);
      if (options.length > 0) {
        onChange({ target: { name, value: options[options.length - 1].value } });
      }
    } else if (e.key === 'Escape' || e.key === 'Tab') {
      if (isOpen && required && isEmpty) {
        setInteracted(true);
      }
      setIsOpen(false);
    }
  };

  const handleSelect = (val) => {
    userClearedRef.current = !val || String(val).trim() === '';
    setInteracted(true);
    onChange({ target: { name, value: val } });
    setIsOpen(false);
  };

  return (
    <div
      ref={wrapperRef}
      className={`custom-select-wrapper ${isOpen ? 'is-open' : ''} ${className}`.trim()}
      style={{ position: 'relative' }}
    >
      {/* Hidden Native Select for FormData and fallback serialization */}
      <select
        id={id ? `${id}-native` : undefined}
        name={name}
        value={value}
        onChange={onChange}
        className="custom-select-hidden"
        style={{
          position: 'absolute',
          opacity: 0,
          pointerEvents: 'none',
          width: '1px',
          height: '1px',
          overflow: 'hidden',
          clip: 'rect(0,0,0,0)',
          whiteSpace: 'nowrap'
        }}
        tabIndex={-1}
        aria-hidden="true"
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>

      {/* Styled Trigger Button */}
      <button
        type="button"
        id={id}
        className={`custom-select-trigger ${showError ? 'is-invalid' : ''}`.trim()}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={listboxId}
        aria-required={required || undefined}
        aria-invalid={showError ? 'true' : undefined}
        aria-describedby={showError && errorId ? errorId : undefined}
        onClick={(e) => {
          e.stopPropagation();
          setIsOpen((prev) => !prev);
        }}
        onKeyDown={handleKeyDown}
      >
        <span className={`custom-select-label ${isPlaceholder ? 'is-placeholder' : ''}`}>
          {displayLabel}
        </span>
        <i className="fa-solid fa-chevron-down custom-select-arrow" aria-hidden="true"></i>
      </button>

      {/* Dropdown Options List */}
      <div
        ref={dropdownRef}
        id={listboxId}
        className="custom-select-dropdown"
        role="listbox"
        hidden={!isOpen}
      >
        {options.map((opt) => {
          const isSelected = opt.value === value;
          return (
            <div
              key={opt.value}
              className={`custom-select-option ${isSelected ? 'is-selected' : ''}`}
              role="option"
              aria-selected={isSelected}
              data-value={opt.value}
              onClick={(e) => {
                e.stopPropagation();
                handleSelect(opt.value);
              }}
            >
              <span>{opt.label}</span>
              <i className="fa-solid fa-check custom-select-check" aria-hidden="true"></i>
            </div>
          );
        })}
      </div>

      {showError && (
        <span id={errorId} className="form-error-msg" role="alert">
          {errorMessage}
        </span>
      )}
    </div>
  );
}
