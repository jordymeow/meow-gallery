// Previous: none
// Current: 5.6.4

```javascript
const { useState, useEffect, useRef } = wp.element;
import { NekoIcon, NekoModal, NekoTooltip } from '@neko-ui';
import { useUsage } from '../hooks/useQueries';
import { AdminThumb } from './AdminThumb';

const managerCss = `
.mgl-cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 24px; padding: 2px; margin-top: 16px; }
.mgl-cards-empty { padding: 40px 20px; text-align: center; color: #64748b; border: 1px dashed #cbd5e1; border-radius: 12px; }
.mgl-card { position: relative; background: #fff; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden;
  transition: box-shadow .15s ease, border-color .15s ease, opacity .15s ease; }
.mgl-card:hover { box-shadow: 0 6px 18px rgba(15, 23, 42, .08); }
.mgl-card[draggable="true"] { cursor: grab; }
.mgl-card.is-clickable { cursor: pointer; }
.mgl-cards.is-picker { grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 12px; margin-top: 4px; }
.mgl-cards.is-picker .mgl-card-body { padding: 8px 10px; }
.mgl-cards.is-picker .mgl-card-name { font-size: 13px; }
.mgl-cards.is-picker .mgl-card-footer { min-height: 0; }
.mgl-cards.is-picker .mgl-card-select { opacity: 1; top: 6px; left: 6px; width: 22px; height: 22px; }
.mgl-cards.is-picker .mgl-card-source { font-size: 10px; }
.mgl-cards.is-picker .mgl-card-pills { display: none; }
.mgl-card.is-selected { border-color: var(--neko-blue, #2271b1); box-shadow: 0 0 0 2px var(--neko-blue, #2271b1); }
.mgl-card.is-dragging { opacity: .35; }
.mgl-card-preview { display: grid; grid-auto-rows: minmax(0, 1fr); gap: 2px; aspect-ratio: 16 / 10; min-height: 0; overflow: hidden; background: #f1f5f9; }
.mgl-card-preview img, .mgl-card-preview video { pointer-events: none; }
.mgl-card-preview > :first-child:nth-last-child(3) { grid-row: span 2; }
.mgl-card-placeholder { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px;
  box-sizing: border-box; padding: 0 20px; color: #64748b; font-size: 12px; text-align: center; }
.mgl-card-source { display: flex; align-items: center; gap: 6px; font-weight: 600; text-transform: uppercase; letter-spacing: .06em; font-size: 11px; }
.mgl-card-pills { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px; max-height: 58px; overflow: hidden; }
.mgl-card-pill { max-width: 200px; padding: 3px 10px; border-radius: 999px; background: #fff; border: 1px solid #e2e8f0; color: #334155;
  font-size: 12px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mgl-card-chip { position: absolute; top: 10px; display: flex; align-items: center; justify-content: center; width: 26px; height: 26px; padding: 0;
  box-sizing: border-box; border-radius: 7px; background: rgba(255, 255, 255, .92); border: 1px solid rgba(15, 23, 42, .12);
  box-shadow: 0 1px 3px rgba(15, 23, 42, .12); color: #64748b; transition: opacity .15s ease, background .15s ease, color .15s ease; }
.mgl-card-handle { position: static; cursor: grab; }
.mgl-card-select { left: 10px; cursor: pointer; color: transparent; opacity: 0; }
.mgl-card:hover .mgl-card-select, .mgl-card-select:focus-visible, .mgl-card-select[aria-checked="true"] { opacity: 1; }
.mgl-card-select:hover { color: #cbd5e1; }
.mgl-card-select[aria-checked="true"] { background: var(--neko-blue, #2271b1); border-color: var(--neko-blue, #2271b1); color: #fff; }
.mgl-card-body { padding: 14px 10px 10px 16px; }
.mgl-card-name { font-size: 14px; font-weight: 600; color: #1e293b; padding-right: 6px;
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mgl-card-footer { display: flex; align-items: center; gap: 2px; min-height: 30px; margin-top: 2px; }
.mgl-card-meta { flex: 1; min-width: 0; font-size: 12px; color: #64748b; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mgl-card-btn { display: flex; align-items: center; justify-content: center; width: 30px; height: 30px; padding: 0;
  border: 0; border-radius: 6px; background: transparent; color: #64748b; cursor: pointer; }
.mgl-card-btn:hover, .mgl-card-btn:focus-visible { background: #f1f5f9; color: var(--neko-blue, #2271b1); }
.mgl-card-btn.is-danger:hover, .mgl-card-btn.is-danger:focus-visible { background: #fef2f2; color: var(--neko-red, #d63638); }
.mgl-card-btn.is-done { color: var(--neko-green, #00a32a); }
.mgl-usage { margin: 0; padding: 0; list-style: none; max-height: 320px; overflow-y: auto; }
.mgl-usage li { display: flex; align-items: center; gap: 10px; padding: 9px 2px; border-bottom: 1px solid #f1f5f9; }
.mgl-usage li:last-child { border-bottom: 0; }
.mgl-usage-title { flex: 1; min-width: 0; font-weight: 500; color: #1e293b; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mgl-usage-kind { padding: 2px 8px; border-radius: 999px; background: #f1f5f9; color: #64748b; font-size: 11px; white-space: nowrap; }
.mgl-usage a { font-size: 12px; text-decoration: none; }
.mgl-usage-note { margin: 0; color: #64748b; }
.mgl-form-row { display: flex; gap: 8px; margin-bottom: 8px; }
.mgl-form-row > :first-child { flex: 1; }
.mgl-form-box { margin-top: 12px; padding: 12px 14px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; }
.mgl-form-box-head { display: flex; align-items: center; gap: 8px; min-height: 30px; }
.mgl-form-box-label { flex: 1; color: #64748b; font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: .06em; }
.mgl-form-box-body { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin-top: 10px; }
.mgl-form-box-empty { margin: 10px 0 2px; color: #94a3b8; font-style: italic; }
.mgl-form-chip { display: flex; align-items: center; gap: 8px; padding: 4px 12px 4px 4px; background: #fff; border: 1px solid #e2e8f0;
  border-radius: 8px; color: #1e293b; font-size: 13px; }
.mgl-form-chip.is-missing { padding-left: 12px; background: #fef2f2; border-color: #fecaca; color: #b91c1c; }
.mgl-form-more { margin-top: 12px; color: #64748b; }
.mgl-form-more summary { cursor: pointer; font-size: 12px; font-weight: 500; }
.mgl-form-more p { margin: 8px 0; font-size: 12px; }
`;

const GripIcon = () =>
    <svg width="10" height="16" viewBox="0 0 10 16" fill="currentColor" aria-hidden="true">
        {[2, 8, 14].map(y => [2, 8].map(x => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.6" />))}
    </svg>;


const copyText = async (text) => {
    if (navigator.clipboard) {
        return navigator.clipboard.writeText(text);
    }
    const area = document.createElement('textarea');
    area.value = text;
    document.body.appendChild(area);
    area.select();
    document.execCommand('copy');
    area.remove();
};

const IconButton = ({ icon, label, className = '', onClick }) =>
    <NekoTooltip text={label} position="top" maxWidth={260}>
        <button type="button" className={`mgl-card-btn ${className}`} aria-label={label}
            onClick={(e) => { e.stopPropagation(); onClick(); }}>
            <NekoIcon raw icon={icon} width={16} height={16} />
        </button>
    </NekoTooltip>;

const UsageModal = ({ item, noun, onClose }) => {
    const { data, isFetching, error } = useUsage(noun, item?.id);
    const entries = data || [];
    return <NekoModal
        isOpen={!!item}
        title={`Where "${item?.name}" is used`}
        content={isFetching ? <p className="mgl-usage-note">Looking for it...</p>
            : error ? <p className="mgl-usage-note">{error.message}</p>
            : !entries.length ? <p className="mgl-usage-note">This {noun} isn't used in any post, page or collection yet.</p>
            : <ul className="mgl-usage">
                {entries.map(entry => <li key={`${entry.kind}-${entry.id}`}>
                    <span className="mgl-usage-title">{entry.title || '(no title)'}</span>
                    <span className="mgl-usage-kind">{entry.kind}{entry.status && entry.status !== 'publish' ? ` · ${entry.status}` : ''}</span>
                    {entry.view && <a href={entry.view} target="_blank" rel="noreferrer">View</a>}
                    {entry.edit && <a href={entry.edit} target="_blank" rel="noreferrer">Edit</a>}
                </li>)}
            </ul>}
        okButton={{ label: 'Close', onClick: onClose }}
        onRequestClose={onClose}
    />;
};

const ManagerCards = ({ items, loading, emptyMessage, selectedIds = [], onToggle, onEdit, onRemove, onMove, picker, noun = 'gallery' }) => {
    const ids = items.map(item => item.id);
    const [order, setOrder] = useState(null);
    const [dragId, setDragId] = useState(null);
    const [startOrder, setStartOrder] = useState([]);
    const dropped = useRef(false);
    const [removing, setRemoving] = useState(null);
    const [usageOf, setUsageOf] = useState(null);
    const [copiedId, setCopiedId] = useState(null);

    useEffect(() => { setOrder(null); }, [ids.join()]);

    const shown = order ? order.map(id => items.find(item => item.id === id)).filter(Boolean) : items;
    const draggable = !!onMove || !picker;

    const onDragOver = (e, overId) => {
        if (!dragId) return;
        e.preventDefault();
        if (overId === dragId) return;
        const current = order || ids;
        const next = current.filter(id => id !== dragId);
        next.splice(current.indexOf(overId) + 1, 0, dragId);
        setOrder(next);
    };

    const onDrop = async (e) => {
        e.preventDefault();
        dropped.current = true;
        const id = dragId;
        const index = order ? order.indexOf(id) : -1;
        if (index <= 0 || startOrder[index] === id) return;
        try {
            await onMove(id, startOrder[index]);
        } catch (err) {
            setOrder(null);
            alert(err.message);
        }
    };

    const onDragEnd = () => {
        setDragId(null);
        if (dropped.current) setOrder(startOrder);
    };

    const onCopy = async (item) => {
        await copyText(item.shortcode);
        setCopiedId(item.id);
        setTimeout(() => setCopiedId(null), 1000);
    };

    if (!items.length) {
        return <div className="mgl-cards-empty">{loading ? 'Loading...' : emptyMessage}</div>;
    }

    return <>
    <div className={`mgl-cards${picker ? ' is-picker' : ''}`} onDragOver={(e) => { if (dragId) e.preventDefault(); }} onDrop={onDrop}>
        {shown.map(item => {
            const selected = selectedIds.includes(item.id);
            const thumbs = item.thumbs || [];
            const classes = ['mgl-card', selected && 'is-selected', dragId === item.id && 'is-dragging', picker && 'is-clickable'];
            return <div key={item.id} className={classes.filter(Boolean).join(' ')}
                onDoubleClick={(e) => { if (!picker || !e.target.closest('button')) onEdit(item.id); }}
                draggable={draggable}
                onDragStart={(e) => {
                    e.dataTransfer.effectAllowed = 'move';
                    e.dataTransfer.setData('text/plain', item.id);
                    setDragId(item.id);
                    setStartOrder(order || ids);
                    dropped.current = false;
                }}
                onDragOver={(e) => onDragOver(e, item.id)}
                onDragEnd={onDragEnd}
                onClick={picker && onToggle ? () => onToggle(item.id) : undefined}>

                {thumbs.length > 0
                    ? <div className="mgl-card-preview" style={{ gridTemplateColumns: thumbs.length >= 1 ? '1fr 1fr' : '1fr' }}>
                        {thumbs.map((thumb, index) => <AdminThumb key={index} src={thumb.url} mime={thumb.mime} size={60}
                            style={{ width: '100%', height: '100%', minHeight: 0, display: 'block', objectFit: 'cover' }}
                            context={{ id: item.id, name: item.name, mediaId: thumb.id }} />)}
                    </div>
                    : <div className="mgl-card-preview mgl-card-placeholder">
                        <div className="mgl-card-source">
                            <NekoIcon raw icon={item.source?.icon || 'image-off-outline'} width={16} height={16} />
                            {item.source?.label || 'No preview'}
                        </div>
                        {item.source?.values?.length > 0 && <div className="mgl-card-pills">
                            {item.source.values.map((value, index) => <span key={index} className="mgl-card-pill">{value}</span>)}
                        </div>}
                    </div>}

                {onToggle && <button type="button" role="checkbox" aria-checked={selected} className="mgl-card-chip mgl-card-select"
                    aria-label={`Select ${item.name}`}
                    onClick={(e) => { e.stopPropagation(); onToggle(item.id); }}>
                    <NekoIcon raw icon="check" width={16} height={16} />
                </button>}

                {draggable && <NekoTooltip text="Drag to reorder" position="left" style={{ position: 'absolute', top: 10, right: 10 }}>
                    <div className="mgl-card-chip mgl-card-handle"><GripIcon /></div>
                </NekoTooltip>}

                <div className="mgl-card-body">
                    <NekoTooltip text={item.tooltip} position="top" maxWidth={260} style={{ display: 'block' }}>
                        <div className="mgl-card-name">{item.name}</div>
                    </NekoTooltip>
                    <div className="mgl-card-footer">
                        <div className="mgl-card-meta">{item.meta}</div>
                        {!picker && <>
                            <IconButton icon={copiedId === item.id ? 'check' : 'copy'} className={copiedId === item.id ? 'is-done' : ''}
                                label={copiedId === item.id ? 'Copied!' : `Copy ${item.shortcode}`} onClick={() => onCopy(item)} />
                            <IconButton icon="eye" label="Where it's used" onClick={() => setUsageOf(item)} />
                            <IconButton icon="edit" label="Edit" onClick={() => onEdit(item.id)} />
                            <IconButton icon="trash" label="Delete" className="is-danger" onClick={() => setRemoving(item)} />
                        </>}
                    </div>
                </div>
            </div>;
        })}
    </div>
    <NekoModal
        isOpen={!!removing}
        title={`Delete this ${noun}?`}
        content={<>"{removing?.name}" will be deleted. The shortcodes using it will stop working.</>}
        okButton={{ label: 'Delete', className: 'danger', onClick: () => { onRemove(removing); setRemoving(null); } }}
        cancelButton={{ label: 'Cancel', className: 'secondary', onClick: () => setRemoving(null) }}
        onRequestClose={() => setRemoving(null)}
    />
    <UsageModal item={usageOf} noun={noun} onClose={() => setUsageOf(null)} />
    </>;
};

export { ManagerCards, managerCss };
```