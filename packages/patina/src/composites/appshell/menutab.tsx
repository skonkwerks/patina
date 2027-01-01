'use client';

import { IconMenu2 } from '@tabler/icons-react';
import { type ReactNode, use, useState } from 'react';
import {
  Button as AriaButton,
  DialogTrigger,
  useLocale,
} from 'react-aria-components';

import { useMessages } from '../../internal/messages.js';
import { SidebarRouteContext } from '../../internal/sidebarplacement.js';
import { sidebarTabsStyles, sidebarTabStyles } from '../sidebar/index.js';
import MenuSheet from './menusheet.js';

type MenuTabProps = {
  /** The tab's word and the menu's title, such as "Menu". */
  label: string;
  /** The name of the menu's close control, such as "Close". */
  closeLabel: string;
  /** The sidebar, which the menu shows whole. */
  children: ReactNode;
};

/**
 * The Menu button, last in the bottom bar, and the menu it opens as a sheet. The menu is open only
 * while the page shown is the one it was opened on: it keeps that page, and once the page shown is
 * another (a link in it followed, or the browser's Back) it is closed, its state following the page
 * as it renders, with no effect. Choosing the page already shown closes it at once (`MenuSheet`).
 * The trigger ties the menu to the button: the button says it opens the menu and whether it is
 * open, and takes the focus back when the menu closes, even after a tap. The button is marked while
 * the menu is open, and while the page shown is one no link of the bar leads to (the bar's own CSS:
 * no link in it marked current), by the bar's mark and, in words, "current page" after its name.
 * Taken away with the bar when the window widens, it forgets that the menu was open.
 */
const C = ({ label, closeLabel, children }: MenuTabProps) => {
  const shownRoute = use(SidebarRouteContext);
  const [openedOn, setOpenedOn] = useState<{
    route: string | undefined;
  } | null>(null);
  if (openedOn !== null && openedOn.route !== shownRoute) {
    setOpenedOn(null);
  }
  const isOpen = openedOn !== null && openedOn.route === shownRoute;
  const changeOpen = (next: boolean) => {
    setOpenedOn(next ? { route: shownRoute } : null);
  };
  const tabs = sidebarTabsStyles();
  const words = useMessages().appShell;
  const { locale } = useLocale();
  // The mark's words after the button's own, joined as the bar's links join their name and marks:
  // in the locale's list form ("Menu, current page" in English), of which the span holds all but
  // the visible word.
  const markWords = new Intl.ListFormat(locale, {
    type: 'unit',
    style: 'short',
  })
    .formatToParts([label, words.menuCurrentText])
    .slice(1)
    .map((part) => part.value)
    .join('');
  return (
    <DialogTrigger isOpen={isOpen} onOpenChange={changeOpen}>
      <AriaButton
        className={({ isFocusVisible }) =>
          sidebarTabStyles({ isFocusVisible, isCurrent: isOpen, isMenu: true })
        }
      >
        <span className={tabs.icon()}>
          <IconMenu2 aria-hidden />
        </span>
        <span className={tabs.label()}>{label}</span>
        {/* The mark in words, while no link of the bar is the current page: the bar's CSS shows it
          then, and assistive technology reads only what is shown ("Menu, current page"). */}
        <span className='sr-only hidden group-not-has-[a[aria-current]]/tabs:inline'>
          {markWords}
        </span>
      </AriaButton>
      <MenuSheet
        isOpen={isOpen}
        onOpenChange={changeOpen}
        label={label}
        closeLabel={closeLabel}
      >
        {children}
      </MenuSheet>
    </DialogTrigger>
  );
};

C.displayName = 'MenuTab';
export default C;
