import { Header, Link } from '@skonkwerks/patina';

import { AGENT_LINE } from '../../lib/agentline.js';
import { CopyBlock } from './copyblock.js';

/**
 * Where to point a coding agent: the line an app's agent file takes, to copy, and the guide it
 * leads to, by its full address, since it is a file and not a page of the app's router.
 */
const C = () => (
  <section className='flex max-w-3xl flex-col gap-4'>
    <Header
      variant='section'
      title='Working with a coding agent'
      description='Add this line to your app’s AGENTS.md, or CLAUDE.md for Claude Code'
    />
    <CopyBlock
      text={AGENT_LINE}
      copyLabel='Copy the line for your agent'
      copiedTitle='Line for your agent copied'
      refusedText='Select the line and copy it yourself: the browser refused'
    >
      <span className='wrap-anywhere'>{AGENT_LINE}</span>
    </CopyBlock>
    <p className='text-canvas-foreground-muted text-sm leading-6'>
      It leads your agent to{' '}
      <Link href='https://reactpatina.com/llms.txt'>
        Patina’s guide for agents
      </Link>
      : the rules to follow, setup and themes, every component’s props, and
      working code for each example here. For the components built on React
      Aria, it links to React Aria’s own guide for agents.
    </p>
  </section>
);
C.displayName = 'CodingAgent';

export default C;
