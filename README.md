# alanivory.org

This is the website of Alan Ivory, landscape ecologist.

## Files

- `content.js`: all the text, links, and photo choices for every page.
- `index.html`: the home page, and the layout, colors, and animation of all pages. The colors are at the top of the file.
- `research.html`, `projects.html`, `cogongrass-fire.html` and the other pages: made from the two files above. Do not edit them, because the next change overwrites them.
- `img/` and `video/`: the photos and clips.
- `examples/`: the example scripts linked from the skills list.
- `Ivory_Alan_CV.pdf`: the CV that the site links to.
- `tools/build.js`: makes the pages. GitHub runs it after each change, so give an edit a few minutes to show. If `content.js` has a typo or names a photo that is not there, the run fails and the live site keeps its last good text.
- `robots.txt` and `sitemap.xml`: tell search engines what to read. No editing needed.
- `CNAME`: Custom domain is set.

## Common edits

- **Change words or a photo:** edit `content.js`.
- **Add a study page:** copy a block in `studies` in `content.js`. The `page` name becomes the address, so `my-study` makes `my-study.html`.
