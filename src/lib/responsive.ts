import variants from '@/data/compiled-media.json';

type Version = { src: string; width: number };
const files: Record<string, Version[]> = variants;

/** New ERP images are usable immediately, even between static builds. */
export function responsive(original: string, sizes: string) {
  const versions = files[original];
  if (!versions?.length) return { src: original };
  return {
    src: versions[versions.length - 1].src,
    srcSet: versions.map(file => file.src + ' ' + file.width + 'w').join(', '),
    sizes,
  };
}
