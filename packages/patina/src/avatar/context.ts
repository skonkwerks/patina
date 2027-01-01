'use client';

import { createContext } from 'react';

import type { AvatarRadius } from './outline.js';

/**
 * The sizes of an avatar: 24, 32 and 40 pixels.
 */
export type AvatarSize = 'sm' | 'md' | 'lg';

/**
 * An avatar's place in an `AvatarGroup`: the group's size and shape, and how many stand before it.
 */
type AvatarGroupPlace = Readonly<{
  size: AvatarSize;
  radius: AvatarRadius;
  index: number;
}>;

/** Set by `AvatarGroup` around each avatar it shows; none outside a group. */
export const AvatarGroupContext = createContext<AvatarGroupPlace | null>(null);
