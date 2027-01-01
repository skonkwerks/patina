'use client';

import { type ReactNode, useEffect, useEffectEvent, useRef } from 'react';

import { Dialog, DialogModal } from '../../aria/dialog/index.js';
import { focusPageHeading } from '../../header/index.js';
import { SidebarPlacementContext } from '../../internal/sidebarplacement.js';

type MenuSheetProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  /** The menu's title and name, which its tab carries too, such as "Menu". */
  label: string;
  /** The name of its close control, such as "Close". */
  closeLabel: string;
  /** The sidebar. */
  children: ReactNode;
};

/**
 * The menu on a phone: the whole sidebar in a dialog, which on a phone is a sheet that slides up
 * from the bottom. It closes from its close control, from Escape, when swiped down, once a link
 * followed in it has changed the page (its Menu button is open only on the page it was opened on),
 * when the link chosen is the page already shown, and when the window widens until the sidebar
 * stands beside the page again (the shell takes the bottom bar, and the menu with it, away). React Aria gives the focus back
 * to the Menu tab.
 *
 * Taken away while open, as when the window widens, it gives the focus it held to the page's
 * heading, since the Menu tab it would go back to is gone with it.
 *
 * Effects, because it listens to the menu's clicks and gives the focus, which lie outside React.
 */
const C = ({
  isOpen,
  onOpenChange,
  label,
  closeLabel,
  children,
}: MenuSheetProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const closeFromOutside = useEffectEvent(() => onOpenChange(false));
  useEffect(() => {
    const menu = ref.current;
    if (!isOpen || menu === null) {
      return;
    }
    // The link to the page already shown changes no page, so the menu closes on its click, from
    // the pointer and from Enter alike, once the click is over: closed during it, the menu would
    // take the link away before React Aria routes it, and the browser would load the page anew.
    // (React Aria keeps the click from reaching the document, so it is heard here, around the
    // sidebar.)
    const onClick = (event: MouseEvent) => {
      const link =
        event.target instanceof Element
          ? event.target.closest('a[href]')
          : null;
      if (link?.getAttribute('aria-current') === 'page') {
        setTimeout(closeFromOutside);
      }
    };
    menu.addEventListener('click', onClick);
    return () => menu.removeEventListener('click', onClick);
  }, [isOpen]);
  useEffect(() => {
    if (!isOpen) {
      return;
    }
    const menu = ref.current;
    // Runs when the menu closes and when it is taken away. Closed, it is still in the document
    // while it slides away, and React Aria gives the focus back to the Menu tab; taken away, it is
    // gone, and the focus it held has fallen to the document.
    return () => {
      const focused = document.activeElement;
      if (
        menu?.isConnected === false &&
        (focused === null || focused === document.body)
      ) {
        focusPageHeading();
      }
    };
  }, [isOpen]);
  return (
    <DialogModal isOpen={isOpen} onOpenChange={onOpenChange}>
      <Dialog title={label} closeLabel={closeLabel}>
        <div ref={ref}>
          <SidebarPlacementContext value={{ kind: 'menu' }}>
            {children}
          </SidebarPlacementContext>
        </div>
      </Dialog>
    </DialogModal>
  );
};

C.displayName = 'MenuSheet';
export default C;
