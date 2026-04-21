// import Link from "next/link";
import { videoService } from "@/lib/services/video.service";
// import { Button } from "@/components/atoms/Button";
import { Heading, HeadingAccent } from "@/components/atoms/Heading";
import { SectionLabel } from "@/components/atoms/SectionLabel";
import { EmptyState } from "@/components/atoms/EmptyState";
import { PlaySquare } from "lucide-react";
import { Badge } from "@/components/atoms/Badge";
import { VideoCard } from "@/components/molecules/VideoCard";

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
    <div className="bg-mesh min-h-screen">
      {/* Header */}
      <div className="bg-white/40 backdrop-blur-3xl border-b border-[var(--outline-variant)]/10 py-20 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-[var(--primary)]/10 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute top-20 left-10 w-64 h-64 bg-[var(--secondary)]/10 rounded-full blur-[80px] pointer-events-none" />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <SectionLabel className="mb-6 mx-auto inline-flex justify-center border-white">مركز التعلم</SectionLabel>
          <Heading level={1} className="mb-6">
            Educational <HeadingAccent>Videos</HeadingAccent>
          </Heading>
          <p className="text-[var(--on-surface-variant)] text-lg max-w-2xl mx-auto leading-relaxed">
            Learn everything you need to know about wearing, caring for, and getting the most out of your medical compression garments.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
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
