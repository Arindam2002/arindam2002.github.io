# arindamupadhyay.com

My personal site, live at https://arindamupadhyay.com.

Plain HTML, CSS and JavaScript modules, with no build step. The duck is drawn live with WebGL (`js/duck`). Each section also has a still picture of it, shown with reduced motion, without WebGL, or before the live duck starts.

To run it locally, serve this folder (for example `python3 -m http.server`) and open http://localhost:8000. The blog links only work on the live site, because the blog is its own repo, served at `/archive/`.

GitHub Pages reads the address from `CNAME`. If it ever changes, update the head of `index.html` too (the canonical link, `og:url` and `og:image`).
