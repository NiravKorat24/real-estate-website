# Silvassa Group website

Plain HTML, CSS and JavaScript. Nothing to install.

## Put it live
1. In the GitHub repo, replace everything inside `frontend/` with these files. Keep your Vercel settings as they are.
2. Remove files that shouldn't be public: `git rm -r --cached node_modules backend/node_modules`, then add `node_modules/` to `.gitignore`.
3. Commit and push. Vercel redeploys by itself.

To see it on your computer first, run `npx serve` in this folder. Opening the HTML file directly won't show the 3D view.

## Change a project
Edit `sites.json`, then run `node build.mjs`. This rewrites every page.
- `status`: `selling` or `sold`
- `rera`, `price`, `possession`: shown on the page once filled in
- `tour`: address of the project's own 3D website. When filled in, the map and project page show an "Explore in 3D" button.
- `plans`, `gallery`: image names from `images.json`. Each image needs its files in `assets/img` and an entry in `images.json`: widths in `w`, width divided by height in `r`.

## Files
- `build.mjs`: page layout and wording, phone number, email, site address (`BASE`)
- `js/models.js`: the 3D sites, in metres, measured from the brochure plans. `up` is the compass bearing of the top of the printed plan.
- `js/map.js`: project positions (latitude, longitude), main roads, river and land cover
- `js/scene.js`: draws the map and models. A new project needs an entry in both files above.
- `js/main.js`: forms, filters and language. Enquiries go to the same Google Sheet as before.
- `site.html`: sends old links such as `site.html?id=6` to the new pages

Third-party: three.js (MIT), Anek fonts (OFL). Licences are in `vendor/` and `fonts/`.

Map: river and land cover come from USGS Landsat imagery (public domain) as classified by Piya Shah (MIT, see `js/LICENSE-landcover.txt`). Project positions come from Google Maps listings.
