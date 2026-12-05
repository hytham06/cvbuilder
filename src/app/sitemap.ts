import type { MetadataRoute } from "next";
import { BLOG_POSTS } from "@/lib/blog-posts";
import { getSiteUrl } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = getSiteUrl();
  const lastModified = new Date();

  const homeAlternates = {
    ar: `${baseUrl}/`,
    en: `${baseUrl}/en`,
    "x-default": `${baseUrl}/`,
  };

  const blogIndexAlternates = {
    ar: `${baseUrl}/blog`,
    en: `${baseUrl}/en/blog`,
    "x-default": `${baseUrl}/blog`,
  };

  const staticEntries: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}/`,
      lastModified,
      changeFrequency: "weekly",
      priority: 1.0,
      alternates: { languages: homeAlternates },
    },
    {
      url: `${baseUrl}/en`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
      alternates: { languages: homeAlternates },
    },
    {
      url: `${baseUrl}/blog`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.85,
      alternates: { languages: blogIndexAlternates },
    },
    {
      url: `${baseUrl}/en/blog`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.85,
      alternates: { languages: blogIndexAlternates },
    },
  ];

  const postEntries: MetadataRoute.Sitemap = BLOG_POSTS.flatMap((post) => {
    const postDate = new Date(post.updatedAt);
    const alternates = {
      ar: `${baseUrl}/blog/${post.slug}`,
      en: `${baseUrl}/en/blog/${post.slug}`,
      "x-default": `${baseUrl}/blog/${post.slug}`,
    };

    return [
      {
        url: `${baseUrl}/blog/${post.slug}`,
        lastModified: postDate,
        changeFrequency: "monthly",
        priority: 0.8,
        alternates: { languages: alternates },
      },
      {
        url: `${baseUrl}/en/blog/${post.slug}`,
        lastModified: postDate,
        changeFrequency: "monthly",
        priority: 0.8,
        alternates: { languages: alternates },
      },
    ];
  });

  return [...staticEntries, ...postEntries];
}
