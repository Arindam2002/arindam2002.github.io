# arindam2002.github.io

My personal site, live at https://arindam2002.github.io.

Plain HTML, CSS and JavaScript modules, with no build step. The duck is drawn live with WebGL (`js/duck`). Each section also has a still picture of it, shown with reduced motion, without WebGL, or before the live duck starts.

To run it locally, serve this folder (for example `python3 -m http.server`) and open http://localhost:8000.

If the site gets its own domain, add a `CNAME` file and change the address in the head of `index.html` (the canonical link, `og:url` and `og:image`).
