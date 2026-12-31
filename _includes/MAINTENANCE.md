Shared site chrome

All pages use Jekyll front matter and the site-chrome-head, site-header and site-footer includes. To change menu labels or links, edit site-header.html only. To change the footer, edit site-footer.html only. Shared styles live in /site-chrome.css and homepage active section detection lives in /site-navigation.js. New blog articles should set pyf_section: blog and pyf_blog_current: location in their front matter and retain the includes. The blog listing uses pyf_blog_current: page. GitHub Pages renders these includes at build time.

Editorial headline guidance

Lead with the specific real-life consequence when possible. Vary sentence openings, retain relevant cyberattack or cyber incident terms and incident-specific keywords, and keep claims consistent with verified evidence. Avoid repetitive headlines beginning with “Cyberattack Disrupts”, and never begin an editorial headline with “When”. Review the current week’s headlines before publishing: avoid repeating openings, verbs, or headline templates within the same week. Keep published article URLs and canonical tags unchanged when revising titles; update page headings, SEO and social metadata, social sharing images, blog listings, homepage threat-title fields and matching internal link text together. Use a new sharing-image filename to avoid serving outdated headline artwork from caches.

Government advisory update policy

Move a government advisory to the top of its category only when a substantive new development warrants an update. Retain the original advisory date, publication date, canonical URL, and article slug; show the actual Last updated date on both the card and article and set BlogPosting.dateModified and sitemap lastmod. Do not reorder for minor corrections or SEO changes. Distinguish a new official advisory from a later report about an existing one. Incident reports remain ordered by incident or first documented date.

Editorial illustration guidance

Match the documented location, season and socioeconomic context of each incident. For welfare, unemployment or other vulnerable household segments, choose plausible modest housing, ordinary furnishings, practical clothing and realistic neighborhoods or public-service settings; avoid affluent settings that conflict with the specific story, while recognizing that income loss can affect any household. Depict people with dignity, without exaggerated deprivation or class stereotypes. Use distinct branded editorial illustrations and identify them as illustrative rather than documentary photographs.

Site search

The /search/ page uses /search-index.json, rebuilt automatically by Jekyll on every GitHub Pages build. Blog articles are indexed from the first article body, using the existing category breadcrumb, title, description and date. Individual HTML checklists are also indexed. Maintain this structure in new articles. Use pyf_section: reports and an article element for future report pages. The search page is noindex; its results link to the canonical content pages. No external search provider or database is used.
