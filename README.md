# The Mud Pit
Use Node 24 and Blender with glTF export on PATH. Run npm install, npm run models, then npm run dev.
The model command rebuilds models/pump.blend and public/pump.glb. Edit models/build.py for repeatable changes.
Run npm test, npm run check and npm run build. After installing Chromium with npx playwright install chromium, npm run smoke checks the production game and save persistence.
Publish the contents of dist to static hosting. The Vite base is relative for GitHub Pages.

The TypeScript entry starts Three.js, Rapier and IndexedDB. Existing gameplay and UI are still JavaScript. The renderer uses interleaved custom geometry and GLSL. Rapier runs the mud debris simulation. Movement and terrain use the existing height field. Local saves migrate on the same origin. Without the Blender export the pump is omitted.

WASD moves, mouse looks, Space digs. F sells at the depot, B upgrades at the workshop, E opens the museum, M opens the map, G toggles fullscreen and P pauses.