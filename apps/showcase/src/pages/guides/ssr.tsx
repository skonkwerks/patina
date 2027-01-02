import code from 'virtual:guides/ssr';

import { ssrGuide } from '../../lib/guides/ssr.js';
import { GuidePage } from './guidepage.js';

const SsrPage = () => <GuidePage guide={ssrGuide} code={code} />;
SsrPage.displayName = 'SsrPage';

export default SsrPage;
