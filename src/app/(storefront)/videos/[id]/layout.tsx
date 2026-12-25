import { notFound } from "next/navigation";
import { getPublishedVideo } from "@/lib/services/video.service";

/**
 * Decides whether the video exists before anything is sent. For why this is a
 * layout, and why the list is in "(list)", see the one in products/[slug].
 */
export default async function VideoLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!(await getPublishedVideo(id))) notFound();
  return children;
}
