'use client';

import { IconChevronRight } from '@tabler/icons-react';
import { useId } from 'react';
import {
  Button as AriaButton,
  Disclosure,
  DisclosurePanel,
} from 'react-aria-components';

import type { cartesianChartStyles } from './styles.js';
import type { CartesianChartTooltipPoint } from './types.js';

type SubItemsProps = Readonly<{
  items: NonNullable<CartesianChartTooltipPoint['subItems']>;
  isExpandable: boolean;
  /** The words of the control that opens the parts, "Details", and the row's name, said after. */
  label: string;
  nameId: string;
  styles: ReturnType<typeof cartesianChartStyles>;
}>;

/**
 * The parts of a tooltip row's value, under it: each its name and value. When the row is
 * expandable they stand behind a control, closed at first, which can be pressed once the tooltip
 * is pinned.
 */
export const SubItems = ({
  items,
  isExpandable,
  label,
  nameId,
  styles,
}: SubItemsProps) => {
  const controlId = useId();
  const list = (
    <ul className={styles.subItems()}>
      {items.map(({ id, key, value }) => (
        <li key={id} className={styles.subItem()}>
          <span className={styles.tooltipName()}>{key}</span>{' '}
          <span className={styles.subItemValue()}>{value}</span>
        </li>
      ))}
    </ul>
  );
  if (!isExpandable) {
    return list;
  }
  return (
    <Disclosure className={styles.subItemsDisclosure()}>
      <AriaButton
        slot='trigger'
        id={controlId}
        aria-labelledby={`${controlId} ${nameId}`}
        className={styles.subItemsTrigger()}
      >
        <IconChevronRight aria-hidden className={styles.subItemsChevron()} />
        {label}
      </AriaButton>
      <DisclosurePanel>{list}</DisclosurePanel>
    </Disclosure>
  );
};
