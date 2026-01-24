import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      // AKC
      { protocol: 'https', hostname: 'www.akc.org' },
      { protocol: 'https', hostname: 's3.amazonaws.com' },
      // Kennel Club UK
      { protocol: 'https', hostname: 'www.thekennelclub.org.uk' },
      // Wag Walking
      { protocol: 'https', hostname: 'images.wagwalkingweb.com' },
      { protocol: 'https', hostname: 'assets.wagwalkingweb.com' },
      // Chewy
      { protocol: 'https', hostname: 'pet-health-content-media.chewy.com' },
      // Good Dog
      { protocol: 'https', hostname: 'tf-prod-bunny-pullzone-1.gooddog.com' },
      // DogTime
      { protocol: 'https', hostname: 'dogtime.com' },
      { protocol: 'https', hostname: 'www.dogtime.com' },
      { protocol: 'https', hostname: 'cdn.shortpixel.ai' },
      // Dogell
      { protocol: 'https', hostname: 'dogell.b-cdn.net' },
      { protocol: 'https', hostname: 'dogell.com' },
      // Purina
      { protocol: 'https', hostname: 'www.purina.co.uk' },
      { protocol: 'https', hostname: 'purina.com' },
      // Generic CDNs
      { protocol: 'https', hostname: '**.cloudinary.com' },
      { protocol: 'https', hostname: '**.imgix.net' },
    ],
  },
};

export default nextConfig;
