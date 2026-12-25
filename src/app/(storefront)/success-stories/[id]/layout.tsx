import { notFound } from "next/navigation";
import { getPublishedStory } from "@/lib/services/stories.service";

/**
 * Decides whether the story exists before anything is sent. For why this is a
 * layout, and why the list is in "(list)", see the one in products/[slug].
 */
export default async function StoryLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!(await getPublishedStory(id))) notFound();
  return children;
}
