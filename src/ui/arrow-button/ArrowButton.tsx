import { clsx } from 'clsx';
import arrow from 'src/images/arrow.svg';

import styles from './ArrowButton.module.scss';

/** Функция для обработки открытия/закрытия формы */
export type OnClick = () => void;

type ArrowButtonProps = {
  isOpen: boolean;
  onClick: OnClick;
  controlsId?: string;
};

export const ArrowButton = ({
  isOpen,
  onClick,
  controlsId,
}: ArrowButtonProps): React.JSX.Element => {
  return (
    <button
      type="button"
      aria-label={
        isOpen ? 'Закрыть форму параметров статьи' : 'Открыть форму параметров статьи'
      }
      aria-expanded={isOpen}
      aria-controls={controlsId}
      className={clsx(styles.container, { [styles.container_open]: isOpen })}
      onClick={onClick}
    >
      <img
        src={arrow}
        alt=""
        className={clsx(styles.arrow, { [styles.arrow_open]: isOpen })}
      />
    </button>
  );
};
