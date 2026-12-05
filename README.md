# Portfolio

A static site with no build step: `index.html`, `style.css`, `main.js` and pictures in `media/`.

## Run it locally

```bash
python3 -m http.server 5310
```

Then open http://localhost:5310.

## Add a project

1. Put a 1280×800 picture in `media/` (JPEG, roughly 100 KB). Most demos have a "Save a PNG" button. Crop and shrink it with:
   ```bash
   ffmpeg -i shot.png -vf "crop=ih*1.6:ih,scale=1280:800" -q:v 4 media/name.jpg
   ```
2. In `index.html`, copy one `<li class="project">` block and change:
   - `data-image`: the picture that fades in behind the page on hover
   - the name, the `project-meta` line (topic · year), and the description
   - the demo and source links
   - the `<img>` `src` and `alt` (the phone layout shows this picture under the name)

3. Optional: a short looping clip. Record 6–10 seconds of the demo, then crop it to 1280×800 and fade its last 0.8 s into its start so the loop has no jump (replace `T` with the clip's length in seconds):
   ```bash
   ffmpeg -i rec.mov -an -filter_complex "[0]fps=30,crop=ih*1.6:ih,scale=1280:800,split[a][b];[a]trim=0:T-0.8,setpts=PTS-STARTPTS[m];[b]trim=T-0.8:T,setpts=PTS-STARTPTS[t];[t][m]xfade=duration=0.8:offset=0,format=yuv420p" -c:v libx264 -crf 28 -preset slow -movflags +faststart media/name.mp4
   ```
   Then add `data-video="media/name.mp4"` to the project's `<li>`. Aim for under about 1.5 MB.

The list order in `index.html` is the order on the page.

## How it behaves

- **Desktop:** hovering or tabbing to a project fades its picture into the background, plays its clip over it, and opens its description.
- **Phones and touch screens:** a plain stack with the picture under each name. A clip plays while its picture is on screen and pauses when scrolled away.
- **Clips** load only when needed. With "reduce motion" or data saver on, only the stills show.
- **Ripple background:** a small wave simulation. On desktop a drop falls somewhere every few seconds while no project is hovered (hovering one also calms the water quickly so the clip shows cleanly), and a click or tap anywhere drops one where it lands; moving the cursor does nothing. It runs at about 30 fps and sleeps when the surface is calm. It's turned off entirely for people with "reduce motion" on.
- **Social icons** are inline SVGs in the header of `index.html`. Copy one `<a>` to add another.
