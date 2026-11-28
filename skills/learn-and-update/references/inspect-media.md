# Inspecting images, screenshots, videos and GIFs

## Images and screenshots

Numbers are *(estimated)*; set `motion-verified: false` (a still cannot show motion).

- Measure against a known size: assume the screenshot width is the viewport (e.g. 1440 or 390) unless the user says otherwise; convert px to rem at 16px.
- Read: layout grid and gaps, radii, border widths and alpha, shadows, blur, colour hex values (sample flat areas), type size/weight/width/case/leading.
- Describe the motion the user tells you about, or the motion the design clearly implies, and mark it as implied.

## Videos and GIFs

With ffmpeg available (`ffmpeg -version`):

```bash
mkdir -p frames
ffmpeg -i input.mp4 -vf "fps=30,scale=720:-1" frames/f_%04d.png     # 30 fps frames
ffmpeg -i input.mp4 -vf "select='gt(scene,0.08)',showinfo" -vsync vfr frames/s_%04d.png 2>&1 | grep pts_time   # change points
```

- Duration of a move = (last changed frame − first changed frame) / fps.
- Easing: plot the moving element's position over its frames; a fast start + long settle ≈ expo-out `cubic-bezier(.16,1,.3,1)`; symmetric ≈ ease-in-out `cubic-bezier(.4,0,.2,1)`; overshoot ≈ `cubic-bezier(.34,1.56,.64,1)`.
- Stagger = delay between the first frames in which consecutive items start moving.

Numbers stay *(estimated)*; set `motion-verified: true` only when timing was read from frames of a clean screen recording.
Without ffmpeg: treat the video like a set of screenshots the user describes.
Put frames in a temporary folder outside the repo and delete them afterwards.
