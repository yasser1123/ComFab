"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Loader2,
  Video,
  Plus,
  Eye,
  Edit,
  Trash2,
  AlertTriangle,
  Play
} from "lucide-react";

interface VideoData {
  id: string;
  title: string;
  titleAr: string;
  videoUrl: string;
  thumbnailUrl: string | null;
  videoCategory: string;
  isPublished: boolean;
  viewCount: number;
  createdAt: string;
}

export default function AdminVideosPage() {
  const [videos, setVideos] = useState<VideoData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchVideos = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/admin/videos");
      if (res.ok) {
        const data = await res.json();
        setVideos(data.videos || []);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchVideos();
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this video?")) return;
    
    setDeletingId(id);
    try {
      const res = await fetch(`/api/admin/videos/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setVideos((prev) => prev.filter((v) => v.id !== id));
      } else {
        alert("Failed to delete video");
      }
    } catch (error) {
      console.error(error);
    } finally {
      setDeletingId(null);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-32">
        <Loader2 className="h-8 w-8 animate-spin text-[#32b0b0]" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Educational Videos
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage your video library
          </p>
        </div>
        <Button asChild className="gap-2 bg-slate-900 hover:bg-slate-800">
          <Link href="/admin/videos/new">
            <Plus className="h-4 w-4" />
            Add New Video
          </Link>
        </Button>
      </div>

      {videos.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-100 p-12 text-center">
          <Video className="h-12 w-12 text-slate-200 mx-auto mb-3" />
          <p className="text-slate-500 mb-4">No videos in the library yet.</p>
          <Button asChild variant="outline">
            <Link href="/admin/videos/new">Create First Video</Link>
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {videos.map((video) => (
            <div
              key={video.id}
              className="bg-white rounded-2xl border border-slate-100 overflow-hidden shadow-sm hover:shadow-md transition-shadow group flex flex-col"
            >
              <div className="aspect-video bg-slate-100 relative group-hover:opacity-90 transition-opacity">
                {video.thumbnailUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={video.thumbnailUrl}
                    alt={video.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-slate-400">
                    <Video className="h-8 w-8 mb-2 opacity-50" />
                    <span className="text-xs">No Thumbnail</span>
                  </div>
                )}
                <div className="absolute top-2 right-2">
                  <span
                    className={`text-[10px] font-bold px-2 py-1 rounded-md shadow-sm backdrop-blur-md ${
                      video.isPublished
                        ? "bg-green-500/90 text-white"
                        : "bg-amber-500/90 text-white"
                    }`}
                  >
                    {video.isPublished ? "Published" : "Draft"}
                  </span>
                </div>
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/20">
                    <a href={video.videoUrl} target="_blank" rel="noreferrer" className="w-12 h-12 bg-white/90 rounded-full flex items-center justify-center hover:scale-110 transition-transform shadow-lg">
                        <Play className="h-5 w-5 text-slate-900 ml-1" />
                    </a>
                </div>
              </div>

              <div className="p-5 flex-1 flex flex-col">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-[10px] uppercase tracking-wider font-semibold text-[#32b0b0] bg-[#32b0b0]/10 px-2 py-0.5 rounded-sm">
                    {video.videoCategory}
                  </span>
                  <div className="flex items-center gap-1 text-slate-400 text-xs ml-auto">
                    <Eye className="h-3.5 w-3.5" />
                    {video.viewCount} views
                  </div>
                </div>

                <div className="mb-4">
                  <h3 className="font-semibold text-slate-800 line-clamp-1">
                    {video.title}
                  </h3>
                  <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">
                    {video.titleAr}
                  </p>
                </div>

                <div className="mt-auto pt-4 border-t border-slate-50 flex items-center justify-between">
                  <span className="text-[10px] text-slate-400">
                    {new Date(video.createdAt).toLocaleDateString()}
                  </span>
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-slate-400 hover:text-[#32b0b0]"
                      asChild
                    >
                      <Link href={`/admin/videos/${video.id}/edit`}>
                        <Edit className="h-4 w-4" />
                      </Link>
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-slate-400 hover:text-red-500 hover:bg-red-50"
                      disabled={deletingId === video.id}
                      onClick={() => handleDelete(video.id)}
                    >
                      {deletingId === video.id ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Trash2 className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
