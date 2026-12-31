# Boga ng Bayan

An interactive New Year's fireworks display for [Manila Bay](https://earl146.github.io/boga-ng-bayan/). Open `index.html` in a modern browser, or serve this directory as static files. No install, backend, account, or build step is required.

## Controls

Click, tap, or drag across the sky. The six firework buttons launch a preview and keep that style selected. Use **1–6** to select and fire, **Space** to fire again with the sky focused, **A** for Auto show, **M** for effects, **W** for Skywrite and **F** for the Grand Finale. **Escape** exits a special sequence. The year in the finale follows the device's calendar, looking ahead to January in December.

Skywrite accepts up to 18 characters. The share link contains the message in the URL fragment. Anyone with that link can read the message. It is rendered as points of light on the device. The sound starts muted. With reduced motion enabled, the opening display is still until the visitor starts a show or launches a firework.

## Assets

The browser draws the fireworks, reflections, stars, previews and lettering using Canvas 2D. The sounds come from filtered noise in Web Audio. The interface uses [Outfit](assets/Outfit-LICENSE.txt) under the SIL Open Font License. The social preview uses the same firework renderer as the site.

The [Manila Bay background](assets/bay.webp) was generated using the built-in OpenAI ImageGen tool and encoded as WebP. It is a stylized scene. The final prompt follows.

> Use case: stylized-concept. Asset type: high-fidelity background art for an interactive midnight fireworks experience. Create a beautiful cinematic ultra wide 16:9 landscape 2048x1152, a richly detailed, almost photoreal anime background painting seen from out on the water looking across Manila Bay on New Year's Eve, Philippines. Absolutely NO fireworks or streaks in this background, they will be drawn over it. Composition is crucial. The upper 62 percent of the frame is wide open, intensely dark ink navy-blue night sky with sparse tiny white pinprick stars, extremely subtly textured atmosphere, a few very thin wisps of blue clouds low in the sky with violet edges. Vast dark negative space in the whole upper center. A subtle band of radiant cobalt, iris violet and warm blush sky glow very close to the horizon. A detailed shore skyline runs edge-to-edge across the lower part of the image with the level waterline precisely 76% down the frame. On the LEFT third a cluster of distinctive modern Makati residential skyscrapers and hotels with hundreds of tiny warm lit windows, rooftop antennas and red beacons, tallest buildings reach about 54% down the image. Lower, hazier distant skyline in center. On the RIGHT third a recognizable beautifully lit, detailed violet and warm pink MOA Eye Ferris wheel, modest in size about 15% of frame height, flanked by hotels, dark silhouettes of palm trees and lots of strings of tiny golden lights lining the shore. Bottom 24% open dark rippling sea with long broken shimmering reflections of the gold, blue and pink city lights. Wide tranquil and magical, warm against cool, luminous crisp details, natural exposure, elegant deep contrast, clean composition, no heavy silhouettes up close, no foreground objects or people. No moon, no meteors, no fireworks, no visible text, no words or signs, no logos, no watermark, no interface, no borders.
