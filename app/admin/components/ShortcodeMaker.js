// Previous: 5.5.4
// Current: 5.6.4

```jsx
const { useState, useMemo, useEffect } = wp.element;

import { MediaSelector } from './MediaSelector';

import { useNekoColors, NekoPaging, NekoIcon, NekoButton, NekoCheckbox, NekoTypo, NekoInput, NekoModal, NekoSelect, NekoOption, NekoSpacer, NekoSwitch, NekoShortcode } from '@neko-ui';
import { isRegistered } from '@app/settings';
import { mgl_log } from '@app/logger';
import { emptyMedias, normalizeMedias } from "../admin-helpers";
import { useGalleries, useSaveGallery, useRemoveGallery, useReorder, useRmlFolders } from '../hooks/useQueries';

import { PostSelector } from './PostSelector';
import { AdminThumb } from './AdminThumb';
import { ManagerCards } from './ManagerCards';

const ShortcodeMaker = ({
    layoutOptions, orderByOptions,
    busy, setBusyAction,
    mglGalleryShortcodeOverrideDisabled,
    setSelectedGalleriesItems,
    modals, setModals, 
    allGalleries
}) => {
    const { colors } = useNekoColors();

    const [galleryName, setGalleryName] = useState('');
    const [galleryDescription, setGalleryDescription] = useState('');
    const [galleryId, setGalleryId] = useState('');
    const [galleryLayout, setGalleryLayout] = useState('');
    const [selectedMedias, setselectedMedias] = useState(emptyMedias());
    const [leadImageId, setLeadImageId] = useState('');
    
    const [orderBy, setOrderBy] = useState('none');
    const [selectedIds, setSelectedIds] = useState([]);
    const [isDynamic, setIsDynamic] = useState(false);
    const [dynamicSource, setDynamicSource] = useState('none');
    const [carouselHeroMode, setCarouselHeroMode] = useState(false);
    const [isLatestPostsMode, setIsLatestPostsMode] = useState(true);
    const [postIds, setPostIds] = useState([]);
    const [latestPostsNumber, setLatestPostsNumber] = useState(5);
    const [tags, setTags] = useState([]);
    const [rmlPath, setRmlPath] = useState('');
    const [buttonOkText, setButtonOkText] = useState('Create');
    const [confirmBulkRemove, setConfirmBulkRemove] = useState(false);

    const [shortcodesQueryParams, setShortcodesQueryParams] = useState({
        sort: { accessor: 'rank', by: 'desc' }, 
        page: 1,
        search: '',
        limit: 12
    });

    const galleryQuery = useGalleries(shortcodesQueryParams);
    const saveGalleryMutation = useSaveGallery();
    const removeGalleryMutation = useRemoveGallery();
    const reorderMutation = useReorder('gallery');
    const rmlFoldersQuery = useRmlFolders();

    const rmlAvailable = rmlFoldersQuery.data?.available ?? false;
    const rmlFolders = rmlFoldersQuery.data?.data || [];

    const { data: galleryData, isLoading } = galleryQuery;
    const savedGalleries = galleryData?.data || {};
    const shortcodesTotal = galleryData?.total || 0;

    useEffect(() => {
        if (selectedIds.length <= 0) {
            return;
        }

        const selectedGalleriesItems = selectedIds.map((id) => {
            let gallery = allGalleries[id] || savedGalleries[id];
            gallery = { ...gallery, id: id };
            return gallery;
        });
        setSelectedGalleriesItems(selectedGalleriesItems);
    }, [selectedIds, savedGalleries, allGalleries]);

    const setSelectedIdsGalleryMaker = (ids) => {
        setSelectedIds(ids);
    };

    
    const cleanCancel = () => { 
        setModals({ ...modals, createShortcode: false }); 
        setselectedMedias(emptyMedias());
        setGalleryName('');
        setGalleryLayout('');
        setGalleryId('');
        setGalleryDescription('');
        setIsDynamic(false);
        setDynamicSource('none');
        setCarouselHeroMode(false);
        setPostIds([]);
        setLatestPostsNumber(5);
        setTags([]);
        setRmlPath('');
    };

    const onCreateShortcode = async () => {
        setBusyAction(true);
        try {
            await saveGalleryMutation.mutateAsync({
                medias: selectedMedias,
                name: galleryName,
                layout: galleryLayout,
                order_by: orderBy,
                description: galleryDescription,
                is_post_mode: isDynamic,
                is_hero_mode: carouselHeroMode,
                posts: isDynamic && dynamicSource === 'posts' && !isLatestPostsMode ? postIds : null,
                latest_posts: isDynamic && dynamicSource === 'posts' && isLatestPostsMode ? latestPostsNumber : null,
                tags: isDynamic && dynamicSource === 'tags' ? tags : null,
                rml: isDynamic && dynamicSource === 'rml' ? rmlPath : null,
                dynamic_source: isDynamic ? dynamicSource : null,
                lead_image_id: leadImageId,
                id: galleryId
            });

            cleanCancel();
        } catch (err) {
            alert(err.message);
        }
        setBusyAction(false);
    };

    const onRemoveShortcode = async ({ id, name }) => {
        setBusyAction(true);
        try {
            await removeGalleryMutation.mutateAsync({ id });
            setSelectedIds(selectedIds.filter(x => x != id));
        } catch (err) {
            alert(err.message);
        }
        setBusyAction(false);
    };

    const onBulkRemoveShortcodes = async () => {
        setConfirmBulkRemove(false);
        setBusyAction(true);
        try {
            for (const id of selectedIds) {
                await removeGalleryMutation.mutateAsync({ id });
            }
            setSelectedIds([]);
        } catch (err) {
            alert(err.message);
        }
        setBusyAction(false);
    };

    const onCreateNewGallery = () => {
        setGalleryId('');
        setGalleryName('');
        setselectedMedias(emptyMedias());
        setLeadImageId('');
        setGalleryLayout('');
        setGalleryDescription('');
        setIsDynamic(false);
        setDynamicSource('none');
        setCarouselHeroMode(false);
        setPostIds([]);
        setLatestPostsNumber(5);
        setTags([]);
        setRmlPath('');
        setOrderBy('none');

        setButtonOkText('Create');
        setModals({ ...modals, createShortcode: true });
    };

    const onEditShortcode = (id) => {
        const gallery = savedGalleries[id];
        if (!gallery) {
            mgl_log.error(`Gallery ${id} could not be loaded.`, savedGalleries);
            return;
        }

        setGalleryId(id);
        setGalleryName(gallery.name);
        setselectedMedias(normalizeMedias(gallery.medias));
        setLeadImageId(gallery?.lead_image_id || '');
        setGalleryLayout(gallery.layout);
        setGalleryDescription(gallery.description);
        setIsDynamic(gallery.is_post_mode);
        setOrderBy(gallery.order_by || 'none');
        
        if (gallery.is_post_mode) {
            if (gallery.tags) {
                setDynamicSource('tags');
                setTags(gallery.tags);
            } else if (gallery.dynamic_source === 'rml' || gallery.rml) {
                setDynamicSource('rml');
                setRmlPath(gallery.rml || '');
            } else {
                setDynamicSource(gallery.dynamic_source || 'posts');
                if (gallery.posts) {
                    setIsLatestPostsMode(false);
                    setPostIds(gallery.posts);
                } else if (gallery.latest_posts) {
                    setIsLatestPostsMode(true);
                    setLatestPostsNumber(gallery.latest_posts);
                }
            }
            
            if (gallery.hero) {
                setCarouselHeroMode(true);
            }
        } else {
            setDynamicSource('none');
            setTags([]);
            setRmlPath('');
        }

        setButtonOkText('Update');
        setModals({ ...modals, createShortcode: true });
    };

    const shortcodePrefix = mglGalleryShortcodeOverrideDisabled ? 'meow-gallery' : 'gallery';

    const fullShortcodeParams = (gallery) => {
        const params = { layout: gallery.layout };
        if (gallery.order_by && gallery.order_by !== 'none') {
            params.order_by = gallery.order_by;
        }
        if (!gallery.is_post_mode) {
            params.ids = normalizeMedias(gallery.medias).thumbnail_ids.join(', ');
            return params;
        }
        if (gallery.tags) {
            params.tags = gallery.tags.join(', ');
        } else if (gallery.rml) {
            params.rml = gallery.rml;
        } else if (gallery.posts) {
            params.posts = gallery.posts.join(', ');
        } else if (gallery.latest_posts) {
            params.latest_posts = gallery.latest_posts;
        }
        if (gallery.hero) {
            params.hero = "true";
        }
        return params;
    };

    const cardSource = (gallery) => {
        if (gallery.tags) return { icon: 'tag', label: 'Tags', values: gallery.tags };
        if (gallery.rml) return { icon: 'folder', label: 'Media folder', values: [gallery.rml] };
        if (gallery.posts) return { icon: 'list', label: 'Posts', values: gallery.posts.map(id => `#${id}`) };
        if (gallery.latest_posts) return { icon: 'timer-outline', label: 'Latest posts', values: [`Last ${gallery.latest_posts}`] };
        return { icon: 'sparkles', label: 'Dynamic' };
    };

    const cards = Object.entries(savedGalleries).map(([id, gallery]) => {
        const medias = normalizeMedias(gallery.medias);
        const count = medias.thumbnail_ids.length;
        const layout = gallery.layout ? gallery.layout.charAt(0).toUpperCase() + gallery.layout.slice(1) : null;
        const content = gallery.is_post_mode ? 'Dynamic' : `${count} ${count === 1 ? 'media' : 'medias'}`;
        return {
            id,
            name: gallery.name,
            meta: [layout, content].filter(Boolean).join(' · '),
            tooltip: gallery.description || undefined,
            thumbs: gallery.is_post_mode ? [] : medias.thumbnails.slice(0, 4),
            source: cardSource(gallery),
            shortcode: `[${shortcodePrefix} id="${id}"]`
        };
    });

    const jsxShortcodePaging = useMemo(() => {
        return (<div>
            
            <div style={{ display: 'flex', flexDirection: 'row', alignItems: 'center' }}>
                {selectedIds.length > 0 && !modals.selectGalleries && (
                    <NekoButton 
                        className="danger" 
                        icon="trash"
                        style={{ marginRight: 8 }}
                        onClick={() => setConfirmBulkRemove(true)}
                        disabled={busy || removeGalleryMutation.isPending}
                    >
                        Delete {selectedIds.length} {selectedIds.length === 1 ? 'entry' : 'entries'}
                    </NekoButton>
                )}
                <NekoInput
                    style={{ marginRight: 8 }}
                    value={shortcodesQueryParams.search}
                    placeholder="Search..."
                    onEnter={(value) => setShortcodesQueryParams(prev => ({ ...prev, search: value }))}
                    onBlur={(value) => setShortcodesQueryParams(prev => ({ ...prev, search: value }))}
                    iconEmpty='search'
                iconFilled='delete'
                onEmptyIconClick={() => setShortcodesQueryParams(prev => ({ ...prev, search: '' }))}
            />


                <NekoPaging currentPage={shortcodesQueryParams.page} limit={shortcodesQueryParams.limit}
                    total={shortcodesTotal} onClick={page => {
                        setShortcodesQueryParams(prev => ({ ...prev, page }));
                    }}
                />
            </div>
        </div>);
    }, [shortcodesQueryParams, shortcodesTotal, selectedIds, busy, removeGalleryMutation.isPending, modals.selectGalleries]);

    const jsxShortcodeMaker = <>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
            <div>
                {!modals.selectGalleries && <>
                <NekoButton className="primary" onClick={onCreateNewGallery}>Create a Gallery</NekoButton>
                <NekoButton className="secondary" onClick={() => setModals({ ...modals, shortcodeInformation: true })}><NekoIcon icon="info-outline" width={15} style={{ paddingTop: 3, marginRight: 3 }} /> Learn more</NekoButton>
                {selectedIds.length > 0 && !modals.createCollection && <NekoButton style={{ marginLeft: 15 }} className="secondary" onClick={() => { setModals({ ...modals, createCollection: true }); }} requirePro={!isRegistered} >Create a Collection</NekoButton>}
                </>}
            </div>
            {jsxShortcodePaging}
        </div>
        <ManagerCards
            items={cards}
            loading={isLoading}
            emptyMessage="It's empty here. You can create your first gallery by clicking on the button above.😸"
            picker={!!modals.selectGalleries}
            selectedIds={selectedIds}
            onToggle={id => setSelectedIds(selectedIds.includes(id) ? selectedIds.filter(x => x !== id) : [...selectedIds, id])}
            onEdit={onEditShortcode}
            onRemove={onRemoveShortcode}
            onMove={(id, target_id) => reorderMutation.mutateAsync({ id, target_id })}
        />
    </>;

    const jsxSelectImagesModal = <MediaSelector
        isOpen={modals.selectMedia}
        selectedMedias={selectedMedias}
        onClose={() => setModals({ ...modals, selectMedia: false })}
        onSave={(selectedMedias) => { setselectedMedias(selectedMedias); }}
    />;

    const jsxSelectPostsModal = <PostSelector
        isOpen={modals.selectPosts}
        selectedPosts={postIds}
        onClose={() => setModals({ ...modals, selectPosts: false })}
        onSave={setPostIds}
    />;

    const jsxShortcodeInformationModal = <>
    <NekoModal
        isOpen={confirmBulkRemove}
        title={`Delete ${selectedIds.length} ${selectedIds.length === 1 ? 'gallery' : 'galleries'}?`}
        content="The selected galleries will be deleted. The shortcodes using them will stop working."
        okButton={{ label: 'Delete', className: 'danger', onClick: onBulkRemoveShortcodes }}
        cancelButton={{ label: 'Cancel', className: 'secondary', onClick: () => setConfirmBulkRemove(false) }}
        onRequestClose={() => setConfirmBulkRemove(false)}
    />
    <NekoModal
        isOpen={modals.shortcodeInformation}
        title="Gallery Manager"
        content={<>
            <NekoTypo p>Create beautiful galleries and easily use them in your posts, pages, or widgets by copying a shortcode.</NekoTypo>
            <NekoSpacer />
            <NekoTypo h2>What sets apart the Meow Gallery Block from the Gallery Manager?</NekoTypo>
            <NekoTypo p>
                The Meow Gallery Block is a Gutenberg Block, offering a visual way to craft galleries. Meanwhile, the Gallery Manager lets you create galleries using shortcodes—ideal for users of third-party page builders like Elementor that don't support Gutenberg Blocks.
                With the Gallery Manager, you can effortlessly create galleries, use them in different places, and manage edits in one central location.
            </NekoTypo>
            <NekoSpacer />
            <NekoTypo h2>Which shortcode should I use?</NekoTypo>
            <NekoTypo p>
                The copy button of a gallery gives you its shortcode, with a unique ID. Use it wherever you want: when you update the gallery here, it is updated everywhere.
                If you need a shortcode that works on its own (with the media IDs in it), you will find the full shortcode when editing the gallery. That one doesn't follow the changes made here.
            </NekoTypo>
        </>
        }
        okButton={{ label: 'Close', onClick: () => setModals({ ...modals, shortcodeInformation: false }) }}
        onRequestClose={() => setModals({ ...modals, shortcodeInformation: false })}
    />
    </>;

    const jsxCreateShortcodeModal =
        <NekoModal
            isOpen={modals.createShortcode}
            title={
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    {buttonOkText} a Gallery
                    <NekoSwitch style={{fontWeight: 400}}
                        onLabel={"Medias"} offLabel={"Dynamic"} width={100}
                        onBackgroundColor={colors.purple} offBackgroundColor={colors.green}
                        onChange={(val) => { setIsDynamic(!val); if (val) setDynamicSource('none'); }} checked={!isDynamic}
                    />
                </div>
            }
            content={<>
                <div className="mgl-form-row">
                    <NekoInput name="gallery_name" type="text" value={galleryName} placeholder="Gallery Name..." onChange={(e) => setGalleryName(e)} />
                    <NekoSelect scrolldown name="gallery_layout" disabled={busy} value={galleryLayout}
                        style={{ minWidth: 100 }}
                        onChange={(value) => setGalleryLayout(value)}>
                        {layoutOptions?.map(option => <NekoOption key={option.id} id={option.id} value={option.value}
                            label={option.label} requirePro={option.requirePro} />)
                        }
                    </NekoSelect>
                    <NekoSelect scrolldown name="order_by" disabled={busy} value={orderBy}
                        style={{ minWidth: 100 }}
                        onChange={(value) => setOrderBy(value)}>
                        {orderByOptions?.map(option => <NekoOption key={option.id} id={option.id} value={option.value}
                            label={option.label} requirePro={option.requirePro} />)
                        }
                    </NekoSelect>
                </div>
                <NekoInput name="gallery_description" type="text" value={galleryDescription} placeholder="Gallery Description..." onChange={(e) => setGalleryDescription(e)} />

                {isDynamic && 
                <div className="mgl-form-box">
                    <div className="mgl-form-box-head" style={{ marginBottom: 10 }}>
                        <span className="mgl-form-box-label">Source</span>
                        <NekoSelect scrolldown name="dynamic_source" disabled={busy} value={dynamicSource}
                            style={{ minWidth: 150 }}
                            onChange={(value) => setDynamicSource(value)}>
                            <NekoOption id="none" value="none" label="None" />
                            <NekoOption id="posts" value="posts" label="Posts" />
                            <NekoOption id="tags" value="tags" label="Tags" />
                            <NekoOption id="rml" value="rml" label="Real Media Library" />
                        </NekoSelect>
                    </div>

                    {dynamicSource === 'none' && 
                        <NekoTypo style={{ color: colors.gray, fontStyle: 'italic', padding: '10px 0' }}>Select a dynamic source</NekoTypo>
                    }

                    {dynamicSource === 'posts' && <>
                        <div style={{ display: 'flex', alignItems: 'center' }}>
                            <NekoSwitch style={{ flex: 'none', marginRight: 10 }}
                                onLabel={"Post IDs"} offLabel={"Latest Posts"} width={120}
                                onBackgroundColor={colors.purple} offBackgroundColor={colors.green}
                                onChange={(val) => { setIsLatestPostsMode(!val); }} checked={!isLatestPostsMode}
                            />

                            {!isLatestPostsMode &&
                                <>
                                    <NekoInput disabled name="post_ids" type="text" value={postIds.join(', ')} style={{ flex: 1 }}
                                        placeholder="Post IDs... (separated by commas)" isCommaSeparatedArray onBlur={(e) => setPostIds(e)} />

                                    <NekoButton
                                        className="primary"
                                        style={{ marginLeft: 10 }}
                                        onClick={() => setModals({ ...modals, selectPosts: true })}
                                    >
                                        Select Posts
                                    </NekoButton>
                                </>
                            }

                            {isLatestPostsMode &&
                                <NekoInput name="latest_posts_number" type="number" value={latestPostsNumber} style={{ flex: 1 }}
                                    placeholder="Number of latest posts..." onChange={(e) => setLatestPostsNumber(e)} />
                            }

                        </div>

                        {galleryLayout == 'carousel' &&
                            <NekoCheckbox
                                name="carousel_hero_mode"
                                label="Hero Mode"
                                description="Display the post title and excerpt on top of the image, linking to the post."
                                checked={carouselHeroMode}
                                onChange={(value) => setCarouselHeroMode(value)}
                            />
                        }
                    </>}

                    {dynamicSource === 'tags' && 
                        <NekoInput 
                            name="tags" 
                            type="text" 
                            value={tags} 
                            style={{ flex: 1 }}
                            placeholder="Tags... (separated by commas)" 
                            isCommaSeparatedArray
                            onBlur={(e) => setTags(e)} 
                        />
                    }

                    {dynamicSource === 'rml' && (
                        !rmlAvailable ? (
                            <NekoTypo style={{ color: colors.gray, fontStyle: 'italic', padding: '10px 0' }}>
                                The Real Media Library plugin is not enabled.
                            </NekoTypo>
                        ) : (
                            <NekoSelect scrolldown name="rml_path" disabled={busy} value={rmlPath}
                                onChange={(value) => setRmlPath(value)}>
                                <NekoOption id="" value="" label="Select a folder..." />
                                {rmlFolders.map((folder) => (
                                    <NekoOption key={folder.path} id={folder.path} value={folder.path} label={folder.path} />
                                ))}
                            </NekoSelect>
                        )
                    )}


                </div>
                }

                {!isDynamic && <div className="mgl-form-box">
                    <div className="mgl-form-box-head">
                        <span className="mgl-form-box-label">Medias · {selectedMedias.thumbnails.length}</span>
                        {selectedMedias.thumbnails.length > 0 && <NekoButton className="secondary" style={{ margin: 0 }} onClick={() => setModals({ ...modals, selectLeadImage: true })}>Lead Image</NekoButton>}
                        <NekoButton className="primary" style={{ margin: 0 }} onClick={() => setModals({ ...modals, selectMedia: true })}>Select Medias</NekoButton>
                    </div>
                    {selectedMedias.thumbnails.length === 0
                        ? <p className="mgl-form-box-empty">No media selected yet.</p>
                        : <div className="mgl-form-box-body">
                            {selectedMedias.thumbnails.slice(0, 10).map((thumb, index) => thumb.url && <AdminThumb
                                key={index}
                                src={thumb.url}
                                mime={thumb.mime}
                                size={40}
                                style={{ width: 40, height: 40, borderRadius: 6, objectFit: 'cover' }}
                                context={{ mediaId: thumb.id, where: 'shortcode-maker-selected' }}
                            />)}
                            {selectedMedias.thumbnails.length > 11 && <div className="mgl-form-chip" style={{ paddingLeft: 12 }}>+{selectedMedias.thumbnails.length - 11}</div>}
                        </div>}
                </div>}

                {galleryId && savedGalleries[galleryId] && <details className="mgl-form-more">
                    <summary>Full shortcode</summary>
                    <p>It works without the manager, but it doesn't follow the changes made here.</p>
                    <NekoShortcode prefix={shortcodePrefix} params={fullShortcodeParams(savedGalleries[galleryId])} />
                </details>}
            </>}

            okButton={{ 
                label: buttonOkText, 
                onClick: onCreateShortcode, 
                disabled: (galleryName.length === 0 || ((!isDynamic && selectedMedias.thumbnails.length === 0) || (isDynamic && (dynamicSource === 'none' || (dynamicSource === 'posts' && (isLatestPostsMode ? latestPostsNumber === 0 : postIds.length === 0)) || (dynamicSource === 'tags' && tags.length === 0) || (dynamicSource === 'rml' && !rmlPath))))) || busy || saveGalleryMutation.isPending 
            }}
            cancelButton={{ label: 'Cancel', onClick: cleanCancel, disabled: busy || saveGalleryMutation.isPending }}
            onRequestClose={() => cleanCancel()}
        />;


    const jsxSelectLeadImageModal =
    <NekoModal
        isOpen={modals.selectLeadImage}
        title="Select a Lead Image"
        content={<>
            <NekoTypo p>Choose a lead image for your gallery. The lead image will be used as the main thumbnail for this gallery. This will be used as the displayed image in a Collection.</NekoTypo>
            <NekoSpacer />

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', justifyContent: 'center', maxHeight: '400px', overflowY: 'auto' }}>
                {selectedMedias.thumbnails.map((thumbnail, index) => {
                    const isSelected = selectedMedias.thumbnail_ids[index] === leadImageId;
                    const thumbnailStyle = {
                        width: 65,
                        height: 65,
                        margin: 2,
                        borderRadius: 5,
                        objectFit: 'cover',
                        cursor: 'pointer',
                        border: isSelected ? '3px solid rgb(106, 145, 228)' : '1px solid #ddd',
                        position: 'relative'
                    };

                    const handleClick = () => {
                        setLeadImageId(selectedMedias.thumbnail_ids[index]);
                    };

                    return (
                        <div key={index} onClick={handleClick} style={{ position: 'relative' }}>
                            <AdminThumb
                                src={thumbnail.url}
                                mime={thumbnail.mime}
                                size={65}
                                style={thumbnailStyle}
                                context={{ mediaId: selectedMedias.thumbnail_ids[index], where: 'lead-image-picker' }}
                            />
                            {isSelected && (
                                <div style={{ 
                                    position: 'absolute', 
                                    top: '5px', 
                                    right: '5px', 
                                    borderRadius: '50%', 
                                    padding: '2px',
                                    color: 'white',
                                    fontSize: '16px'
                                }}>
                                    ⭐
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </>}
        okButton={{ 
            label: 'Save Lead Image', 
            onClick: () => setModals({ ...modals, selectLeadImage: false }) 
        }}
        cancelButton={{ 
            label: 'Cancel', 
            onClick: () => {
                setLeadImageId(savedGalleries[galleryId]?.lead_image_id || '');
                setModals({ ...modals, selectLeadImage: false });
            } 
        }}
        onRequestClose={() => {
            setLeadImageId(savedGalleries[galleryId]?.lead_image_id || '');
            setModals({ ...modals, selectLeadImage: false });
        }}
    />;

    return { 
        jsxShortcodeMaker, 
        jsxCreateShortcodeModal, 
        jsxSelectImagesModal,
        jsxSelectLeadImageModal,
        jsxSelectPostsModal,
        jsxShortcodeInformationModal, 
        setSelectedIdsGalleryMaker, 
        shortcodesTotal,
        shortcodesQueryParams,
        setShortcodesQueryParams,
        savedGalleries 
    };
};

export { ShortcodeMaker };
```