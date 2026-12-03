import FeatureStrip from '@/features/home/components/FeatureStrip';
import HeroSection from '@/features/home/components/HeroSection';
import LocationSection from '@/features/home/components/LocationSection';
import PromoBanner from '@/features/home/components/PromoBanner';
import SeasonalFavourites from '@/features/home/components/SeasonalFavourites';
import StorySection from '@/features/home/components/StorySection';

/** Beranda: hero → menu unggulan → promo → cerita → keunggulan → lokasi. */
export default function HomePage() {
  return (
    <>
      <HeroSection />
      <SeasonalFavourites />
      <PromoBanner />
      <StorySection />
      <FeatureStrip />
      <LocationSection />
    </>
  );
}
