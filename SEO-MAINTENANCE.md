# SEO maintenance

Keep noindex on all HTML during development. Canonical tags, structured data, Open Graph and sitemap now use https://thesyndicatepost.co.uk. Keep the original Workers address available for troubleshooting. At launch redirect alternate hosts if configured and verified. Enable indexing only on approved public pages; retain noindex on editorial tools and legacy article viewer. Submit sitemap in Search Console only after launch.

When publishing or revising articles, update articles.json and the matching story-SLUG.html static page together, including metadata; set staticPath to story-SLUG and update the sitemap and static archive fallback. If removing an article, remove both copies and sitemap/archive entries. Without staticPath the legacy article viewer still works. Do not fabricate ratings or article dates.

Before launch remove global development X-Robots-Tag noindex from _headers and retain noindex headers specifically for drafting routes and their HTML variants. Keep robots.txt crawlable for noindex directives.
