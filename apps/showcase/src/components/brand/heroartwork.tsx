import { useId } from 'react';

/**
 * The colors the artwork is made of, from the theme's canvas and primary tokens, so it follows the
 * theme and its mode where it stands: the seam between bands, the edges' shadow and light, the
 * bands' faces from low to high, the oxidation, the pits and the grain.
 */
const ARTWORK = [
  'block size-full select-none',
  '[--hero-canvas:--theme(--color-canvas)]',
  '[--hero-primary:--theme(--color-primary)]',
  '[--hero-seam:color-mix(in_srgb,var(--hero-canvas)_64%,black)]',
  '[--hero-ridge-shadow:color-mix(in_srgb,var(--hero-primary)_40%,black)]',
  '[--hero-ridge-light:color-mix(in_srgb,var(--hero-primary)_43%,white)]',
  '[--hero-face-low:color-mix(in_srgb,var(--hero-canvas)_79%,var(--hero-primary))]',
  '[--hero-face-mid:color-mix(in_srgb,var(--hero-canvas)_58%,var(--hero-primary))]',
  '[--hero-face-high:color-mix(in_srgb,var(--hero-canvas)_35%,var(--hero-primary))]',
  '[--hero-oxidation:color-mix(in_srgb,var(--hero-primary)_69%,var(--hero-canvas))]',
  '[--hero-pits:color-mix(in_srgb,var(--hero-canvas)_52%,black)]',
  '[--hero-grain:color-mix(in_srgb,var(--hero-primary)_36%,white)]',
].join(' ');

/**
 * The home page's hero artwork: nine nested contours after Patina's mark, sweeping up from the
 * bottom and across the top right, with polished edges and a surface aged by oxidation, pits and
 * grain (three fractal-noise filters, each run once, masked to the bands), fading out toward the
 * copy at the start and toward the bottom. Inline SVG, colored from the theme, cropped at the
 * end so its right and top edges run off the hero. Decorative: a `Hero`'s backdrop holds it, on
 * the home page and in the gallery.
 *
 * The geometry and the finish follow the design handed over for the hero (nine cubic curves, the
 * seam, edge and face strokes 42, 39 and 35 units wide, the texture masked to 32); its ids are
 * this instance's own (`useId`), so two heroes never share them.
 */
