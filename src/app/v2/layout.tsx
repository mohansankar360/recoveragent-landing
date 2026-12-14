import { Archivo } from 'next/font/google';

const display = Archivo({
  subsets: ['latin', 'latin-ext'],
  style: ['normal', 'italic'],
  variable: '--font-v2-display',
  display: 'swap',
});

export default function V2Layout({ children }: { children: React.ReactNode }) {
  return <div className={display.variable}>{children}</div>;
}
