import { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "ComFab — ملابس طبية ضاغطة",
    short_name: "ComFab",
    description:
      "ComFab متخصصة في تصنيع الملابس الطبية الضاغطة عالية الجودة لعلاج الحروق، الجراحة التجميلية، شفط الدهون، دوالي الأوردة والمزيد.",
    start_url: "/",
    display: "standalone",
    background_color: "#f8f9fc",
    theme_color: "#6c3fc2",
    orientation: "portrait-primary",
    icons: [
      {
        src: "/favicon.ico",
        sizes: "any",
        type: "image/x-icon",
      },
    ],
  };
}
