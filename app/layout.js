import './styles.css';

export const metadata = {
  title: 'Stream Notebook',
  description: 'A mock research progress feed built with Next.js and SSE.',
};

export default function Layout({ children }) {
  return <html lang="en"><body>{children}</body></html>;
}
