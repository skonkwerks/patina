import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';

import { BUILT_IN_THEMES } from '../composites/themepicker/index.js';
import {
  contrastRatio,
  NON_TEXT_CONTRAST,
  paintedColor,
  TEXT_CONTRAST,
} from './contrast.testing.js';

/** The built-in themes, as `data-patina-theme` names them (`themes/` in the package). */
const THEMES = BUILT_IN_THEMES.map((theme) => theme.id);

/**
 * Every color token a theme sets, each of which it must give. The borders, the tints and the scrim
 * are decorative, with no contrast of their own to reach, so the checks below read only the rest.
 */
const TOKENS = [
  'canvas',
  'canvas-foreground',
  'canvas-foreground-muted',
  'canvas-border',
  'surface',
  'surface-foreground',
  'surface-foreground-muted',
  'surface-hover',
  'surface-border',
  'overlay',
  'overlay-foreground',
  'overlay-foreground-muted',
  'overlay-hover',
  'overlay-border',
  'input',
  'input-foreground',
  'input-placeholder',
  'input-border',
  'input-readonly',
  'input-readonly-foreground',
  'control-border',
  'primary',
  'primary-foreground',
  'primary-hover',
  'neutral',
  'neutral-foreground',
  'neutral-hover',
  'destructive',
  'destructive-foreground',
  'destructive-hover',
  'destructive-tint',
  'info',
  'info-foreground',
  'info-tint',
  'success',
  'success-foreground',
  'success-tint',
  'warning',
  'warning-foreground',
  'warning-tint',
  'error',
  'error-foreground',
  'error-tint',
  'scrim',
  'focus-ring',
] as const;

type Token = (typeof TOKENS)[number];

/** Each text on the fill it is drawn on, as the token contract pairs them: 4.5:1. */
const TEXT_PAIRS: readonly (readonly [Token, Token])[] = [
  ['canvas-foreground', 'canvas'],
  ['canvas-foreground-muted', 'canvas'],
  ['surface-foreground', 'surface'],
  ['surface-foreground', 'surface-hover'],
  ['surface-foreground-muted', 'surface'],
  ['surface-foreground-muted', 'surface-hover'],
  ['overlay-foreground', 'overlay'],
  ['overlay-foreground', 'overlay-hover'],
  ['overlay-foreground-muted', 'overlay'],
  ['overlay-foreground-muted', 'overlay-hover'],
  ['input-foreground', 'input'],
  ['input-placeholder', 'input'],
  ['input-readonly-foreground', 'input-readonly'],
  ['input-placeholder', 'input-readonly'],
  ['primary-foreground', 'primary'],
  ['primary-foreground', 'primary-hover'],
  ['neutral-foreground', 'neutral'],
  ['neutral-foreground', 'neutral-hover'],
  ['destructive-foreground', 'destructive'],
  ['destructive-foreground', 'destructive-hover'],
  ['info-foreground', 'info'],
  ['success-foreground', 'success'],
  ['warning-foreground', 'warning'],
  ['error-foreground', 'error'],
  // An action's or a status's color as text on a layer: a link, a field's error, a status line.
  ...(
    ['primary', 'info', 'success', 'warning', 'error', 'destructive'] as const
  ).flatMap((color) =>
    (['canvas', 'surface', 'overlay'] as const).map(
      (layer) => [color, layer] as const,
    ),
  ),
];

/** The layers a control's edge and the focus ring stand on: 3:1 against each. */
const LAYERS: readonly Token[] = [
  'canvas',
  'surface',
  'surface-hover',
  'overlay',
  'overlay-hover',
  'input',
];

/**
 * A text color no token draws, given to each scope: a probe whose token the theme lacks inherits
 * it, as computed, instead of a color that might pass.
 */
const UNDRAWN = 'rgb(1, 2, 3)';

/**
 * One probe per token: its value where the probe stands (`--patina-clr-*`, which `theme.css` maps
 * the token to, from the nearest theme's light or dark value) as a text color, which the play reads
 * as the browser computes it.
 */
