'use client';

import {
  symbol,
  symbolCircle,
  symbolDiamond,
  symbolSquare,
  symbolTriangle,
  type SymbolType,
} from 'd3-shape';

import { DOT_RADIUS, RING_WIDTH } from './marks.js';
import type { CartesianChartMarkerSymbol } from './types.js';

/** The area of a scatter's mark, whatever its shape, so no shape weighs more than another. */
const SYMBOL_AREA = Math.PI * (DOT_RADIUS + RING_WIDTH / 2) ** 2;

const SYMBOLS: Readonly<Record<CartesianChartMarkerSymbol, SymbolType>> = {
  circle: symbolCircle,
  diamond: symbolDiamond,
  square: symbolSquare,
  triangle: symbolTriangle,
  'triangle-down': symbolTriangle,
};

/** A scatter's mark, drawn around the origin. */
export const symbolPath = (shape: CartesianChartMarkerSymbol) =>
  symbol(SYMBOLS[shape], SYMBOL_AREA)() ?? '';

/** The turn that stands a triangle on its point. */
export const symbolTurn = (shape: CartesianChartMarkerSymbol) =>
  shape === 'triangle-down' ? 'rotate(180)' : '';
