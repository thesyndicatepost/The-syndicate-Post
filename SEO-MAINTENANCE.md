# SEO maintenance

Keep noindex on all HTML during development. At launch replace the provisional Workers origin with the final domain in canonical tags, structured data, Open Graph and sitemap. Enable indexing only on approved public pages; retain noindex on editorial tools and legacy article viewer. Submit sitemap in Search Console only after launch.

When publishing or revising articles, update articles.json and the matching story-SLUG.html static page together, including metadata; set staticPath to story-SLUG and update the sitemap and static archive fallback. If removing an article, remove both copies and sitemap/archive entries. Without staticPath the legacy article viewer still works. Do not fabricate ratings or article dates.

Before launch remove global development X-Robots-Tag noindex from _headers and retain noindex headers specifically for drafting routes and their HTML variants. Keep robots.txt crawlable for noindex directives.
