import React, { useCallback, useState } from 'react';
import styles from '../styles/ChatInput.module.css';
import { Send } from 'lucide-react';

interface ChatInputProps {
  value?: string;
  placeholder?: string;
  disabled?: boolean;
  onChange?: (value: string) => void;
  onSend: (value: string) => void;
  autoFocus?: boolean;
}

export default function ChatInput({
  value,
  placeholder = 'Tell me about your dream trip...',
  disabled = false,
  onChange,
  onSend,
  autoFocus = false,
}: ChatInputProps) {
  const [internalValue, setInternalValue] = useState<string>('');
  const inputValue = value !== undefined ? value : internalValue;

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const next = e.target.value;
      if (onChange) {
        onChange(next);
      } else {
        setInternalValue(next);
      }
    },
    [onChange]
  );

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      const trimmed = inputValue.trim();
      if (!trimmed || disabled) return;
      onSend(trimmed);
      if (onChange) {
        onChange('');
      } else {
        setInternalValue('');
      }
    },
    [inputValue, disabled, onSend, onChange]
  );

  return (
    <form className={styles.container} onSubmit={handleSubmit} role="search">
      <input
        type="text"
        className={styles.input}
        value={inputValue}
        onChange={handleChange}
        placeholder={placeholder}
        disabled={disabled}
        autoFocus={autoFocus}
        aria-label="Chat message"
      />
      <button
        type="submit"
        className={styles.sendButton}
        disabled={disabled || !inputValue.trim()}
        aria-label="Send message"
      >
        <Send size={18} color="#ffffff" />
      </button>
    </form>
  );
}


