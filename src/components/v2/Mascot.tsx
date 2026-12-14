import Image from 'next/image';

/** Pixel sizes of the cut-outs in /public/images/mascot. */
const POSES = {
  hello: [653, 900],
  wave: [254, 319],
  present: [277, 328],
  report: [334, 325],
  question: [220, 328],
  idea: [239, 323],
  checklist: [244, 311],
  growth: [306, 301],
  point: [257, 308],
  star: [205, 313],
  climb: [218, 312],
  cheer: [260, 311],
} as const;

export type MascotPose = keyof typeof POSES;

/** The RecoverAgent mascot. Decorative, so it is hidden from screen readers. */
export function Mascot({ pose = 'hello', className, priority }: { pose?: MascotPose; className?: string; priority?: boolean }) {
  const [width, height] = POSES[pose];
  return <Image className={className} src={`/images/mascot/${pose}.webp`} width={width} height={height} alt="" priority={priority} sizes="240px" />;
}
