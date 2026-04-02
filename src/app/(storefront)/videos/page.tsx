import Link from "next/link";
import { Play, Eye, Video } from "lucide-react";
import { videoService } from "@/lib/services/video.service";
import { Button } from "@/components/ui/button";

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
    <div className="bg-slate-50 min-h-screen pt-24 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header content */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h1 className="text-4xl md:text-5xl font-extrabold text-slate-800 mb-6 tracking-tight">
            Educational <span className="gradient-text">Videos</span>
          </h1>
          <p className="text-lg text-slate-600">
            Learn everything you need to know about wearing, caring for, and getting the most out of your medical compression garments.
          </p>
        </div>

        {videos.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl border border-slate-100 shadow-sm">
            <Video className="h-16 w-16 text-slate-200 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-slate-700 mb-2">No Videos Available</h3>
            <p className="text-slate-500 max-w-md mx-auto">
              We are currently updating our video library. Please check back soon for new educational content.
            </p>
            <Button asChild className="mt-6 gradient-primary">
              <Link href="/products">Shop Products</Link>
            </Button>
          </div>
        ) : (
          <div className="space-y-16">
            {categories.map((cat) => {
              const categoryVideos = groupedVideos[cat.id];
              if (!categoryVideos || categoryVideos.length === 0) return null;

              return (
                <div key={cat.id}>
                  <div className="flex items-center gap-4 mb-8">
                    <h2 className="text-2xl font-bold text-slate-800">{cat.label}</h2>
                    <span className="text-sm font-medium text-slate-400 bg-white px-3 py-1 rounded-full border border-slate-200 shadow-sm">
                      {categoryVideos.length} Videos
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {categoryVideos.map((video) => (
                      <Link 
                        key={video.id} 
                        href={`/videos/${video.id}`}
                        className="group flex flex-col bg-white rounded-3xl border border-slate-100 overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
                      >
                        {/* Thumbnail */}
                        <div className="relative aspect-video bg-slate-100 overflow-hidden">
                          {video.thumbnailUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={video.thumbnailUrl}
                              alt={video.title}
                              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200">
                              <Video className="h-12 w-12 text-slate-300" />
                            </div>
                          )}
                          
                          {/* Play overlay */}
                          <div className="absolute inset-0 flex items-center justify-center bg-slate-900/10 group-hover:bg-slate-900/30 transition-colors">
                            <div className="w-14 h-14 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center group-hover:scale-110 shadow-lg transition-transform duration-300">
                              <Play className="h-6 w-6 text-[#32b0b0] ml-1" />
                            </div>
                          </div>
                        </div>

                        {/* Content */}
                        <div className="p-6 flex-1 flex flex-col">
                          <h3 className="font-bold text-lg text-slate-800 line-clamp-2 mb-2 group-hover:text-[#32b0b0] transition-colors">
                            {video.title}
                          </h3>
                          <p className="text-sm text-slate-500 line-clamp-2 mt-auto mb-4">
                            {video.description || "Learn more in this educational video."}
                          </p>
                          
                          <div className="flex items-center justify-between text-xs text-slate-400 font-medium pt-4 border-t border-slate-50">
                            <span className="flex items-center gap-1.5">
                              <Eye className="h-4 w-4" />
                              {video.viewCount} Views
                            </span>
                            <span>{new Date(video.createdAt).toLocaleDateString()}</span>
                          </div>
                        </div>
                      </Link>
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
