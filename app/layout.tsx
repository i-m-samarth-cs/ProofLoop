import type { Metadata } from 'next';
import './style.css';
export const metadata: Metadata = { title: 'ProofLoop — From promised to proven', description: 'Because promises shouldn’t disappear.' };
export default function Layout({children}: {children: React.ReactNode}) {
  return <html lang="en"><body>{children}</body></html>;
}
