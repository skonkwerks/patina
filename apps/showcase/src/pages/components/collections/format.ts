import type { StatusTone } from '@skonkwerks/patina';

import type { OrderStatus } from './data.js';

/** An amount in dollars, as the page shows every amount. */
export const money = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});

/** A day, from an ISO date read as UTC, so it is the same day in every time zone. */
export const day = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
});

/** The tone of each order status's chip. */
export const statusTones: Record<OrderStatus, StatusTone> = {
  Delivered: 'success',
  Shipped: 'info',
  Processing: 'neutral',
  Returned: 'warning',
};
