# Portfolio Website - File Structure Guide

## Main Files to Edit

### `index.html` - Content File
This is your main content file. Edit this to update:
- **Text content**: Bio, descriptions, paper titles, etc.
- **Links**: Update URLs for papers, GitHub, etc.
- **Images**: Change image sources and alt text
- **3D Models**: Update model paths in `init-viewers.js`

**To add a new 3D viewer:**
```html
<div class="tile-3d tooltip-item">
    <div class="hover-tooltip">
        <h3>Your Project Title</h3>
        <p>Your project description here.</p>
    </div>
    <canvas id="viewer3" class="viewer-3d"></canvas>
    <p>Your Project Title</p>
</div>
```
Then add to `init-viewers.js`:
```javascript
loadOBJModel('viewer3', 'models/your-model.obj');
// or
loadPLYModel('viewer3', 'models/your-model.ply');
```

**To add a new reading with tooltip:**
```html
<li class="tooltip-item">
    <div class="hover-tooltip">
        <h4>Paper Title</h4>
        <p>Your notes and insights about this paper.</p>
    </div>
    Paper Title (<a class="custom-link" href="URL">Paper</a>)
</li>
```

## Style Files (Don't need to edit frequently)

### `style.css` - Main Website Styles
Contains all the core styling for the portfolio:
- Layout and spacing
- Typography
- Colors and themes
- Component styles (buttons, links, etc.)

### `tooltip-styles.css` - Tooltip System
Contains all tooltip-related styles:
- Tooltip appearance and animations
- Positioning rules
- Responsive behavior

## JavaScript Files

### `3d-viewer.js` - 3D Viewer Core
Contains the Three.js logic for rendering 3D models:
- `loadOBJModel(canvasId, objPath)` - Loads .obj files
- `loadPLYModel(canvasId, plyPath)` - Loads .ply files
- Auto-rotation and interaction controls

**Don't edit unless changing 3D viewer behavior**

### `init-viewers.js` - 3D Model Configuration
**Edit this file** to change which 3D models are displayed:
```javascript
loadOBJModel('viewer1', 'models/your-new-model.obj');
loadPLYModel('viewer2', 'models/your-new-pointcloud.ply');
```

## Quick Edit Guide

### Update Your Bio
Edit lines ~40-50 in `index.html`

### Add a New Publication
Copy the `<ul class="pub">` block and modify the content

### Add a New Experience Item
Add a new `<li>` under the Experience section

### Change 3D Models
1. Add your .obj or .ply file to the `models/` folder
2. Update `init-viewers.js` with the new path
3. Update the tooltip description in `index.html`

### Customize Tooltip Content
Find the `<div class="hover-tooltip">` and edit the `<h3>` or `<h4>` (title) and `<p>` (description)

## File Organization

```
portfolio/
├── index.html              ← Main content (EDIT THIS)
├── style.css               ← Main styles
├── tooltip-styles.css      ← Tooltip styles
├── 3d-viewer.js           ← 3D rendering logic
├── init-viewers.js        ← 3D model config (EDIT THIS)
├── images/                 ← Image assets
├── models/                 ← 3D model files (.obj, .ply)
└── projects/              ← Project subpages
```

## Tips

1. **Keep `index.html` focused on content** - text, images, links
2. **All styling is in CSS files** - don't add inline styles
3. **All scripts are in JS files** - keep HTML clean
4. **Use meaningful class names** already defined in CSS
5. **Test locally** before deploying changes

## Common Tasks

**Add a reading paper:**
- Copy existing `<li class="tooltip-item">` block
- Update title, URL, and tooltip description

**Change 3D model:**
- Replace file in `models/` folder
- Update path in `init-viewers.js`

**Update contact info:**
- Line 32-37 in `index.html`

**Modify colors/theme:**
- Edit CSS variables in `style.css` (lines 2-5)
