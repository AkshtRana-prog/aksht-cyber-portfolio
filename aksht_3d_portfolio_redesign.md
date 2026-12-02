# The House of Aksht --- Interactive 3D Portfolio Redesign

## Product vision, experience design, and implementation brief

**Project type:** Fully interactive, third-person 3D portfolio website\
**Primary owner:** Aksht Rana\
**Primary goal:** Turn a conventional developer portfolio into an
explorable world that introduces Aksht's professional identity,
cybersecurity work, projects, learning, writing, and contact details
through environmental storytelling.

------------------------------------------------------------------------

## 1. The core concept

The portfolio is a mysterious house standing alone in a vast, silent
swamp. The visitor arrives by a small wooden boat and discovers an old,
suspicious-looking caretaker near a moss-covered wooden deck. The
caretaker explains that the house contains the knowledge of a certain
person---and invites the visitor to discover who that person is and why
they have arrived.

The house is the portfolio. Each room represents a different part of
Aksht's identity:

-   The entrance room introduces the person behind the work.
-   The certificate room presents education, training, and
    certifications.
-   The laboratory presents projects and technical experiments.
-   The library or archive presents blogs, notes, and written work.
-   The contact corner makes it possible to connect through email and
    professional platforms.

The experience should feel like a small atmospheric exploration game,
not a normal website with a 3D background. The visitor should be able to
walk around, inspect objects, interact with characters, hear dialogue,
and discover content naturally.

### Main message

> A portfolio is usually a list of things someone has done. This one is
> a place you can explore to understand the person who did them.

The world should create curiosity, but the information must remain easy
to find. The experience is an unusual presentation layer for a practical
portfolio---not a puzzle that hides essential career information.

------------------------------------------------------------------------

## 2. Art direction and atmosphere

### Outside: the swamp

The exterior should feel isolated, old, mysterious, and slightly
unsettling without becoming a horror game.

**Environment** - A broad, quiet swamp surrounded by darkness and
distant fog. - A single old building standing in the middle of the
emptiness. - A small wooden boat floating or resting near the
approach. - A weathered wooden deck extending from the shore toward the
entrance. - Moss-covered boulders, roots, wet stones, reeds, and patches
of swamp grass. - Sparse environmental movement: drifting fog, slow
water ripples, moving leaves, and occasional insects or fireflies. - No
visible city, road, other buildings, or modern skyline.

**Building** - A tall, unusual structure with a strong silhouette and
sharp architectural lines. - Large, long, clear glass windows. - Dark,
swamp-toned exterior materials: aged timber, dark stone, oxidised metal,
and damp surfaces. - Moss growing along selected window edges, roof
joints, stone seams, and lower walls. - Warm, muted light leaking
through the glass to contrast with the cold exterior. - The house should
look intriguing and inhabited, not abandoned.

**Suggested palette** - Deep swamp green: `#17251F` - Wet moss:
`#52634A` - Dark pine: `#0B1714` - Mud brown: `#40352B` - Weathered
wood: `#66513B` - Fog grey: `#9AA39A` - Interior amber: `#D6A66A` -
Glass reflections: cool grey-green with restrained highlights

Avoid oversaturated greens, neon cyberpunk colours, and excessive
horror-red lighting.

### Interior: a different world

Crossing the doorway should feel like entering a separate reality. The
exterior is cold, damp, and quiet; the interior is intimate, warm, and
full of clues.

-   Use a noticeable but smooth transition in lighting, sound, fog, and
    colour temperature.
-   Keep the interior compact enough to explore comfortably.
-   Make the room feel lived-in: books, notes, equipment, a desk,
    cables, shelves, personal objects, and small imperfections.
-   Use warm pools of light against darker corners.
-   Give each doorway a distinct visual identity so visitors understand
    where it leads.

The interior should reveal personality through objects rather than
relying on a large biography paragraph.

------------------------------------------------------------------------

## 3. Opening sequence and caretaker interaction

### Arrival

1.  Load into a wide view of the swamp and the house.
2.  Let the visitor see the boat, deck, house, caretaker, and
    surrounding environment.
3.  Start with subtle ambient audio only after the visitor interacts
    with the page, respecting browser autoplay restrictions.
4.  Provide a clear **Start Exploring** prompt.
5.  Move the camera into the playable third-person view.

