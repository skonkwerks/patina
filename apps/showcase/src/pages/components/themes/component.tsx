import { Example } from '../example.js';
import { GalleryPage } from '../gallerypage.js';
import ThemeSelector from '../themeswatch/examples/selector.js';
import LightOrDark from './lightordark.js';
import ThemeMenu from './thememenu.js';

const ThemesPage = () => (
  <GalleryPage group='/components/themes'>
    <Example
      title='Built-in themes'
      description='Every theme with the colors that define it'
      hint='Choose a theme to see this site in it.'
      docs='themeswatch'
    >
      <div className='w-full'>
        <ThemeSelector />
      </div>
    </Example>
    <Example
      title='Theme picker'
      description='A button with a menu of the themes, as in the sidebar'
      docs='themepicker'
    >
      <ThemeMenu />
    </Example>
    <Example
      title='Light and dark'
      description='A button that changes between system, light and dark'
      docs='thememode'
    >
      <LightOrDark />
    </Example>
  </GalleryPage>
);
ThemesPage.displayName = 'ThemesPage';

export default ThemesPage;
