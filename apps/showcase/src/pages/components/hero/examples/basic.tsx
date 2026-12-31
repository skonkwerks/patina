import { Hero, LinkButton } from '@skonkwerks/patina';

const Introduction = () => (
  <Hero
    level={4}
    title='Components for every page'
    description='Accessible building blocks for web applications.'
    actions={<LinkButton href='/components'>View components</LinkButton>}
  />
);
Introduction.displayName = 'Introduction';

export default Introduction;
