// Previous: none
// Current: 5.6.4

```javascript
const { useState, useEffect, useRef } = wp.element;
import { styleUrls } from '@app/settings';
import { useLayoutPreview } from '../hooks/useQueries';
import { extras } from './layoutPreviewExtras';

const DEVICES = {
    desktop: { label: 'Desktop', width: 1200 },
    tablet: { label: 'Tablet', width: 768 },
    mobile: { label: 'Mobile', width: 400 },
};

const MIN_WIDTH = 560;

const shell = `<!DOCTYPE html><html><head>${styleUrls.map(url => `<link rel="stylesheet" href="${url}">`).join('')}<style>
html, body { margin: 0; background: #fff; }
body { padding: 16px; overflow: hidden; }
.mgl-skeleton-canvas { animation: none !important; background: #dbe3ee !important; }
[data-n]::after { content: attr(data-n); position: absolute; inset: 0; display: flex; align-items: center;
  justify-content: center; font: 600 26px -apple-system, "Segoe UI", sans-serif; color: #64748b; pointer-events: none; }
</style></head><body></body></html>`;

const numberPlaceholders = (doc, images) => {
    const bySize = Object.fromEntries(images.map(([width, height], index) => [`${width}x${height}`, index]));
    doc.querySelectorAll('.mgl-skeleton-canvas').forEach(el => {
        const isCanvas = el.tagName === 'CANVAS';
        const host = isCanvas ? el.parentElement : el;
        const group = isCanvas ? null : el.closest('.mgl-tiles, .mgl-square');
        const n = isCanvas ? bySize[`${el.width}x${el.height}`] : group && [...group.querySelectorAll('.mgl-skeleton-canvas')].indexOf(el);
        if (!n) return;
        host.dataset.n = n;
        if (doc.defaultView.getComputedStyle(host).position === 'static') {
            host.style.position = 'relative';
        }
    });
};

const LayoutPreview = ({ layout, options, device }) => {
    const { width } = DEVICES[device];
    const wrapRef = useRef();
    const frameRef = useRef();
    const [ready, setReady] = useState(false);
    const [available, setAvailable] = useState(0);
    const [height, setHeight] = useState(0);

    const [request, setRequest] = useState({ layout, options });
    useEffect(() => {
        const timer = setTimeout(() => setRequest({ layout, options }), 300);
        return () => clearTimeout(timer);
    }, [layout, JSON.stringify(options)]);
    const { data, error, isPreviousData } = useLayoutPreview(request.layout, request.options);

    useEffect(() => {
        const observer = new ResizeObserver(([entry]) => setAvailable(entry.contentRect.width));
        observer.observe(wrapRef.current);
        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        if (!ready) return;
        const frame = frameRef.current;
        const observer = new frame.contentWindow.ResizeObserver(() => setHeight(Math.floor(frame.contentDocument.body.getBoundingClientRect().height)));
        observer.observe(frame.contentDocument.body);
        return () => observer.disconnect();
    }, [ready]);

    useEffect(() => {
        if (!ready || !data || isPreviousData) return;
        const doc = frameRef.current.contentDocument;
        doc.body.innerHTML = data.html;
        numberPlaceholders(doc, data.images);
        extras[request.layout]?.(doc, data.images, request.options);
    }, [ready, data]);

    const boxHeight = wrapRef.current?.clientHeight || 0;
    const fit = Math.min(1, available / width, Math.max(boxHeight / (height || 1), MIN_WIDTH / width));
    const scale = available ? fit : 1;

    return <div ref={wrapRef} className={`mgl-preview${height * scale >= boxHeight + 1 ? ' is-cropped' : ''}`}>
        {error && <p className="mgl-preview-error">{error.message}</p>}
        <div className="mgl-preview-frame" style={{ width: width * scale, height: height * scale }}>
            <iframe ref={frameRef} title="Layout preview" srcDoc={shell} onLoad={() => setReady(true)} tabIndex={-1}
                style={{ width, height, transform: `scale(${scale})` }} />
        </div>
    </div>;
};

export { LayoutPreview, DEVICES };
```