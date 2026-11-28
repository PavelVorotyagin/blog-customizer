import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { StrictMode } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { App } from '../src/components/app/app';
import { defaultArticleState } from '../src/constants/articleProps';

import type { UserEvent } from '@testing-library/user-event';

const openPanel = async (user: UserEvent): Promise<void> => {
  await user.click(
    screen.getByRole('button', { name: 'Открыть форму параметров статьи' })
  );
};

const selectOption = async (
  user: UserEvent,
  title: string,
  value: string
): Promise<void> => {
  await user.click(screen.getByRole('button', { name: new RegExp(`^${title}:`) }));
  await user.click(screen.getByRole('option', { name: value }));
};

const expectDefaults = (): void => {
  const main = screen.getByRole('main');
  expect(main.style.getPropertyValue('--font-family')).toBe(
    defaultArticleState.fontFamilyOption.value
  );
  expect(main.style.getPropertyValue('--font-size')).toBe(
    defaultArticleState.fontSizeOption.value
  );
  expect(main.style.getPropertyValue('--font-color')).toBe(
    defaultArticleState.fontColor.value
  );
  expect(main.style.getPropertyValue('--bg-color')).toBe(
    defaultArticleState.backgroundColor.value
  );
  expect(main.style.getPropertyValue('--container-width')).toBe(
    defaultArticleState.contentWidth.value
  );
};

