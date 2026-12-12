// Previous: none
// Current: 5.6.4

```javascript
const TOKYO = [35.6812, 139.7671];
const map = (doc, images, options) => {
    const block = doc.querySelector('.mgl-skeleton-canvas');
    if (!block) return;
    const engine = options.map_engine;
    const token = encodeURIComponent(options[`${engine}_token`] || '');
    const zoom = Math.min(18, Math.max(1, Number(options.map_zoom) || 10));
    const json = (text) => { try { return JSON.parse(text); } catch (e) { return null; } };
    block.style.cssText += ';position:relative;overflow:hidden';

    if (engine !== 'openstreetmap' || !token) {
        block.style.setProperty('background', 'none', 'important');
        block.innerHTML = '<p style="margin:0;height:100%;display:flex;align-items:center;justify-content:center;color:#64748b;font:22px sans-serif">Enter a token to see the map.</p>';
        return;
    }

    if (engine === 'googlemaps') {
        const frame = doc.createElement('iframe');
        frame.style.cssText = 'border:0;width:100%;height:100%;display:block';
        const config = JSON.stringify({ center: { lat: TOKYO[0], lng: TOKYO[1] }, zoom, styles: json(options.googlemaps_style) || [] }).replace(/</g, '\\u003c');
        frame.srcdoc = `<body style="margin:0"><div id="map" style="height:100vh"></div><script>function init() { new google.maps.Map(document.getElementById('map'), ${config}); }</script><script async src="https://maps.googleapis.com/maps/api/js?key=${token}&callback=init"></script></body>`;
        block.replaceChildren(frame);
        return;
    }

    const style = json(options.mapbox_style);
    const { url, size, z } = {
        openstreetmap: { url: 'https://a.tile.openstreetmap.org/{z}/{x}/{y}.png', size: 256, z: zoom },
        maptiler: { url: `https://api.maptiler.com/maps/basic/{z}/{x}/{y}.png?key=${token}`, size: 256, z: zoom },
        mapbox: { url: `https://api.mapbox.com/styles/v1/${style?.username && style?.style_id ? `${style.username}/${style.style_id}` : 'mapbox/streets-v12'}/tiles/{z}/{x}/{y}?access_token=${token}`, size: 512, z: zoom - 1 },
    }[engine] || {};
    if (!url) return;
    const count = 2 ** z;
    const x = (TOKYO[1] + 180) / 360 * count;
    const y = (1 - Math.asinh(Math.tan(TOKYO[0] * Math.PI / 180)) / Math.PI) / 2 * count;
    const [across, down] = [Math.ceil(600 / size), Math.ceil(500 / size)];
    let html = '';
    for (let i = Math.floor(x) - across; i <= Math.floor(x) + across; i++) {
        for (let j = Math.floor(y) - down; j < Math.floor(y) + down; j++) {
            if (i < 0 || j < 0 || i >= count || j >= count) continue;
            html += `<img alt="" src="${url.replace('{z}', z).replace('{x}', i).replace('{y}', j)}" style="position:absolute;width:${size}px;height:${size}px;max-width:none;left:calc(50% + ${Math.round((i - x) * size)}px);top:calc(50% + ${Math.round((j - y) * size)}px)">`;
        }
    }
    block.innerHTML = html;
};

const ARROW = (points) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#333" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="${points}"/></svg>`;

const carousel = (doc, images, options) => {
    const win = doc.defaultView;
    const root = doc.querySelector('.mgl-carousel');
    const track = doc.querySelector('.meow-carousel-track');
    if (!root || !track) return;

    const height = track.getBoundingClientRect().height;
    const strip = doc.createElement('div');
    strip.style.cssText = `display:flex;height:100%;gap:${Number(options.carousel_gutter) || 0}px`;
    images.forEach(([w, h], index) => {
        const slide = doc.createElement('div');
        slide.className = 'mgl-skeleton-canvas';
        slide.dataset.n = index + 1;
        slide.style.cssText = `position:relative;flex:0 0 auto;height:100%;width:${Math.round(height * w / h)}px`;
        strip.appendChild(slide);
    });
    track.style.overflow = 'hidden';
    track.replaceChildren(strip);

    const dots = [...doc.querySelectorAll('.meow-carousel-nav-dot')];
    const thumbnails = [...doc.querySelectorAll('.meow-carousel-nav-thumbnail')];
    const show = (index, animated = true) => {
        index = (index + images.length) % images.length;
        win.mglSlide = index;
        const slide = strip.children[index];
        const centred = track.clientWidth / 2 - (slide.offsetLeft - strip.offsetLeft) - slide.offsetWidth / 2;
        strip.style.transition = animated ? 'transform .35s ease' : 'none';
        strip.style.transform = `translateX(${Math.max(0, Math.max(track.clientWidth - strip.scrollWidth, centred))}px)`;
        [dots, thumbnails].forEach(items => items.forEach((item, i) => item.classList.toggle('active', i === index)));
    };
    [dots, thumbnails].forEach(items => items.forEach((item, i) => { item.style.cursor = 'pointer'; item.onclick = () => show(i); }));

    if (options.carousel_arrow_nav_enabled) {
        [['meow-carousel-prev-btn', '15 18 9 12 15 6', -1], ['meow-carousel-next-btn', '9 18 15 12 9 6', 1]].forEach(([className, points, step]) => {
            const arrow = doc.createElement('div');
            arrow.className = className;
            arrow.innerHTML = ARROW(points);
            arrow.onclick = () => show(win.mglSlide + step);
            root.appendChild(arrow);
        });
    }
    show(win.mglSlide || 0, false);
    win.onresize = () => show(win.mglSlide, true);
};

export const extras = { map, carousel };
```