const Probes = () =>
  TOKENS.map((token) => (
    <span
      key={token}
      data-token={token}
      style={{ color: `var(--patina-clr-${token})` }}
    />
  ));

/**
 * Clears every theme value around the themes, so a value a theme lacks, in either mode, is not the
 * one the page around them sets (Storybook's own theme, on <html>) but no value at all, which a
 * probe shows as undrawn.
 */
const CLEARED_TOKENS = `[data-cleared-tokens] { ${TOKENS.flatMap((token) => [
  `--patina-light-${token}: initial;`,
  `--patina-dark-${token}: initial;`,
]).join(' ')} }`;

/** Every theme with another inside it, each pair both ways. */
const PAIRS = THEMES.flatMap((outer) =>
  THEMES.filter((inner) => inner !== outer).map(
    (inner) => [outer, inner] as const,
  ),
);

/**
 * A part of the page in another theme, in each way a page takes one, each drawn as the inner theme
 * on its own draws in the mode the part is in: `light` (a part in the page's light mode),
 * `own-dark` (the part dark itself), `dark-inside` (a dark element in the part) and `dark-page` (a
 * part in the page's dark mode). The pairs run both ways, so which theme's file comes later does
 * not decide.
 */
const Nested = () =>
  PAIRS.map(([outer, inner]) => (
    <div key={`${outer} ${inner}`}>
      <div data-patina-theme={outer}>
        <div
          data-patina-theme={inner}
          data-nested={`${outer} ${inner} light`}
          data-expect={`${inner} light`}
        >
          <Probes />
        </div>
        <div
          data-patina-theme={inner}
          className='dark'
          data-nested={`${outer} ${inner} own-dark`}
          data-expect={`${inner} dark`}
        >
          <Probes />
        </div>
        <div data-patina-theme={inner}>
          <div
            className='dark'
            data-nested={`${outer} ${inner} dark-inside`}
            data-expect={`${inner} dark`}
          >
            <Probes />
          </div>
        </div>
      </div>
      <div data-patina-theme={outer} className='dark'>
        <div
          data-patina-theme={inner}
          data-nested={`${outer} ${inner} dark-page`}
          data-expect={`${inner} dark`}
        >
          <Probes />
        </div>
      </div>
    </div>
  ));

/** Each theme in each mode, as a page takes them: the theme's attribute, and `dark` inside it. */
const Themes = () => (
  <div data-cleared-tokens>
    <style>{CLEARED_TOKENS}</style>
    {THEMES.map((theme) => (
      <div key={theme} data-patina-theme={theme}>
        {(['light', 'dark'] as const).map((mode) => (
          <div
            key={mode}
            data-scope={`${theme} ${mode}`}
            className={mode === 'dark' ? 'dark' : undefined}
            style={{ color: UNDRAWN }}
          >
            <Probes />
          </div>
        ))}
      </div>
    ))}
    <Nested />
  </div>
);

const meta = {
  title: 'Contract/Themes',
  component: Themes,
} satisfies Meta<typeof Themes>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Every built-in theme meets the token contract in both modes: each text reaches 4.5:1 on its fill
 * and its hover, and as an action's or a status's color on a layer; a control's edge and the focus
 * ring reach 3:1 on every layer, and the ring on a selected row (primary at 10% and 12% on the
 * surface). The story's own colors are the themes', not the one Storybook draws in.
 */