describe('Настройки статьи', () => {
  it('открывает и закрывает панель стрелкой и кликом снаружи', async () => {
    const user = userEvent.setup();
    render(<App />);
    expectDefaults();
    expect(
      screen.queryByRole('form', { name: 'Настройки статьи' })
    ).not.toBeInTheDocument();
    await openPanel(user);
    expect(screen.getByRole('form', { name: 'Настройки статьи' })).toBeInTheDocument();
    await user.click(screen.getByRole('heading', { name: 'Задайте параметры' }));
    expect(
      screen.getByRole('button', { name: 'Закрыть форму параметров статьи' })
    ).toHaveAttribute('aria-expanded', 'true');
    await user.click(
      screen.getByRole('button', { name: 'Закрыть форму параметров статьи' })
    );
    await openPanel(user);
    await user.click(
      screen.getByRole('heading', { name: 'Портрет Западной Швейцарии' })
    );
    expect(
      screen.getByRole('button', { name: 'Открыть форму параметров статьи' })
    ).toHaveAttribute('aria-expanded', 'false');
  });

  it('применяет все пять настроек только после отправки формы', async () => {
    const user = userEvent.setup();
    render(<App />);
    await openPanel(user);
    await selectOption(user, 'Шрифт', 'Ubuntu');
    await user.click(screen.getByRole('radio', { name: '25px' }));
    await selectOption(user, 'Цвет шрифта', 'Фиолетовый');
    await selectOption(user, 'Цвет фона', 'Розовый');
    await selectOption(user, 'Ширина контента', 'Узкий');
    expectDefaults();
    await user.click(screen.getByRole('button', { name: 'Применить' }));
    const main = screen.getByRole('main');
    expect(main.style.getPropertyValue('--font-family')).toBe('Ubuntu');
    expect(main.style.getPropertyValue('--font-size')).toBe('25px');
    expect(main.style.getPropertyValue('--font-color')).toBe('#5F0DEE');
    expect(main.style.getPropertyValue('--bg-color')).toBe('#FEAFE8');
    expect(main.style.getPropertyValue('--container-width')).toBe('948px');
  });

  it('сохраняет черновик и применённые настройки при закрытии панели', async () => {
    const user = userEvent.setup();
    render(<App />);
    await openPanel(user);
    await selectOption(user, 'Шрифт', 'Merriweather');
    await user.click(document.body);
    await openPanel(user);
    expect(
      screen.getByRole('button', { name: 'Шрифт: Merriweather' })
    ).toBeInTheDocument();
    expectDefaults();
    await user.click(screen.getByRole('button', { name: 'Применить' }));
    await user.click(document.body);
    await openPanel(user);
    expect(
      screen.getByRole('button', { name: 'Шрифт: Merriweather' })
    ).toBeInTheDocument();
    expect(screen.getByRole('main').style.getPropertyValue('--font-family')).toBe(
      'Merriweather'
    );
  });

  it('сбрасывает все поля и статью к исходным значениям', async () => {
    const user = userEvent.setup();
    render(<App />);
    await openPanel(user);
    await selectOption(user, 'Шрифт', 'Days One');
    await user.click(screen.getByRole('radio', { name: '38px' }));
    await selectOption(user, 'Цвет шрифта', 'Белый');
    await selectOption(user, 'Цвет фона', 'Черный');
    await selectOption(user, 'Ширина контента', 'Узкий');
    await user.click(screen.getByRole('button', { name: 'Применить' }));
    await selectOption(user, 'Шрифт', 'Ubuntu');
    await user.click(screen.getByRole('button', { name: 'Сбросить' }));
    expectDefaults();
    expect(screen.getByRole('button', { name: 'Шрифт: Open Sans' })).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Цвет шрифта: Черный' })
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Цвет фона: Белый' })).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Ширина контента: Широкий' })
    ).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: '18px' })).toBeChecked();
    expect(screen.getByRole('radio', { name: '38px' })).not.toBeChecked();
    await user.click(document.body);
    await openPanel(user);
    expect(screen.getByRole('radio', { name: '18px' })).toBeChecked();
  });

  it('поддерживает клавиатуру и закрывает сначала список, затем панель', async () => {
    const user = userEvent.setup();
    render(<App />);
    screen.getByRole('button', { name: 'Открыть форму параметров статьи' }).focus();
    await user.keyboard('{Enter}');
    const fontButton = screen.getByRole('button', { name: 'Шрифт: Open Sans' });
    fontButton.focus();
    await user.keyboard(' ');
    expect(screen.getByRole('listbox', { name: 'Шрифт' })).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(screen.getByRole('form', { name: 'Настройки статьи' })).toBeInTheDocument();
    await user.keyboard('{Enter}');
    screen.getByRole('option', { name: 'Ubuntu' }).focus();
    await user.keyboard('{Enter}');
    expect(screen.getByRole('button', { name: 'Шрифт: Ubuntu' })).toHaveFocus();
    expectDefaults();
    await user.keyboard('{Escape}');
    expect(
      screen.getByRole('button', { name: 'Открыть форму параметров статьи' })
    ).toHaveFocus();
  });

  it('меняет выбранную радиокнопку с клавиатуры', async () => {
    const user = userEvent.setup();
    render(<App />);
    await openPanel(user);
    screen.getByRole('radio', { name: '18px' }).focus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('radio', { name: '25px' })).toBeChecked();
    expectDefaults();
  });

  it('закрывает список и удаляет его слушатель при уходе фокуса из формы', async () => {
    const user = userEvent.setup();
    const addListener = vi.spyOn(window, 'addEventListener');
    const removeListener = vi.spyOn(window, 'removeEventListener');
    render(<App />);
    await openPanel(user);
    await user.click(screen.getByRole('button', { name: 'Шрифт: Open Sans' }));
    expect(screen.getByRole('listbox', { name: 'Шрифт' })).toBeInTheDocument();
    act(() => {
      screen.getByRole('button', { name: 'Закрыть форму параметров статьи' }).focus();
    });
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Закрыть форму параметров статьи' })
    ).toHaveFocus();
    await user.keyboard('{Enter}');
    await user.keyboard('{Enter}');
    expect(screen.getByRole('form', { name: 'Настройки статьи' })).toBeInTheDocument();
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();

    const added = addListener.mock.calls.filter(([type]) => type === 'mousedown');
    const removed = removeListener.mock.calls.filter(([type]) => type === 'mousedown');
    expect(added).toHaveLength(1);
    expect(removed).toHaveLength(1);
    expect(removed[0][1]).toBe(added[0][1]);
  });

  it('удаляет обработчики при закрытии и размонтировании без дублирования', async () => {
    const user = userEvent.setup();
    const addListener = vi.spyOn(document, 'addEventListener');
    const removeListener = vi.spyOn(document, 'removeEventListener');
    const { unmount } = render(
      <StrictMode>
        <App />
      </StrictMode>
    );
    expect(
      addListener.mock.calls.filter(([type]) => type === 'pointerdown')
    ).toHaveLength(0);

    for (let cycle = 0; cycle < 3; cycle += 1) {
      await openPanel(user);
      await user.click(
        screen.getByRole('button', { name: 'Закрыть форму параметров статьи' })
      );
    }

    await openPanel(user);
    unmount();
    const added = addListener.mock.calls.filter(([type]) => type === 'pointerdown');
    const removed = removeListener.mock.calls.filter(([type]) => type === 'pointerdown');
    expect(added).toHaveLength(4);
    expect(removed).toHaveLength(4);
    for (const [index, [, listener]] of added.entries()) {
      expect(removed[index][1]).toBe(listener);
    }
  });

  it('отправка и сброс формы не перезагружают страницу', async () => {
    const user = userEvent.setup();
    render(<App />);
    await openPanel(user);
    const form = screen.getByRole('form', { name: 'Настройки статьи' });
    expect(fireEvent.submit(form)).toBe(false);
    expect(fireEvent.reset(form)).toBe(false);
  });
});
