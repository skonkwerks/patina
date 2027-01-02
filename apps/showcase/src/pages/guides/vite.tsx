import code from 'virtual:guides/vite';

import { viteGuide } from '../../lib/guides/vite.js';
import { GuidePage } from './guidepage.js';

const VitePage = () => <GuidePage guide={viteGuide} code={code} />;
VitePage.displayName = 'VitePage';

export default VitePage;