### The caretaker

An old man stands near the wooden deck. His outfit should be shady and
weathered: a long dark coat, layered clothing, boots, and a hat or hood.
His appearance should be original and stylised rather than based on a
real person.

He should have: - Idle breathing and weight-shift animation. - Subtle
head and eye movement toward the player. - A small gesture when the
player approaches. - A short interaction animation when clicked or
approached. - A visible interaction prompt such as **Talk**.

### Dialogue

The caretaker's first line:

> "This house contains the knowledge of a certain person. Go find out
> what you are here for."

Present the dialogue in a game-style text panel and speak it aloud using
the browser's speech synthesis capability where supported.

**Interaction requirements** - Text must always be available, even if
speech is unavailable or disabled. - Add a mute / voice toggle. - Do not
play speech automatically before the visitor has interacted. - Allow the
visitor to replay the line. - Use a calm, older-sounding voice where the
browser offers a suitable voice; do not promise a specific voice because
availability varies by device and browser. - Add subtitles and a
typewriter-style text reveal. - Keep dialogue short and skippable.

The caretaker can later provide optional hints about the rooms, but must
not become a required gate to the portfolio.

------------------------------------------------------------------------

## 4. Third-person gameplay and controls

The visitor controls a third-person character. The camera follows from
behind and slightly above, with smooth movement and collision-aware
positioning.

### Desktop controls

  Action             Control
  ------------------ ----------------------------------
  Move               `W`, `A`, `S`, `D` or arrow keys
  Look around        Mouse movement / drag
  Interact           `E` or left click
  Run                `Shift`
  Pause / settings   `Esc`
  Help               `H`

### Mobile controls

-   On-screen virtual joystick on the lower-left.
-   Contextual interact button on the lower-right.
-   Optional swipe area for camera rotation.
-   Large touch targets with comfortable spacing.
-   Do not require a physical keyboard or mouse.
-   Support both portrait and landscape layouts; landscape can be the
    preferred gameplay orientation, but portrait must remain usable.

### Camera and movement

-   Smooth acceleration and deceleration.
-   No sudden camera snapping.
-   Camera collision handling near walls and objects.
-   Character should face the direction of travel.
-   Use a restrained run animation and natural turning.
-   Keep movement speed comfortable for exploration.
-   Provide a reduced-motion option and a non-game navigation fallback.

### Accessibility and usability

-   Include a **Skip Exploration / View Portfolio** option.
-   Provide a simple navigation panel listing About, Certificates,
    Projects, Blog, and Contact.
-   All important content must be reachable without precise timing, fast
    reactions, or solving puzzles.
-   Support keyboard focus and readable text.
-   Respect reduced-motion preferences.
-   Provide captions for all spoken dialogue and meaningful audio cues.

------------------------------------------------------------------------

## 5. The entrance room: who is Aksht?

This is the first interior room and the emotional centre of the
experience.

It should feel like a personal study, not a corporate reception area.
The visitor should notice small objects that suggest the owner's
interests and personality.

### Environmental storytelling objects

Use original, code-generated 3D props: - A desk with a laptop showing a
stylised terminal. - A few books, notebooks, and loose pages. - A clock,
desk accessories, and carefully placed personal objects. - A small
frog-shaped lamp. Its eyes or body can glow softly when switched on. - A
wall board with pinned notes and a subtle project timeline. - A framed,
stylised 3D portrait or avatar of Aksht.

**Portrait requirement:** The uploaded photograph is a visual reference
for the avatar's general appearance only. Do not embed the photograph as
a texture or image. Create a simple original 3D character representation
procedurally. The user should be recognisable in spirit, but the result
does not need photorealistic facial likeness.

The frog lamp should have: - A gentle idle glow. - A click-to-toggle
light interaction. - A small animation when switched on. - A soft switch
or electrical sound generated in code.

### About interaction

Clicking the portrait or desk object opens an in-world information panel
with: - Name: Aksht Rana - Professional focus: Cybersecurity, SOC
operations, and blue-team security. - Education: B.Tech in Computer
Science and Engineering. - Career direction: Building practical
defensive-security skills and developing useful technical tools. - A
concise personal introduction.

Keep the content editable from a central data file. Do not hard-code the
same biography in multiple components.

