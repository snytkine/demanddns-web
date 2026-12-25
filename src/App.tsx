import { Route, Routes, useLocation } from 'react-router-dom';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { NetworkBackground } from './components/NetworkBackground';
import { PageTransition } from './components/PageTransition';
import { SkipLink } from './components/SkipLink';
import { usePageMetadata } from './hooks/usePageMetadata';
import { useTheme } from './hooks/useTheme';
import { DocumentationPage } from './pages/DocumentationPage';
import { DownloadPage } from './pages/DownloadPage';
import { HomePage } from './pages/HomePage';
import { MarkdownPage } from './pages/MarkdownPage';
import { ReleaseNotesPage } from './pages/ReleaseNotesPage';
import appLicense from './content/app-license.txt?raw';
import appPrivacy from './content/app-privacy.md?raw';
import features from './content/features.md?raw';
import privacy from './content/privacy.md?raw';
import tutorials from './content/tutorials.md?raw';
import { licenseMarkdown } from './lib/licenseMarkdown';

/** The id of <main>, where "Skip to content" moves the focus. */
const MAIN_ID = 'main';

const appLicensePage = licenseMarkdown(appLicense);

export function App() {
  const { theme, toggleTheme } = useTheme();
  usePageMetadata(useLocation().pathname);

  return (
    <>
      <NetworkBackground />
      <div className="app">
        <SkipLink target={MAIN_ID} />
        <Header theme={theme} onToggleTheme={toggleTheme} />
        <main id={MAIN_ID} className="main">
          <PageTransition>
            {(location) => (
              <Routes location={location}>
                <Route path="/" element={<HomePage theme={theme} />} />
                <Route path="/features" element={<MarkdownPage title="Features" content={features} />} />
                <Route path="/documentation" element={<DocumentationPage />} />
                <Route path="/tutorials" element={<MarkdownPage title="Tutorials" content={tutorials} />} />
                <Route path="/download" element={<DownloadPage />} />
                <Route path="/release-notes" element={<ReleaseNotesPage />} />
                <Route path="/privacy" element={<MarkdownPage title="Privacy" content={privacy} />} />
                <Route path="/app-license" element={<MarkdownPage title="App license" content={appLicensePage} />} />
                <Route path="/app-privacy" element={<MarkdownPage title="App privacy" content={appPrivacy} />} />
                <Route
                  path="*"
                  element={
                    <MarkdownPage
                      title="Page not found"
                      content={'# Page not found\n\nGo back to the [home page](/).'}
                    />
                  }
                />
              </Routes>
            )}
          </PageTransition>
        </main>
        <Footer />
      </div>
    </>
  );
}
