import { useEffect } from 'react';

import type { RefObject } from 'react';

type UseSidebarCloseOptions = {
  isSidebarOpen: boolean;
  panelRef: RefObject<HTMLDivElement | null>;
  onClose: (isOpen: boolean) => void;
};

export const useSidebarClose = ({
  isSidebarOpen,
  panelRef,
  onClose,
}: UseSidebarCloseOptions): void => {
  useEffect(() => {
    if (!isSidebarOpen) return;

    const handleOutsidePointerDown = (event: PointerEvent): void => {
      if (event.target instanceof Node && !panelRef.current?.contains(event.target)) {
        onClose(false);
      }
    };

    document.addEventListener('pointerdown', handleOutsidePointerDown);

    return (): void => {
      document.removeEventListener('pointerdown', handleOutsidePointerDown);
    };
  }, [isSidebarOpen, panelRef, onClose]);
};
