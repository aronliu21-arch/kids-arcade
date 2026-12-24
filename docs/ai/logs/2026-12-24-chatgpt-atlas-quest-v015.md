# 2026-12-24 — Atlas Quest v0.15

- Request: map doesn't look right; attached mobile screenshot clipped horizontally.
- Data: public-domain U.S. Census Bureau TIGERweb Census2020/Hydro/MapServer/1 (area hydrography) and TIGERweb/tigerWMS_PhysicalFeatures/MapServer/1 (primary roads). Derived local vector map projected consistently, simplified for education, not navigation. Landmark positions approximate. Credit shown on map. No new network dependency.
- Changes: real water, islands, roads; mission marker and ferry/bridge route coordinates revised; map expansion while narration continues; constrain mobile layout. No chapter sequence, voices or save changes.
- Tests: node syntax, 3 viewport SVG crops rendered and inspected, all mission map pins within correct views, spatial ordering and focus marker checks. Full browser layout, physical iOS and all-chapter playtest pending; browser shell missing and download denied.
- Registry synchronized with current main for affected version/menu; offline manifest unchanged because all files existed before.
- Version: 0.15; arcade menu 1.79.
