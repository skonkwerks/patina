import { Page } from '@skonkwerks/patina';

import { Trail } from '../../layout/trail.js';
import CodingAgent from './codingagent.js';
import Hero from './hero.js';
import Highlights from './highlights.js';
import Preview from './preview.js';
import WhatItIs from './whatitis.js';

/** The site's front page: what Patina is, the components live, and what they give. */
const HomePage = () => (
  <Page
    breadcrumbs={<Trail crumbs={[]} />}
    title='React Patina'
    description='React components built on React Aria, styled with Tailwind CSS'
  >
    <div className='flex flex-col gap-14 pb-14'>
      <Hero />
      <Preview />
      <WhatItIs />
      <Highlights />
      <CodingAgent />
    </div>
  </Page>
);
HomePage.displayName = 'HomePage';

export default HomePage;
