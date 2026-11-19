import type { ComponentProps } from 'react';

import { Breadcrumb, BreadcrumbLink, Breadcrumbs } from '@skonkwerks/patina';

type Href = NonNullable<ComponentProps<typeof BreadcrumbLink>['href']>;

/** One step of a page's trail after Home: its name, and its address unless it is the page itself. */
export type Crumb = { label: string; href?: Href };

/** A page's trail: Home, then each crumb given, the last being the page itself. */
export const Trail = ({ crumbs }: { crumbs: readonly Crumb[] }) => (
  <Breadcrumbs aria-label='Breadcrumbs'>
    <Breadcrumb>
      <BreadcrumbLink href={crumbs.length === 0 ? undefined : '/'}>
        Home
      </BreadcrumbLink>
    </Breadcrumb>
    {crumbs.map((crumb) => (
      <Breadcrumb key={crumb.label}>
        <BreadcrumbLink href={crumb.href}>{crumb.label}</BreadcrumbLink>
      </Breadcrumb>
    ))}
  </Breadcrumbs>
);
