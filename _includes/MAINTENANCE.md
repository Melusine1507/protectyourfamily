Shared site chrome

All pages use Jekyll front matter and the site-chrome-head, site-header and site-footer includes. To change menu labels or links, edit site-header.html only. To change the footer, edit site-footer.html only. Shared styles live in /site-chrome.css and homepage active section detection lives in /site-navigation.js. New blog articles should set pyf_section: blog and pyf_blog_current: location in their front matter and retain the includes. The blog listing uses pyf_blog_current: page. GitHub Pages renders these includes at build time.
