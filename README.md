# jayhiran24.github.io

Personal portfolio site — built with HTML, CSS, and vanilla JavaScript, hosted via GitHub Pages.

Live at: https://jayhiran24.github.io

## Replacing or Adding Photographs

All site photographs live in one folder so you can update them without editing layout CSS.

1. **Photograph folder:** `assets/`
2. **Default portrait filename:** `assets/jay-hiran.jpg`
   - To replace your portrait directly, save your new photo into `assets/` with the exact filename `jay-hiran.jpg` (3:4 vertical portrait recommended, e.g., `720×960` px).
3. **If you use a different filename (e.g., `assets/jay-portrait-2027.jpg`):**
   - Save the file inside `assets/`.
   - Update `PORTRAIT_CONFIG` near the bottom of `index.html`:
     ```js
     var PORTRAIT_CONFIG = {
       src: 'assets/jay-portrait-2027.jpg',
       alt: 'Portrait of Jay Abhay Hiran, Data Scientist and Data Analyst'
     };
     ```
   - Also update the `src` attribute on `<img id="profilePortrait" src="assets/jay-hiran.jpg" ...>` in `index.html` so it loads immediately before JavaScript runs.
4. **Adding another photograph:**
   - Place the new image file in `assets/` (for example, `assets/project-preview.jpg`).
   - Reference it using a relative path (`assets/project-preview.jpg`) inside the section where you want it displayed.
