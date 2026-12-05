import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "NexGen Community",
    short_name: "NexGen",
    description:
      "One Platform. Endless Communities. Discover and share communities from around the world.",

    start_url: "/",
    scope: "/",
    display: "standalone",

    background_color: "#080b14",
    theme_color: "#080b14",

    orientation: "portrait-primary",

    categories: [
      "social",
      "education",
      "productivity",
      "technology",
    ],

    lang: "en",
    dir: "ltr",
  };
}