------------------------------------------------------------------------

## 6. Certificate room: the archive

A doorway from the entrance room leads to a quieter archive.

**Visual design** - Tall shelves, drawers, folders, framed certificates,
and a warm desk lamp. - Certificates can appear as physical cards or
frames arranged around the room. - Hovering or selecting a certificate
highlights it. - Clicking opens a readable detail panel.

**Certificate detail panel** - Certificate or course title. - Issuing
organisation. - Completion date, if known. - Short description. -
Credential URL, if one exists.

Use verified certificate data only. Do not invent certificate IDs, issue
dates, grades, or credential links. If a detail is missing, omit it or
mark it as not supplied.

Add filters such as Cybersecurity, Training, Virtual Experience, and
Other. On mobile, use a simple scrollable certificate collection inside
the room rather than requiring the visitor to aim at small objects.

------------------------------------------------------------------------

## 7. The laboratory: projects and technical experiments

The laboratory is the main technical showcase. It should feel like a
working research lab where someone is experimenting with systems,
signals, malware samples, and unusual digital phenomena.

### Visual design

-   A dim, spacious lab with glass containers, monitors, cables,
    instruments, and workbenches.
-   A scientist character working on an experiment.
-   Procedural liquid, particle, electrical, and holographic effects.
-   A central experiment table with a contained, evolving visual effect.
-   Monitors displaying stylised terminal output, network activity,
    logs, or analysis graphs.
-   No external screenshots or image assets; all props and effects
    should be built procedurally.

### Scientist character

The scientist should: - Have a looping work animation. - Occasionally
adjust equipment or inspect a monitor. - React when the player
approaches. - Look toward the player when an experiment is selected. -
Avoid blocking the room or the interactive project objects.

### Project interaction

Each project is represented by a physical experiment, machine, specimen
container, or monitor. Selecting one opens a game-style project popup.

Each popup should include: - Project title. - Problem it addresses. -
What it does. - Technologies used. - A concise explanation of the
implementation. - What was learned or improved. - Links to GitHub or a
live demo, when available.

Initial project content should include the **Phishing Detector** as a
featured project. Its description should accurately reflect the
implemented capabilities, such as analysing suspicious URLs, phishing
emails, logs, PCAP files, and deepfake-related media where those
features are present in the published version. Confirm the current
repository state before presenting any feature as complete.

Other projects should be added from a central project data file. Do not
invent projects or claim unfinished features are production-ready.

### Lab interactions

-   Clicking a specimen container opens its project details.
-   Clicking a monitor opens a larger readable panel.
-   Selecting another project smoothly changes the lab's active
    experiment.
-   Add subtle particle movement and machine sounds.
-   Make every interaction possible by touch as well as mouse and
    keyboard.

------------------------------------------------------------------------

## 8. Blog and knowledge archive

Create a library corner or a separate archive doorway for blogs,
technical notes, and learning logs.

**Visual design** - A small reading nook with shelves, paper notes, and
a desk. - A floating book or archive terminal that opens the writing
collection. - A quiet, focused lighting zone distinct from the
laboratory.

**Blog listing** - Title. - Short excerpt. - Publication date, if
known. - Category or topic. - Reading time, if available. - Link to the
full article.

Selecting a post opens a clean reading panel. Long-form writing must be
comfortable to read on a phone and must not be trapped inside a tiny 3D
object.

Use actual published posts. If there are no posts yet, show a simple
empty state such as **The archive is still being written** rather than
generating fictional articles.

------------------------------------------------------------------------

## 9. Contact corner: the owl messenger

A quiet corner contains an owl perched on a stand or beam. It acts as
the contact guide.

### Owl interaction

-   The owl blinks, turns its head, and occasionally ruffles its
    feathers.
-   When selected, it looks toward the visitor and opens a contact
    panel.
-   A small wing animation accompanies the interaction.
-   A soft, original hoot or chime can play, with a mute option.

### Email action

Clicking **Write a message** opens the visitor's default email
application using a `mailto:` link with a prefilled subject and body.

Suggested subject:

**Hello Aksht --- Let's Connect**

Suggested body:

**Hi Aksht,**

**I explored your portfolio and would like to connect with you
about...**

**Regards,**

