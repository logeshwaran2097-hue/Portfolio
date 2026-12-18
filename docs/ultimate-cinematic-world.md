# Ultimate cinematic portfolio — December 18, 2026

## Architecture
- Previous production snapshot preserved at Git commit `da588e4` (local tag
  `pre-ultimate-3d-20261218`), which remains available in repository history.
- Reference: gireeshkumarreddy/cinematic-portofilo, specifically the original
  WebGL compositor, portal storytelling and depth-based project exhibits.
  No third-party character footage or identity is substituted for Logeshwaran.
- One locally vendored Three.js r170 WebGL2 renderer draws a shared architectural
  corridor and scissored chapter-local PBR objects. A generated environment map
  supplies metallic reflections. HTML remains the accessible content and
  control surface. The renderer is optional; WebGL loss and reduced motion
  leave the stable HTML experience with images, doors and project navigation.
- Door and monogram are procedural solid geometry. Opening is timed logo →
  doors → letter reveal → portrait entrance → identity. No personalised rigged
  GLB or walking recording exists in the supplied project; the character is the
  original masked 2.5D portrait with separately articulated lower-body layers,
  subtle torso motion and camera movement, not a skeletal character.
- Project museum contains all eight original projects and their existing
  confirmed status, features, technology stacks and links from the original
  gallery. The laptop and phone models have original portfolio illustrations
  on their screens; neither the research visual nor project illustrations are
  represented as real monitoring or live software demonstrations.
- Dynamic DPR cap, 30fps touch-device target, visibility pause, context-loss
  fallback, scene-local lazy geometry and texture creation, and resource disposal
  prevent multiple simultaneous WebGL contexts or unnecessary background work.
  Actual device frame rates depend on hardware; a universal 60 FPS was not measured.

Production uses existing static Vercel configuration and no package build step.
