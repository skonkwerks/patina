import { redirect } from 'next/navigation';

import { groups } from '../src/docs';

/** The first group's page. */
const Index = () => redirect(`/groups/${groups[0]?.slug ?? ''}`);
Index.displayName = 'Index';

export default Index;
