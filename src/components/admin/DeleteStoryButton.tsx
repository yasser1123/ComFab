"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/atoms/Button";

export function DeleteStoryButton({ id, title }: { id: string; title: string }) {
  const router = useRouter();
  const [isDeleting, setIsDeleting] = useState(false);

  async function handleDelete() {
    if (!window.confirm(`حذف قصة "${title}"؟ لا يمكن التراجع عن الحذف.`)) return;

    setIsDeleting(true);
    const deleted = await fetch(`/api/success-stories/${id}`, { method: "DELETE" })
      .then((res) => res.ok)
      .catch(() => false);

    if (deleted) {
      // The list comes from the server. The button stays off until its row goes.
      router.refresh();
    } else {
      setIsDeleting(false);
      window.alert("تعذر حذف القصة. حاول مرة أخرى");
    }
  }

  return (
    <Button
      variant="ghost"
      size="icon"
      className="h-8 w-8 text-red-400 hover:text-red-600 hover:bg-red-50"
      type="button"
      title="حذف"
      disabled={isDeleting}
      onClick={handleDelete}
    >
      <Trash2 className="h-4 w-4" />
    </Button>
  );
}
