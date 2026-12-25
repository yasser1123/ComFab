// import Link from "next/link";
import { videoService } from "@/lib/services/video.service";
// import { Button } from "@/components/atoms/Button";
import { Heading, HeadingAccent } from "@/components/atoms/Heading";
import { SectionLabel } from "@/components/atoms/SectionLabel";
import { EmptyState } from "@/components/atoms/EmptyState";
import { PlaySquare } from "lucide-react";
import { Badge } from "@/components/atoms/Badge";
import { VideoCard } from "@/components/molecules/VideoCard";

export const revalidate = 300; // Cache for 5 minutes

export const metadata = {
  title: "Educational Videos | ComFab Medical Garments",
  description: "Learn how to care for and wear your compression garments with our educational videos.",
};

export default async function EducationalVideosPage() {
  const videos = await videoService.getAllPublished();

  // Group videos by category
  const groupedVideos = videos.reduce((acc, video) => {
    const cat = video.videoCategory || "general";
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(video);
    return acc;
  }, {} as Record<string, typeof videos>);

  const categories = [
    { id: "care", label: "Garment Care", labelAr: "العناية بالملابس" },
    { id: "usage", label: "How to Use", labelAr: "كيفية الاستخدام" },
    { id: "medical", label: "Medical Advice", labelAr: "نصائح طبية" },
    { id: "general", label: "General", labelAr: "عام" },
  ];

  return (
    <div className="min-h-screen">
      {/* Header — Editorial pattern */}
      <header className="pt-28 pb-16 px-4 md:px-8 lg:px-24 text-center">
        <SectionLabel className="mb-4 mx-auto inline-flex justify-center">مركز التعلم</SectionLabel>
        <h1 className="font-headline font-extrabold text-5xl md:text-6xl tracking-tighter text-[var(--on-surface)] mb-6">
          Educational <span className="text-[var(--primary)] italic font-light">Videos</span>
        </h1>
        <p className="text-[var(--on-surface-variant)] text-lg max-w-2xl mx-auto leading-relaxed">
          Learn everything you need to know about wearing, caring for, and getting the most out of your medical compression garments.
        </p>
      </header>

      <div className="px-4 md:px-8 lg:px-24 pb-20">
        {videos.length === 0 ? (
          <div className="py-20">
            <EmptyState
              icon={PlaySquare}
              title="No Videos Available"
              description="We are currently updating our video library. Please check back soon for new educational content."
              actionLabel="Shop Products"
              actionHref="/products"
            />
          </div>
        ) : (
          <div className="space-y-24">
            {categories.map((cat) => {
              const categoryVideos = groupedVideos[cat.id];
              if (!categoryVideos || categoryVideos.length === 0) return null;

              return (
                <div key={cat.id}>
                  <div className="flex items-center gap-4 mb-10">
                    <Heading level={2}>{cat.labelAr}</Heading>
                    <Badge variant="default" size="lg">{categoryVideos.length} Videos</Badge>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {categoryVideos.map((video) => (
                      <VideoCard
                        key={video.id}
                        id={video.id}
                        title={video.title}
                        thumbnailUrl={video.thumbnailUrl || undefined}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
