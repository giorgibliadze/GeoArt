import Image from 'next/image';
export function BrandLogo({ priority = false }: { priority?: boolean }) {
  return <Image className="brand-logo" src="/brand/geoart-logo.png" width={1087} height={1354} alt="GeoArt Construction" priority={priority} sizes="(max-width: 760px) 58px, 76px" />;
}
