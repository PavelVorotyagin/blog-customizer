import { clsx } from 'clsx';
import { useId, useState, useRef } from 'react';
import arrowDown from 'src/images/arrow-down.svg';
import { Text } from 'src/ui/text';

import { isFontFamilyClass } from './helpers/isFontFamilyClass';
import { useOutsideClickClose } from './hooks/useOutsideClickClose';
import { Option } from './Option';

import type { FocusEventHandler, KeyboardEventHandler } from 'react';
import type { OptionType } from 'src/constants/articleProps';

import styles from './Select.module.scss';

type SelectProps = {
  selected: OptionType | null;
  options: OptionType[];
  placeholder?: string;
  onChange?: (selected: OptionType) => void;
  onClose?: () => void;
  title?: string;
};

export const Select = (props: SelectProps): React.JSX.Element => {
  const { options, placeholder, selected, onChange, onClose, title } = props;
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const placeholderRef = useRef<HTMLButtonElement>(null);
  const listId = useId();
  const optionClassName = selected?.optionClassName ?? '';

  useOutsideClickClose({
    isOpen,
    rootRef,
    onClose,
    onChange: setIsOpen,
  });

  const handleOptionClick = (option: OptionType): void => {
    setIsOpen(false);
    onChange?.(option);
    placeholderRef.current?.focus();
  };
  const handlePlaceHolderClick = (): void => {
    setIsOpen((isOpen) => !isOpen);
  };

  const handleBlur: FocusEventHandler<HTMLDivElement> = (event) => {
    if (isOpen && !event.currentTarget.contains(event.relatedTarget)) {
      setIsOpen(false);
      onClose?.();
    }
  };

  const handleKeyDown: KeyboardEventHandler<HTMLDivElement> = (event) => {
    if (isOpen && event.key === 'Escape') {
      event.stopPropagation();
      setIsOpen(false);
      onClose?.();
      placeholderRef.current?.focus();
    }
  };

  return (
    <div className={styles.container}>
      {title && (
        <>
          <Text size={12} weight={800} uppercase>
            {title}
          </Text>
        </>
      )}
      <div
        className={styles.selectWrapper}
        ref={rootRef}
        data-is-active={isOpen}
        data-testid="selectWrapper"
        onKeyDown={handleKeyDown}
        onBlur={handleBlur}
      >
        <img src={arrowDown} alt="иконка стрелочки" className={styles.arrow} />
        <button
          type="button"
          className={clsx(
            styles.placeholder,
            (styles as Record<string, string>)[optionClassName]
          )}
          data-selected={!!selected?.value}
          onClick={handlePlaceHolderClick}
          aria-label={`${title ? `${title}: ` : ''}${selected?.title ?? placeholder ?? 'Выберите значение'}`}
          aria-expanded={isOpen}
          aria-haspopup="listbox"
          aria-controls={isOpen ? listId : undefined}
          ref={placeholderRef}
        >
          <Text
            family={
              isFontFamilyClass(selected?.className) ? selected?.className : undefined
            }
          >
            {selected?.title ?? placeholder}
          </Text>
        </button>
        {isOpen && (
          <ul
            id={listId}
            className={styles.select}
            role="listbox"
            aria-label={title}
            data-testid="selectDropdown"
          >
            {options
              .filter((option) => selected?.value !== option.value)
              .map((option) => (
                <Option
                  key={option.value}
                  option={option}
                  onClick={() => handleOptionClick(option)}
                />
              ))}
          </ul>
        )}
      </div>
    </div>
  );
};
