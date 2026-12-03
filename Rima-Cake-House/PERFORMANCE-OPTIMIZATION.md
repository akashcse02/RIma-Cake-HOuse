# Rima Cake House — Performance Optimization

## Changes
- Route-level lazy loading: each page is downloaded when opened, instead of loading every route in the first bundle.
- Removed blur filters from route transitions to reduce GPU/compositing work.
- Replaced scroll-progress React state updates with requestAnimationFrame + CSS transform.
- Removed animated full-screen background-position; kept a static premium gradient.
- Reduced always-on floating decorations and removed expensive drop-shadow/blur filters.
- Added adaptive lightweight motion for reduced-motion, touch/coarse-pointer, save-data, low-memory and low-core devices.
- Reduced home hero image sizes and added eager/high-priority loading for the first hero image; other home images use lazy loading and async decoding.
- Reduced GSAP timeline workload and slowed the autoplay interval.
- Disabled product-card 3D tilt on touch/low-power devices.

## Build
From `frontend`: `npm install` then `npm run build`.
The production output is generated in `frontend/dist`.

## Notes
All existing routes and API calls were retained. This is a client-side performance pass; actual speed still depends on the local machine, MongoDB response time, image network speed and installed dependencies.
