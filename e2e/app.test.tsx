import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { StrictMode } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { App } from '../src/components/app/app';
import { defaultArticleState } from '../src/constants/articleProps';

import type { UserEvent } from '@testing-library/user-event';

const openPanel = async (user: UserEvent): Promise<void> => {
  await user.click(
    screen.getByRole('button', { name: 'Открыть/Закрыть форму параметров статьи' })
  );
};

const selectOption = async (
  user: UserEvent,
  title: string,
  value: string
): Promise<void> => {
  const field = screen.getByText(title, { exact: true }).parentElement;
  if (!field) throw new Error('Поле настроек не найдено');
  await user.click(within(field).getByRole('button'));
  await user.click(
    within(screen.getByTestId('selectDropdown')).getByText(value, { exact: true })
  );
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
    expect(screen.getByRole('form', { name: 'Настройки статьи' })).toBeInTheDocument();
    await user.click(
      screen.getByRole('button', { name: 'Открыть/Закрыть форму параметров статьи' })
    );
    await openPanel(user);
    await user.click(
      screen.getByRole('heading', { name: 'Портрет Западной Швейцарии' })
    );
    expect(
      screen.queryByRole('form', { name: 'Настройки статьи' })
    ).not.toBeInTheDocument();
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
    expect(screen.getByRole('button', { name: 'Merriweather' })).toBeInTheDocument();
    expectDefaults();
    await user.click(screen.getByRole('button', { name: 'Применить' }));
    await user.click(document.body);
    await openPanel(user);
    expect(screen.getByRole('button', { name: 'Merriweather' })).toBeInTheDocument();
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
    expect(screen.getByRole('button', { name: 'Open Sans' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Черный' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Белый' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Широкий' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: '18px' })).toBeChecked();
    expect(screen.getByRole('radio', { name: '38px' })).not.toBeChecked();
    await user.click(document.body);
    await openPanel(user);
    expect(screen.getByRole('radio', { name: '18px' })).toBeChecked();
  });

  it('сохраняет исходную обработку Enter у Select', async () => {
    const user = userEvent.setup();
    render(<App />);
    await openPanel(user);
    screen.getByRole('button', { name: 'Open Sans' }).focus();
    await user.keyboard('{Enter}');
    expect(screen.getByTestId('selectDropdown')).toBeInTheDocument();
    screen.getByTestId('select-option-Ubuntu').focus();
    await user.keyboard('{Enter}');
    expect(screen.queryByTestId('selectDropdown')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Ubuntu' })).toBeInTheDocument();
    expectDefaults();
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

  it('закрывает раскрытый Select по клику вне списка и удаляет слушатель', async () => {
    const user = userEvent.setup();
    const addListener = vi.spyOn(window, 'addEventListener');
    const removeListener = vi.spyOn(window, 'removeEventListener');
    render(<App />);
    await openPanel(user);
    await user.click(screen.getByRole('button', { name: 'Open Sans' }));
    expect(screen.getByTestId('selectDropdown')).toBeInTheDocument();
    await user.click(screen.getByRole('heading', { name: 'Задайте параметры' }));
    expect(screen.queryByTestId('selectDropdown')).not.toBeInTheDocument();
    expect(screen.getByRole('form', { name: 'Настройки статьи' })).toBeInTheDocument();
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
        screen.getByRole('button', { name: 'Открыть/Закрыть форму параметров статьи' })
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