Use the supplied email address: align.akshtrana@gmail.com.
Do not invent one.

### Contact frames

Display small, readable frames for: - LinkedIn:
`https://www.linkedin.com/in/aksht-rana-009515373/` - GitHub:
`https://github.com/AkshtRana-prog` - Portfolio / professional profile,
if needed. - Mobile number, only after Aksht supplies and explicitly
approves the number for public display.

Each frame should have a clear label and open the correct destination.
Do not hide contact links behind an interaction that is difficult to
discover.

------------------------------------------------------------------------

## 10. Animation, sound, materials, and shaders

The entire world should be generated in code. No photographs, stock
images, downloaded textures, or pre-rendered environment images should
be required.

### Procedural geometry and textures

Use code-generated geometry and materials for: - Building walls, roof,
windows, frames, deck, boat, rocks, roots, furniture, and shelves. -
Moss patches, wet ground, swamp water, reeds, and vegetation. - Frog
lamp, owl, caretaker, scientist, and player character. - Books, papers,
equipment, monitors, and laboratory props.

Use procedural shaders or generated texture data for: - Moss and damp
stone. - Aged wood grain. - Water ripples and reflections. - Fog and
atmospheric depth. - Glass tint, roughness, and reflections. - Subtle
surface wear and dirt.

Avoid excessive shader complexity on mobile devices.

### Animation checklist

  Element         Animation
  --------------- ------------------------------------------------
  Swamp water     Slow ripples and gentle movement
  Fog             Low-speed drifting layers
  Vegetation      Subtle wind movement
  Fireflies       Slow, random-looking glow movement
  Boat            Gentle floating / bobbing
  Caretaker       Breathing, head turn, greeting gesture
  Door            Handle movement and smooth opening
  Frog lamp       Toggle, glow pulse, small reaction
  Scientist       Working loop, occasional equipment interaction
  Lab equipment   Lights, rotating parts, particle effects
  Owl             Blinking, head turns, wing movement
  UI panels       Smooth fade, scale, and slide transitions

All animations should have a consistent visual language: deliberate,
smooth, and slightly understated.

### Sound design

Generate simple original sounds through the Web Audio API where
practical: - Swamp ambience: soft wind, water, and distant insects. -
Boat: gentle wood creak and water movement. - Door: low wooden creak. -
UI interaction: soft click or tonal cue. - Lab: quiet electrical hum and
occasional equipment sounds. - Owl: short original synthetic hoot or
chime. - Dialogue: browser text-to-speech.

Do not use copyrighted music or sound recordings. Audio must have master
volume and individual voice / ambience controls. Start audio only after
a clear user gesture.

------------------------------------------------------------------------

## 11. Technical implementation proposal

### Recommended stack

-   **Application:** React + Vite + TypeScript.
-   **3D rendering:** Three.js through React Three Fiber.
-   **3D helpers:** Drei, where useful.
-   **Physics and collisions:** Rapier through a compatible React
    integration, or a lightweight custom collision system if the scene
    does not need full physics.
-   **Styling:** CSS modules or Tailwind for accessible 2D interface
    elements.
-   **Animation:** Three.js animation system and React state; use a
    dedicated animation library only where it adds value.
-   **Audio:** Web Audio API and browser Speech Synthesis API.
-   **Routing:** React Router or a simple in-world navigation state.
-   **Content:** Centralised TypeScript or JSON data files.

Keep the 3D world and the readable portfolio interface as separate
layers. The world provides discovery; conventional HTML panels provide
accessible, searchable, responsive content.

### Suggested project structure

