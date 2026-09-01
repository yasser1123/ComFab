import { notFound } from "next/navigation";
import { videoService } from "@/lib/services/video.service";
import Link from "next/link";
import { ChevronRight, ArrowLeft, Eye, Calendar, PlayCircle } from "lucide-react";
import { Button } from "@/components/atoms/Button";
import { ViewCounter } from "./view-counter";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const video = await videoService.getById(id);
  if (!video) return { title: "Video Not Found" };
  return {
    title: `${video.title} | Educational Videos`,
    description: video.description?.slice(0, 160) || "Educational video",
  };
}

export default async function VideoPlayerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const video = await videoService.getById(id);

  if (!video || !video.isPublished) {
    notFound();
  }

  // Parse embed URL for YouTube
  const getEmbedUrl = (url: string) => {
    try {
      if (url.includes("youtube.com/watch")) {
        const u = new URL(url);
        return `https://www.youtube.com/embed/${u.searchParams.get("v")}`;
      }
      if (url.includes("youtu.be/")) {
        const u = new URL(url);
        return `https://www.youtube.com/embed/${u.pathname.slice(1)}`;
      }
      return url; // Assume it's an embed or custom
    } catch {
      return url;
    }
  };

  const embedUrl = getEmbedUrl(video.videoUrl);

  return (
    <div className="bg-slate-50 min-h-screen pt-24 pb-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Breadcrumb & Navigation */}
        <nav className="flex items-center gap-2 text-sm text-slate-500 mb-8 overflow-hidden whitespace-nowrap">
          <Link href="/" className="hover:text-slate-800 transition-colors">Home</Link>
          <ChevronRight className="h-4 w-4 shrink-0" />
          <Link href="/videos" className="hover:text-slate-800 transition-colors">Educational Videos</Link>
          <ChevronRight className="h-4 w-4 shrink-0" />
          <span className="font-medium text-slate-800 truncate">{video.title}</span>
        </nav>

        {/* Player Section */}
        <div className="bg-white rounded-3xl border border-slate-100 shadow-xl overflow-hidden mb-8">
          <div className="aspect-video bg-black relative">
            <iframe
              src={embedUrl}
              title={video.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="w-full h-full border-0"
            />
          </div>

          <div className="p-8 md:p-10">
            {/* Meta tags */}
            <div className="flex flex-wrap items-center gap-3 mb-4">
              <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-widest font-bold text-[#32b0b0] bg-[#32b0b0]/10 px-3 py-1 rounded-sm">
                <PlayCircle className="h-3.5 w-3.5" />
                {video.videoCategory} Category
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                <Eye className="h-4 w-4 text-slate-400" />
                {video.viewCount} views
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                <Calendar className="h-4 w-4 text-slate-400" />
                {new Date(video.createdAt).toLocaleDateString("en-US", {
                  year: "numeric", month: "long", day: "numeric"
                })}
              </span>
            </div>

            {/* Title & Description */}
            <h1 className="text-2xl md:text-3xl font-bold text-slate-800 mb-2">
              {video.title}
            </h1>
            <h2 className="text-sm font-medium text-slate-500 mb-6 pb-6 border-b border-slate-100" dir="rtl">
              {video.titleAr}
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-slate-600 leading-relaxed">
              {/* EN Description */}
              <div>
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Description</h3>
                <p>{video.description || "No description provided."}</p>
              </div>

              {/* AR Description */}
              <div dir="rtl">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">الوصف</h3>
                <p>{video.descriptionAr || "لا يوجد وصف."}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer actions */}
        <div className="flex justify-between items-center bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <Button variant="ghost" asChild className="gap-2 text-slate-600 hover:text-slate-900">
            <Link href="/videos">
              <ArrowLeft className="h-4 w-4" />
              Back to Library
            </Link>
          </Button>
          
          <Button asChild className="gradient-primary text-white shadow-gradient hidden sm:flex">
            <Link href="/products">Shop Garments</Link>
          </Button>
        </div>

        {/* Client side view counter script */}
        <ViewCounter videoId={video.id} />
      </div>
    </div>
  );
}
