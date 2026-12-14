import type { Metadata } from 'next';
import OripaColumnClient from './OripaColumnClient';

export const metadata: Metadata = {
  title: 'POKU CWB // POOL COLUMN · Pool Board · Pool Designer',
  description: 'Pool Designer pool board terminal for in-store TV displays.',
};

export default function OripaColumnPage() {
  return <OripaColumnClient />;
}