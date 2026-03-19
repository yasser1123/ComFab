import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { videoService } from "@/lib/services/video.service";
import { VideoForm } from "../../_components/video-form";

export const metadata = {
  title: "Edit Video | Admin",
};

export default async function EditVideoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth();
  if (!session?.user || session.user.role !== "admin") {
    redirect("/auth/login");
  }

  const { id } = await params;
  const video = await videoService.getById(id);

  if (!video) {
    notFound();
  }

  return <VideoForm initialData={video} isEdit />;
}
