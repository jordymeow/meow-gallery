// Previous: none
// Current: 5.6.4

```jsx
const { useState, useEffect } = wp.element;
import { NekoBlock, NekoInput, NekoTextArea, NekoSlider, NekoSelect, NekoOption, NekoCheckbox, NekoQuickLinks, NekoLink } from '@neko-ui';
import { LayoutPreview, DEVICES } from './LayoutPreview';

const css = `
.mgl-layouts-bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; }
.mgl-layouts-settings { display: flex; flex-wrap: wrap; align-items: flex-end; gap: 14px 20px; margin: 14px 0 6px; }
.mgl-layouts-field { display: flex; flex-direction: column; gap: 5px; }
.mgl-layouts-field > span { color: #64748b; font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: .06em; }
.mgl-layouts-field .neko-select { width: 120px; }
.mgl-layouts-range { display: flex; align-items: center; gap: 8px; }
.mgl-layouts-range .neko-input { width: 64px; }
.mgl-layouts-hint { flex-basis: 100%; margin: 0; color: #64748b; font-size: 12px; }
.mgl-layouts-body { display: flex; flex-wrap: wrap; gap: 16px; align-items: flex-start; margin-top: 12px; }
.mgl-layouts-side { flex: 0 0 300px; box-sizing: border-box; display: flex; flex-direction: column; gap: 12px; padding: 16px;
  background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; }
.mgl-layouts-side-title { margin: 4px 0 0; color: #64748b; font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: .06em; }
.mgl-layouts-side-title:first-child { margin-top: 0; }
.mgl-layouts-preview { flex: 1 1 420px; min-width: 0; padding: 16px; background: #f1f5f9; border: 1px solid #e2e8f0; border-radius: 12px; }
.mgl-preview { position: relative; height: 440px; overflow: hidden; }
.mgl-preview-frame { margin: 0 auto; overflow: hidden; border-radius: 8px; background: #fff; box-shadow: 0 1px 3px rgba(15, 23, 42, .12); transition: width .2s ease; }
.mgl-preview-frame iframe { display: block; border: 0; transform-origin: 0 0; }
.mgl-preview.is-cropped::after { content: ''; position: absolute; left: 0; right: 0; bottom: 0; height: 56px; pointer-events: none;
  background: linear-gradient(rgba(241, 245, 249, 0), #f1f5f9); }
.mgl-preview-error { margin: 0 0 10px; color: var(--neko-red, #d63638); }
`;

const LAYOUTS = [
    { value: 'tiles', title: 'Tiles' },
    { value: 'masonry', title: 'Masonry' },
    { value: 'justified', title: 'Justified' },
    { value: 'square', title: 'Square' },
    { value: 'cascade', title: 'Cascade' },
    { value: 'horizontal', title: 'Horizontal' },
    { value: 'carousel', title: 'Carousel' },
    { value: 'map', title: 'Map' },
];

const FREE_LAYOUTS = ['tiles', 'masonry', 'justified', 'square', 'cascade', 'horizontal'];

const MAP_ENGINES = [
    { value: 'googlemaps', label: 'Google Maps' },
    { value: 'mapbox', label: 'MapBox' },
    { value: 'maptiler', label: 'MapTiler' },
    { value: 'openstreetmap', label: 'OpenStreetMap (light traffic)' },
];

const DENSITIES = [
    { value: 'low', label: 'Low' },
    { value: 'medium', label: 'Medium' },
    { value: 'high', label: 'High' },
];

const LayoutsTab = ({ options, busy, updateOption, layouts = FREE_LAYOUTS }) => {
    const [layout, setLayout] = useState(layouts.includes(options?.layout) ? options.layout : layouts[0]);
    const [device, setDevice] = useState('desktop');
    const suffix = device === 'desktop' ? '' : `_${device}`;
    const deviceLabel = DEVICES[device].label;

    const [draft, setDraft] = useState({});
    const [slid, setSlid] = useState({});
    useEffect(() => {
        const typing = document.activeElement?.name;
        setDraft(current => typing in current ? { [typing]: current[typing] } : {});
        setSlid({});
    }, [options]);

    const onTyping = (e) => {
        const { name, type, value } = e.target;
        if (name || type === 'number' && value !== '') {
            setDraft(current => ({ ...current, [name]: value }));
        }
    };

    const previewOptions = Object.fromEntries(Object.entries({ ...options, ...draft }).filter(([key]) => key.startsWith(`${layout}_`)
        || (layout === 'map' && /^(googlemaps|mapbox|maptiler)_/.test(key))));

    const field = (label, control) =>
        <label className="mgl-layouts-field"><span>{label}</span>{control}</label>;

    const number = (label, name, { min = 0, max, step = 1, fallback } = {}) => {
        const saved = options?.[name] || fallback || 0;
        const current = Number(draft[name] ?? saved) || 0;
        return <div className="mgl-layouts-field" key={name}>
            <span>{label}</span>
            <div className="mgl-layouts-range">
                <NekoSlider name={name} value={Math.max(min, current)} min={min} max={Math.max(max, current)} step={step}
                    showLabels={false} style={{ width: 150, paddingTop: 0 }}
                    onChange={(value, field) => { setDraft(now => ({ ...now, [field]: value })); setSlid(now => ({ ...now, [field]: value })); }}
                    onFinalChange={updateOption} />
                <NekoInput name={name} type="number" value={slid[name] ?? saved} min={String(min)}
                    onEnter={updateOption} onBlur={updateOption} />
            </div>
        </div>;
    };

    const checkbox = (label, name, description, disabled = false) =>
        <NekoCheckbox key={name} name={name} disabled={busy || disabled} label={label} description={description}
            checked={options?.[name]} onChange={updateOption} />;

    const text = (label, name, description, Control = NekoInput) =>
        <label className="mgl-layouts-field" key={name}>
            <span>{label}</span>
            <Control name={name} type="text" value={options?.[name]} onEnter={updateOption} onBlur={updateOption} description={description} />
        </label>;

    const density = (name) => field(`Density (${deviceLabel})`,
        <NekoSelect key={name + suffix} scrolldown name={name + suffix} disabled={busy}
            value={options?.[name + suffix] || options?.[name]} onChange={updateOption}>
            {DENSITIES.map(x => <NekoOption key={x.value} id={x.value} value={x.value} label={x.label} />)}
        </NekoSelect>);

    const hint = (text) => <p className="mgl-layouts-hint">{text}</p>;

    const settings = {
        tiles: <>
            {number(`Gutter (${deviceLabel})`, `tiles_gutter${suffix}`, { max: 50, fallback: options?.tiles_gutter })}
            {density('tiles_density')}
            {hint('Gutter and density are set per device: switch the device to set the others. Density is how many images a row can hold: Low (1), Medium (~3), High (~5).')}
        </>,
        masonry: <>
            {number('Gutter', 'masonry_gutter', { max: 50 })}
            {number('Columns', 'masonry_columns', { min: 1, max: 8 })}
            {hint('Narrow screens get fewer columns.')}
        </>,
        justified: <>
            {number('Gutter', 'justified_gutter', { max: 50 })}
            {number('Row height', 'justified_row_height', { min: 50, max: 500, step: 10 })}
            {density('justified_density')}
            {hint('Density is set per device. Low: rows of the Row Height, each image keeping its shape. Medium and High: a grid of 3 or 4 columns (fewer on smaller screens).')}
        </>,
        square: <>
            {number('Gutter', 'square_gutter', { max: 50 })}
            {number('Columns', 'square_columns', { min: 1, max: 8 })}
            {hint('Narrow screens get fewer columns.')}
        </>,
        cascade: <>
            {number('Gutter', 'cascade_gutter', { max: 50 })}
            {hint('One image per row, or two when they are portraits.')}
        </>,
        horizontal: <>
            {number('Gutter', 'horizontal_gutter', { max: 50 })}
            {number('Height', 'horizontal_image_height', { min: 200, max: 1000, step: 10 })}
        </>,
        carousel: <>
            {number('Gutter', 'carousel_gutter', { max: 50 })}
            {number('Height', 'carousel_image_height', { min: 200, max: 1000, step: 10 })}
            {hint('The slides of the preview are numbered blocks of the shape of the images. Use its arrows, dots or thumbnails to go from one to another.')}
        </>,
        map: <>
            {field('Engine',
                <NekoSelect scrolldown name="map_engine" disabled={busy} value={options?.map_engine} onChange={updateOption} style={{ width: 220 }}>
                    {MAP_ENGINES.map(x => <NekoOption key={x.value} id={x.value} value={x.value} label={x.label} />)}
                </NekoSelect>)}
            {number('Height', 'map_height', { min: 100, max: 1000, step: 10 })}
            {number('Zoom', 'map_zoom', { min: 1, max: 20 })}
            {hint('The map fits all the photos and never zooms in closer than the Zoom (OpenStreetMap, MapBox and MapTiler); Google Maps always fits the photos. The preview is a map of Tokyo at that zoom, in the engine and height you chose.')}
        </>,
    };

    const side = {
        masonry: checkbox('Left to right', 'masonry_left_to_right', 'Orders the images across the columns, instead of down each column.'),
        horizontal: <>
            <p className="mgl-layouts-side-title">Behaviour (not shown in the preview)</p>
            {checkbox('Hide scrollbar', 'horizontal_hide_scrollbar')}
            {checkbox('Scroll warning', 'horizontal_scroll_warning', 'Tell your users that there are more images to see.')}
            {checkbox('Native horizontal scroll', 'horizontal_native_scroll', 'Use the horizontal scroll of the mouse or trackpad, instead of the vertical one. This depends on the browser and device.')}
        </>,
        carousel: <>
            {checkbox('Arrows', 'carousel_arrow_nav_enabled', 'Arrows to navigate through the carousel.')}
            {checkbox('Dots', 'carousel_dot_nav_enabled', 'One dot per slide, to navigate through the carousel.')}
            {checkbox('Thumbnails', 'carousel_thumbnail_nav_enabled', 'A preview of each slide, to navigate through the carousel.')}
            {checkbox('Compact', 'carousel_compact', `Puts the navigation items and the captions inside the carousel.${options?.carousel_aspect_ratio ? ' ⚠️ Not recommended with Keep Aspect Ratio.' : ''}`)}
            <p className="mgl-layouts-side-title">Not shown in the preview</p>
            {checkbox('Immersive captions', 'carousel_immersive', 'The captions use the current image as a backdrop. Works better with Compact.')}
            {checkbox('Keep aspect ratio', 'carousel_aspect_ratio', 'Otherwise, the images are sized to fit the carousel.')}
            {checkbox('Autoplay', 'carousel_autoplay', 'A button to start a slideshow of the images.')}
            {checkbox('Infinite', 'carousel_infinite', 'Makes the Infinite Scroll (Basics) work with the carousel.', !options?.infinite)}
        </>,
        map: ['googlemaps', 'mapbox', 'maptiler'].includes(options?.map_engine) && <>
            {options?.map_engine === 'googlemaps' && <>
                {text('Google Maps token', 'googlemaps_token', <span>You can get a token for Google Maps <a href="https://developers.google.com/maps/documentation/javascript/get-api-key" target="_blank" rel="noreferrer">here</a>.</span>)}
                {text('Google Maps style', 'googlemaps_style', <span>Google Map Style JSON. You can find a lot of beautiful templates ready to use here: <a href="https://snazzymaps.com/" target="_blank" rel="noreferrer">SnazzyMaps</a>. Remove it and it will reset to the default style.</span>, NekoTextArea)}
            </>}
            {options?.map_engine === 'mapbox' && <>
                {text('MapBox token', 'mapbox_token', <span>You can get a token for MapBox <a href="https://account.mapbox.com/access-tokens/" target="_blank" rel="noreferrer">here</a>.</span>)}
                {text('MapBox style', 'mapbox_style', <span>The Mapbox Styles API lets you read and change map styles, fonts, and images. Learn how to <a href="https://docs.mapbox.com/api/maps/styles/#retrieve-a-style" target="_blank" rel="noreferrer">retrieve a style</a>. Remove it and it will reset to the default style.</span>, NekoTextArea)}
            </>}
            {options?.map_engine === 'maptiler' &&
                text('MapTiler token', 'maptiler_token', <span>You can get a token for MapTiler <a href="https://cloud.maptiler.com/" target="_blank" rel="noreferrer">here</a>.</span>)}
        </>,
    };

    return <NekoBlock className="primary" style={{ width: '100%' }}>
        <style>{css}</style>
        <div className="mgl-layouts">
            <div className="mgl-layouts-bar">
                <NekoQuickLinks name="mgl-layout" value={layout} onChange={setLayout}>
                    {LAYOUTS.filter(x => layouts.includes(x.value)).map(x => <NekoLink key={x.value} title={x.title} value={x.value} />)}
                </NekoQuickLinks>
                <div className="mgl-layouts-devices">
                    <NekoQuickLinks name="mgl-layout-device" value={device} onChange={setDevice}>
                        {Object.entries(DEVICES).map(([key, { label }]) => <NekoLink key={key} title={label} value={key} />)}
                    </NekoQuickLinks>
                </div>
            </div>
            <div className="mgl-layouts-settings" onInput={onTyping}>{settings[layout]}</div>
            <div className="mgl-layouts-body">
                <div className="mgl-layouts-preview">
                    <LayoutPreview layout={layout} options={previewOptions} device={device} />
                </div>
                {side[layout] && <div className="mgl-layouts-side">{side[layout]}</div>}
            </div>
        </div>
    </NekoBlock>;
};

export { LayoutsTab };
```