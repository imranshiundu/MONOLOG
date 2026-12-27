# Monolog

[monolog.imranisdev.top](https://monolog.imranisdev.top) is a static design portfolio. Only `site/` is served. The development workspace keeps the original v4 design in a separate, untracked `original-v4/` folder.

## Local preview

Run `python3 -m http.server 8080 --bind 127.0.0.1 --directory site` from this folder and open <http://127.0.0.1:8080/>. There is no application build or server dependency. The site uses native HTML dialogs, the History API and local Inter fonts under the license in `site/assets/OFL-Inter.txt`.

## Editing

- Edit the project links in `site/index.html`. Each link's hash identifies a project. Keep the title, description, category and image in the link so the gallery and list stay in sync.
- The project artwork and studio images are illustrative. Kinetic uses a generated sportswear portrait. The other concepts use optimized images from v4. The project descriptions do not represent client engagements.
- The contact link opens an email draft. If you change the address, update both the mail links and the displayed text. The copy button uses the displayed address.
- `site/styles.css` controls the responsive layout and motion. `site/script.js` handles the gallery, navigation, Nairobi clock and clipboard.

## Deployment

With Wrangler 4 authenticated for the imranisdev.top zone, run `wrangler deploy --config wrangler.jsonc`. The Worker is `monolog-imranisdev` and its only configured hostname is `monolog.imranisdev.top`. No secrets or build output belong inside `site/`.

Check the hero, gallery grid and list, direct project links such as [Kinetic](https://monolog.imranisdev.top/#kinetic), browser Back, touch swipes, arrow keys, Escape, mobile menu, FAQ, email link and clipboard action after a release.

Run `python3 verify.py` to check links and asset references. Run `python3 verify.py --live` to compare the public files with the local release using `curl`.