``` text
src/
  app/
    App.tsx
    routes.ts
  world/
    WorldCanvas.tsx
    scenes/
      SwampScene.tsx
      HouseInterior.tsx
      EntranceRoom.tsx
      CertificateRoom.tsx
      LaboratoryRoom.tsx
      ArchiveRoom.tsx
    environment/
      SwampWater.tsx
      Fog.tsx
      Vegetation.tsx
      Building.tsx
      WoodenDeck.tsx
      Boat.tsx
    characters/
      Player.tsx
      Caretaker.tsx
      Scientist.tsx
      Owl.tsx
    objects/
      FrogLamp.tsx
      Portrait.tsx
      InteractiveObject.tsx
    materials/
      mossMaterial.ts
      woodMaterial.ts
      waterMaterial.ts
      glassMaterial.ts
    controls/
      DesktopControls.tsx
      MobileControls.tsx
      ThirdPersonCamera.tsx
    systems/
      InteractionSystem.ts
      SceneTransition.ts
      AudioManager.ts
      DialogueManager.ts
      PerformanceManager.ts
  interface/
    HUD.tsx
    DialoguePanel.tsx
    ProjectPanel.tsx
    CertificatePanel.tsx
    BlogPanel.tsx
    ContactPanel.tsx
    SettingsPanel.tsx
    NavigationFallback.tsx
  content/
    profile.ts
    projects.ts
    certificates.ts
    posts.ts
    contacts.ts
  audio/
    proceduralAudio.ts
    speech.ts
  styles/
    global.css
```

This is a suggested organisation, not a requirement to create every file
immediately. Keep components modular and avoid building the entire
experience in one oversized component.

------------------------------------------------------------------------

## 12. Interaction architecture

Use a consistent interaction system so that every clickable object
behaves predictably.

Each interactive object should define: - A unique ID. - A display
name. - An interaction prompt. - An interaction type. - The action to
perform. - An optional sound. - An optional animation trigger. - A
keyboard and touch equivalent.

Example conceptual object definition:

``` ts
type WorldInteraction = {
  id: string;
  label: string;
  prompt: string;
  kind: "dialogue" | "project" | "certificate" | "blog" | "contact" | "toggle";
  targetId?: string;
};
```

The interaction manager should: 1. Detect the nearest valid object. 2.
Display a clear prompt. 3. Support keyboard, mouse, and touch
activation. 4. Trigger the object's animation and sound. 5. Open the
relevant accessible HTML panel. 6. Restore player control when the panel
closes.

Do not require the player to click tiny meshes. Use generous invisible
interaction zones around objects.

------------------------------------------------------------------------

## 13. Performance and responsive delivery

A visually rich world is only successful if it runs reliably.

### Performance targets

-   Aim for a stable 30 FPS on supported mid-range mobile devices and 60
    FPS on capable desktops.
-   Load the exterior first, then load interior rooms when needed.
-   Use level of detail for distant geometry.
-   Limit dynamic lights and expensive transparent effects.
-   Use instancing for repeated vegetation, stones, and small props.
-   Use compressed geometry and efficient material reuse where
    appropriate.
-   Avoid unnecessary real-time reflections; use simpler environment
    approximations on mobile.
-   Provide a low-quality graphics mode.
-   Detect WebGL support and show a useful fallback if unavailable.

### Loading experience

-   Show a minimal loading screen with the house silhouette or a simple
    procedural animation.
-   Display loading progress where measurable.
-   Do not leave the visitor staring at a blank canvas.
-   If 3D fails, display the complete portfolio in a clean accessible 2D
    layout.

### Device testing

Test at minimum: - Android phone with touch controls. - iPhone / iOS
Safari where available. - Windows laptop with keyboard and mouse. -
Desktop with a high-resolution display. - Narrow viewport and portrait
orientation. - Reduced-motion and muted-audio settings.

------------------------------------------------------------------------

## 14. Content model

Keep all personal and professional details in one editable source of
truth.

Example:

``` ts
export const profile = {
  name: "Aksht Rana",
  role: "Cybersecurity / Blue Team",
  education: "B.Tech, Computer Science and Engineering",
  introduction: "A short, verified introduction goes here.",
  email: "align.akshtrana@gmail.com",
  phone: "7876661822",
  linkedin: "https://www.linkedin.com/in/aksht-rana-009515373/",
  github: "https://github.com/AkshtRana-prog",
};
```

Projects, certificates, and blog posts should follow similarly
structured data. Use real dates and links only when confirmed. Keep
content separate from the 3D presentation so the portfolio can be
updated without rebuilding the world.

------------------------------------------------------------------------

## 15. Visual and interaction rules

**Do** - Make the environment atmospheric and memorable. - Keep the
house and its rooms easy to understand. - Make objects feel tactile
through animation, lighting, and sound. - Use clear interaction
prompts. - Make text panels readable and responsive. - Keep the
experience playable with touch, keyboard, and mouse. - Offer direct
access to professional information at all times. - Use procedural
materials and geometry to honour the no-image-assets requirement.