export const HeroArtwork = () => {
  const instance = useId().replace(/[^a-zA-Z0-9_-]/g, '_');
  const id = (name: string) => `hero-art-${instance}-${name}`;
  const url = (name: string) => `url(#${id(name)})`;
  return (
    <svg
      className={ARTWORK}
      viewBox='0 0 1200 540'
      preserveAspectRatio='xMaxYMid slice'
      aria-hidden
    >
      <defs>
        <g
          id={id('curves')}
          fill='none'
          strokeLinejoin='round'
          strokeLinecap='round'
        >
          <path d='M 456 700 C 456 562 441 360 482 218 C 508 11 756 -131 1025 -149 C 1288 -159 1514 19 1514 214 C 1514 412 1420 502 1386 505 C 1324 545 1322 497 1322 700' />
          <path d='M 499 700 C 499 562 484 369 523 231 C 548 39 773 -92 1020 -109 C 1262 -119 1471 43 1471 222 C 1471 402 1382 484 1347 490 C 1285 530 1283 497 1283 700' />
          <path d='M 542 700 C 542 562 527 378 564 244 C 588 67 790 -53 1015 -69 C 1236 -79 1428 67 1428 230 C 1428 392 1344 466 1308 475 C 1246 515 1244 497 1244 700' />
          <path d='M 585 700 C 585 562 570 387 605 257 C 628 95 807 -14 1010 -29 C 1210 -39 1385 91 1385 238 C 1385 382 1306 448 1269 460 C 1207 500 1205 497 1205 700' />
          <path d='M 628 700 C 628 562 613 396 646 270 C 668 123 824 25 1005 11 C 1184 1 1342 115 1342 246 C 1342 372 1268 430 1230 445 C 1168 485 1166 497 1166 700' />
          <path d='M 671 700 C 671 562 656 405 687 283 C 708 151 841 64 1000 51 C 1158 41 1299 139 1299 254 C 1299 362 1230 412 1191 430 C 1129 470 1127 497 1127 700' />
          <path d='M 714 700 C 714 562 699 414 728 296 C 748 179 858 103 995 91 C 1132 81 1256 163 1256 262 C 1256 352 1192 394 1152 415 C 1090 455 1088 497 1088 700' />
          <path d='M 757 700 C 757 562 742 423 769 309 C 788 207 875 142 990 131 C 1106 121 1213 187 1213 270 C 1213 342 1154 376 1113 400 C 1051 440 1049 497 1049 700' />
          <path d='M 800 700 C 800 562 785 432 810 322 C 828 235 892 181 985 171 C 1080 161 1170 211 1170 278 C 1170 332 1116 358 1074 385 C 1012 425 1010 497 1010 700' />
        </g>
        <linearGradient
          id={id('face')}
          gradientUnits='userSpaceOnUse'
          x1='420'
          y1='470'
          x2='1200'
          y2='30'
        >
          <stop offset='0' className='[stop-color:var(--hero-face-low)]' />
          <stop offset='.38' className='[stop-color:var(--hero-face-mid)]' />
          <stop offset='.68' className='[stop-color:var(--hero-face-low)]' />
          <stop offset='1' className='[stop-color:var(--hero-face-high)]' />
        </linearGradient>
        <linearGradient
          id={id('ridge')}
          gradientUnits='userSpaceOnUse'
          x1='570'
          y1='450'
          x2='1140'
          y2='60'
        >
          <stop offset='0' className='[stop-color:var(--hero-ridge-shadow)]' />
          <stop offset='.44' className='[stop-color:var(--hero-ridge-light)]' />
          <stop
            offset='.66'
            className='[stop-color:var(--hero-ridge-shadow)]'
          />
          <stop offset='1' className='[stop-color:var(--hero-ridge-light)]' />
        </linearGradient>
        <radialGradient
          id={id('glow')}
          cx='.95'
          cy='.12'
          r='.78'
          gradientTransform='matrix(1 0 0 1.3 0 0)'
        >
          <stop
            offset='0'
            className='[stop-color:var(--hero-primary)]'
            stopOpacity='.24'
          />
          <stop
            offset='.58'
            className='[stop-color:var(--hero-primary)]'
            stopOpacity='.05'
          />
          <stop
            offset='1'
            className='[stop-color:var(--hero-primary)]'
            stopOpacity='0'
          />
        </radialGradient>
        <linearGradient id={id('fade-x')} x1='0' y1='0' x2='1' y2='0'>
          <stop offset='0' stopColor='white' stopOpacity='0' />
          <stop offset='.39' stopColor='white' stopOpacity='0' />
          <stop offset='.57' stopColor='white' stopOpacity='.08' />
          <stop offset='.77' stopColor='white' stopOpacity='.8' />
          <stop offset='1' stopColor='white' />
        </linearGradient>
        <linearGradient id={id('fade-y')} x1='0' y1='0' x2='0' y2='1'>
          <stop offset='0' stopColor='white' />
          <stop offset='.65' stopColor='white' />
          <stop offset='1' stopColor='white' stopOpacity='0' />
        </linearGradient>
        <mask
          id={id('fade-horizontal')}
          maskUnits='userSpaceOnUse'
          maskContentUnits='userSpaceOnUse'
          x='0'
          y='0'
          width='1200'
          height='540'
        >
          <rect width='1200' height='540' fill={url('fade-x')} />
        </mask>
        <mask
          id={id('fade-vertical')}
          maskUnits='userSpaceOnUse'
          maskContentUnits='userSpaceOnUse'
          x='0'
          y='0'
          width='1200'
          height='540'
        >
          <rect width='1200' height='540' fill={url('fade-y')} />
        </mask>
        <mask
          id={id('metal')}
          maskUnits='userSpaceOnUse'
          maskContentUnits='userSpaceOnUse'
          x='0'
          y='0'
          width='1200'
          height='540'
        >
          <use href={`#${id('curves')}`} stroke='white' strokeWidth='32' />
        </mask>
        <filter
          id={id('oxide')}
          filterUnits='userSpaceOnUse'
          primitiveUnits='userSpaceOnUse'
          x='0'
          y='0'
          width='1200'
          height='540'
          colorInterpolationFilters='sRGB'
        >
          <feTurbulence
            type='fractalNoise'
            baseFrequency='.022 .036'
            numOctaves='5'
            seed='81'
            result='noise'
          />
          <feColorMatrix
            in='noise'
            type='matrix'
            values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0.33 0.33 0.34 0 0'
            result='alphaNoise'
          />
          <feComponentTransfer in='alphaNoise' result='patch'>
            <feFuncA type='table' tableValues='0 0 0 .06 .28 .84 1 1' />
          </feComponentTransfer>
          <feFlood
            className='[flood-color:var(--hero-oxidation)]'
            floodOpacity='.66'
            result='color'
          />
          <feComposite in='color' in2='patch' operator='in' />
        </filter>
        <filter
          id={id('pitting')}
          filterUnits='userSpaceOnUse'
          primitiveUnits='userSpaceOnUse'
          x='0'
          y='0'
          width='1200'
          height='540'
          colorInterpolationFilters='sRGB'
        >
          <feTurbulence
            type='fractalNoise'
            baseFrequency='.10 .12'
            numOctaves='3'
            seed='27'
            result='noise'
          />
          <feColorMatrix
            in='noise'
            type='matrix'
            values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0.33 0.33 0.34 0 0'
            result='alphaNoise'
          />
          <feComponentTransfer in='alphaNoise' result='patch'>
            <feFuncA type='table' tableValues='0 0 0 0 .05 .3 .85 1' />
          </feComponentTransfer>
          <feFlood
            className='[flood-color:var(--hero-pits)]'
            floodOpacity='.58'
            result='color'
          />
          <feComposite in='color' in2='patch' operator='in' />
        </filter>
        <filter
          id={id('grain')}
          filterUnits='userSpaceOnUse'
          primitiveUnits='userSpaceOnUse'
          x='0'
          y='0'
          width='1200'
          height='540'
          colorInterpolationFilters='sRGB'
        >
          <feTurbulence
            type='fractalNoise'
            baseFrequency='.46 .54'
            numOctaves='3'
            seed='13'
            result='noise'
          />
          <feColorMatrix
            in='noise'
            type='matrix'
            values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0.33 0.33 0.34 0 0'
            result='alphaNoise'
          />
          <feComponentTransfer in='alphaNoise' result='patch'>
            <feFuncA type='table' tableValues='0 0 0 .02 .04 .23 .7 1' />
          </feComponentTransfer>
          <feFlood
            className='[flood-color:var(--hero-grain)]'
            floodOpacity='.5'
            result='color'
          />
          <feComposite in='color' in2='patch' operator='in' />
        </filter>
      </defs>
      <g mask={url('fade-horizontal')}>
        <g mask={url('fade-vertical')}>
          <rect width='1200' height='540' fill={url('glow')} />
          <use
            href={`#${id('curves')}`}
            className='[stroke:var(--hero-seam)]'
            strokeWidth='42'
            opacity='.72'
          />
          <use
            href={`#${id('curves')}`}
            stroke={url('ridge')}
            strokeWidth='39'
          />
          <use
            href={`#${id('curves')}`}
            stroke={url('face')}
            strokeWidth='35'
          />
          <g mask={url('metal')}>
            <rect
              width='1200'
              height='540'
              fill='white'
              filter={url('oxide')}
            />
            <rect
              width='1200'
              height='540'
              fill='white'
              filter={url('pitting')}
            />
            <rect
              width='1200'
              height='540'
              fill='white'
              filter={url('grain')}
            />
          </g>
        </g>
      </g>
    </svg>
  );
};