export const MeetTheContract: Story = {
  // It draws both modes itself, so it runs in the light run alone (`BOTH_MODES_TAG`).
  tags: ['both-modes'],
  play: async ({ canvasElement }) => {
    const scopes = [
      ...canvasElement.querySelectorAll<HTMLElement>('[data-scope]'),
    ];
    await expect(scopes).toHaveLength(THEMES.length * 2);
    for (const scope of scopes) {
      const name = scope.dataset.scope ?? '';
      // Each token as painted, so a value given as `color-mix()` reads as the color it draws.
      const color = (token: Token) => {
        const probe = scope.querySelector<HTMLElement>(
          `[data-token="${token}"]`,
        );
        if (probe === null) {
          throw new Error(`${name}: no probe for ${token}`);
        }
        return paintedColor(getComputedStyle(probe).color);
      };
      // A token the theme lacks inherits the scope's undrawn color; each must be the theme's own.
      for (const token of TOKENS) {
        await expect(color(token), `${name}: ${token}`).not.toBe(UNDRAWN);
      }
      for (const [text, fill] of TEXT_PAIRS) {
        await expect(
          contrastRatio(color(text), color(fill)),
          `${name}: ${text} on ${fill}`,
        ).toBeGreaterThanOrEqual(TEXT_CONTRAST);
      }
      for (const layer of LAYERS) {
        for (const edge of ['control-border', 'focus-ring'] as const) {
          await expect(
            contrastRatio(color(edge), color(layer)),
            `${name}: ${edge} on ${layer}`,
          ).toBeGreaterThanOrEqual(NON_TEXT_CONTRAST);
        }
      }
      for (const share of [0.1, 0.12]) {
        const selected = paintedColor(
          color('surface'),
          `color-mix(in srgb, ${color('primary')} ${String(share * 100)}%, transparent)`,
        );
        await expect(
          contrastRatio(color('focus-ring'), selected),
          `${name}: focus-ring on primary at ${String(share * 100)}%`,
        ).toBeGreaterThanOrEqual(NON_TEXT_CONTRAST);
      }
    }
  },
};

/** Every rule in `rules`, and in the rules inside them (a layer's, a media query's). */
const allRules = (rules: CSSRuleList): CSSRule[] =>
  [...rules].flatMap((rule) =>
    rule instanceof CSSGroupingRule
      ? [rule, ...allRules(rule.cssRules)]
      : [rule],
  );

/**
 * The themes the page's stylesheets define: each rule whose selector is one theme's root alone,
 * as each theme file's is. Storybook takes them all (`themes/all.css`, which `pnpm exports` writes
 * from the folder), so these are the themes the package ships.
 */
const definedThemes = () =>
  [...document.styleSheets]
    .filter(
      (sheet) =>
        sheet.href === null || new URL(sheet.href).origin === location.origin,
    )
    .flatMap((sheet) => allRules(sheet.cssRules))
    .flatMap((rule) => {
      const match =
        rule instanceof CSSStyleRule
          ? /^\[data-patina-theme="([a-z]+)"\]$/.exec(rule.selectorText)
          : null;
      return match?.[1] === undefined ? [] : [match[1]];
    });

/**
 * `BUILT_IN_THEMES` names every theme the package ships, and no other, so no theme ships without
 * the checks above or is offered without its stylesheet.
 */
export const NameEveryTheme: Story = {
  tags: ['both-modes'],
  play: async () => {
    const sorted = (ids: readonly string[]) =>
      [...new Set(ids)].sort((a, b) => a.localeCompare(b, 'en'));
    await expect(sorted(definedThemes())).toEqual(sorted(THEMES));
  },
};

/** The computed color of each probe in `scope`, by its token. */
const colorsOf = (scope: Element) =>
  new Map(
    [...scope.querySelectorAll<HTMLElement>(':scope > [data-token]')].map(
      (probe) => [probe.dataset.token, getComputedStyle(probe).color],
    ),
  );

/**
 * A part of the page takes another theme, the dark mode, or both, at any depth, and draws each
 * token as that theme on its own does in that mode, whichever theme is around it.
 */
export const NestAtAnyDepth: Story = {
  tags: ['both-modes'],
  play: async ({ canvasElement }) => {
    const parts = [
      ...canvasElement.querySelectorAll<HTMLElement>('[data-nested]'),
    ];
    await expect(parts).toHaveLength(PAIRS.length * 4);
    for (const part of parts) {
      const expected = canvasElement.querySelector(
        `[data-scope="${part.dataset.expect ?? ''}"]`,
      );
      if (expected === null) {
        throw new Error(`no scope for ${part.dataset.expect ?? ''}`);
      }
      const want = colorsOf(expected);
      for (const [token, color] of colorsOf(part)) {
        await expect(
          color,
          `${part.dataset.nested ?? ''}: ${token ?? ''}`,
        ).toBe(want.get(token));
      }
    }
  },
};