**Do not** - Turn the portfolio into a horror game. - Make the swamp so
dark that the building is hard to see. - Hide essential information
behind obscure secrets. - Make every object clickable; interactions
should be meaningful. - Use large blocks of text floating in 3D space. -
use external photographs or stock images. - rely on sound to communicate
important information. - invent certificates, projects, articles,
contact details, or professional achievements. - sacrifice mobile
performance for decorative effects.

------------------------------------------------------------------------

## 16. Development phases

### Phase 1 --- Playable foundation

-   Set up React, TypeScript, Three.js, and React Three Fiber.
-   Build the swamp ground, water, fog, house exterior, deck, and boat.
-   Add the third-person player controller and camera.
-   Add desktop and mobile controls.
-   Create the caretaker and first dialogue interaction.

**Acceptance test:** A visitor can enter the world, move around,
approach the caretaker, and read the opening dialogue on both desktop
and mobile.

### Phase 2 --- House and interior

-   Build the building shell and glass windows.
-   Add the entrance room and room transitions.
-   Add the desk, portrait avatar, frog lamp, and About panel.
-   Add collision boundaries and navigation fallback.

**Acceptance test:** The visitor can enter the house, explore the
entrance room, and open the About panel.

### Phase 3 --- Portfolio rooms

-   Build the certificate room and data-driven certificate panels.
-   Build the laboratory, scientist, and project interactions.
-   Build the blog archive and reading panels.
-   Build the owl contact corner and working contact links.

**Acceptance test:** Every major portfolio section contains real,
editable content and works without relying on 3D precision.

### Phase 4 --- Atmosphere and polish

-   Add procedural materials and shaders.
-   Add animations and original procedural sound.
-   Add voice dialogue, subtitles, and audio settings.
-   Improve lighting, reflections, fog, and scene transitions.

**Acceptance test:** Every major interactive object has a deliberate
response, and all audio can be muted.

### Phase 5 --- Optimisation and release

-   Add quality settings and reduced-motion support.
-   Optimise geometry, lights, shaders, and loading.
-   Test mobile and desktop.
-   Add error handling and 2D fallback.
-   Check all content, links, accessibility, and privacy.

**Acceptance test:** The portfolio remains usable on supported mobile
and desktop browsers, including when 3D or audio features are
unavailable.

------------------------------------------------------------------------

## 17. Definition of done

The redesign is complete when:

-   [ ] The visitor arrives in a fully procedural swamp environment.
-   [ ] The building has a gloomy swamp palette, large clear windows,
    and visible moss growth.
-   [ ] A wooden boat, deck, mossy boulders, and caretaker are present.
-   [ ] The caretaker can be interacted with and delivers the opening
    line as text and optional voice.
-   [ ] The visitor can explore in third person on desktop and mobile.
-   [ ] The house interior feels like a distinct, warmer world.
-   [ ] The entrance room introduces Aksht through meaningful objects
    and a stylised procedural portrait.
-   [ ] The frog lamp is interactive.
-   [ ] The certificate room displays verified credentials.
-   [ ] The laboratory contains a working scientist character and
    data-driven project popups.
-   [ ] The Phishing Detector is represented accurately.
-   [ ] The blog archive displays real posts or a truthful empty state.
-   [ ] The owl opens a prefilled email draft.
-   [ ] LinkedIn and GitHub links work; phone display is opt-in.
-   [ ] Objects have appropriate animations, materials, and sound
    feedback.
-   [ ] No external image assets are required for the designed world.
-   [ ] Audio has user controls and never autoplays unexpectedly.
-   [ ] All important content is available through readable HTML panels.
-   [ ] A conventional navigation fallback exists.
-   [ ] The site has been tested on mobile and desktop.
-   [ ] Performance and accessibility have been checked.

------------------------------------------------------------------------

## 18. Final creative direction

Build this as a small, atmospheric exploration game with the polish of
an interactive game environment and the clarity of a professional
portfolio.

The visitor should first feel curiosity, then discover the person, then
understand the work. The swamp is the invitation. The house is the
story. The rooms are the evidence.

**The experience should leave visitors with one clear impression: they
did not just scroll through Aksht Rana's portfolio---they explored a
world built to introduce him.**
