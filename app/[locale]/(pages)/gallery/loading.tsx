import {PageSkeleton} from '@/app/[locale]/shared/UI/pageSkeleton/PageSkeleton';

export default function GalleryLoading() {
  return <PageSkeleton cards={6} />;
}
