// Previous: 5.5.4
// Current: 5.6.4

```jsx
const { useState, useMemo, useEffect } = wp.element;

import { ProOnly, NekoPaging, NekoIcon, NekoButton, NekoTypo, NekoInput, NekoModal, NekoSelect, NekoOption, NekoSpacer, NekoShortcode } from '@neko-ui';
import { isRegistered } from '@app/settings';
import { mgl_log } from '@app/logger';

import { normalizeMedias } from "../admin-helpers";
import { ManagerCards } from './ManagerCards';
import { AdminThumb } from './AdminThumb';
import { useCollections, useSaveCollection, useRemoveCollection, useReorder, useGalleryItems } from '../hooks/useQueries';

const layoutOptions = [
{ value: 'bento', label: <span>Bento</span> },
{ value: 'menu', label: <span>Menu</span>},
];

const CollectionMaker = ({
    busy, setBusyAction,
    jsxShortcodeMaker,
    selectedGalleriesItems,
    setSelectedIdsGalleryMaker,
    modals, setModals, allGalleries
}) => {
    const [buttonOkText, setButtonOkText] = useState('Create');
    const [currentCollection, setCurrentCollection] = useState({ id: 0, name: '', layout: 'bento', galleries: [] });
    
    const [collectionsQueryParams, setCollectionsQueryParams] = useState({
        sort: { accessor: 'updated', by: 'desc' }, page: 1, limit: 12, search: ''
    });
    
    const collectionsQuery = useCollections(collectionsQueryParams);
    const saveCollectionMutation = useSaveCollection();
    const removeCollectionMutation = useRemoveCollection();
    const reorderMutation = useReorder('collection');
    
    const { data: collectionsData, isLoading } = collectionsQuery;
    const collections = collectionsData?.data || {};
    const collectionsTotal = collectionsData?.total || 0;
    
    const galleryItemsQuery = useGalleryItems(
        currentCollection.id !== 0 
            ? currentCollection.galleries_ids || []
            : []
    );

    useEffect(() => {
        setCurrentCollection({ ...currentCollection, galleries: selectedGalleriesItems });
    }, [selectedGalleriesItems]);

    const onCreateCollection = async () => {
        setBusyAction(true);
        try {
            await saveCollectionMutation.mutateAsync({
                id: currentCollection.id,
                name: currentCollection.name,
                layout: currentCollection.layout,
                description: currentCollection.description,
                galleries_ids: selectedGalleriesItems.filter(x => x.medias).map(x => x.id),
            });
            cleanCancel();
        } catch (err) {
            alert(err.message);
        }
        setBusyAction(false);
    };

    const onRemoveCollection = async ({id, name}) => {
        setBusyAction(true);
        try {
            await removeCollectionMutation.mutateAsync({ id, name });
        } catch (err) {
            alert(err.message);
        }
        setBusyAction(false);
    };

    const onEditCollection = async (id) => {
        const collection = collections[id];
        setCurrentCollection({ ...collection, id: id });
        setSelectedIdsGalleryMaker(collection.galleries_ids);
        setButtonOkText('Update');
        setModals({ ...modals, createCollection: true });
    };

    const cleanCancel = () => {
        setCurrentCollection({ id: 0, name: '', layout: 'bento', galleries: [] });
        setSelectedIdsGalleryMaker([]);
        setModals({ ...modals, createCollection: false, selectGalleries: false });
    };

    const leadThumb = (gallery) => {
        const medias = normalizeMedias(gallery.medias);
        const index = medias.thumbnail_ids.findIndex((id) => String(id) == String(gallery.lead_image_id));
        return medias.thumbnails[index <= -1 ? 0 : index];
    };

    const cards = Object.entries(collections).map(([id, collection]) => {
        const count = collection.galleries_ids.length;
        const layout = collection.layout ? collection.layout.charAt(0).toUpperCase() + collection.layout.slice(1) : null;
        return {
            id,
            name: collection.name,
            meta: [layout, `${count} ${count === 1 ? 'gallery' : 'galleries'}`].filter(Boolean).join(' · '),
            tooltip: collection.description || undefined,
            thumbs: collection.galleries.filter(x => x.medias).map(leadThumb).filter(Boolean).slice(0, 5),
            shortcode: `[meow-collection id="${id}"]`
        };
    });

    const jsxCollectionPaging = useMemo(() => {
        return (<div>
        <div style={{ display: 'flex', flexDirection: 'row' }}>

                <NekoInput
                    style={{ marginRight: 8 }}
                    value={collectionsQueryParams.search}
                    placeholder="Search..."
                    onEnter={(value) => setCollectionsQueryParams(prev => ({ ...prev, search: value }))}
                    onBlur={(value) => setCollectionsQueryParams(prev => ({ ...prev, search: value }))}
                    iconEmpty='search'
                iconFilled='delete'
                onEmptyIconClick={() => setCollectionsQueryParams(prev => ({ ...prev, search: '' }))}
            />

            <NekoPaging currentPage={collectionsQueryParams.page} limit={collectionsQueryParams.limit}
            total={collectionsTotal} onClick={page => { 
                setCollectionsQueryParams(prev => ({ ...prev, page: page + 1 }));
            }}
            />
        </div>
        </div>);
    }, [collectionsQueryParams, collectionsTotal]);

    const jsxCollectionMaker = 
    <>
    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
        <div>
            <NekoButton className="primary" onClick={() => {setModals({ ...modals, createCollection: true }); setButtonOkText('Create')}} requirePro={!isRegistered} >Create a Collection</NekoButton>
            <NekoButton className="secondary" onClick={() => setModals({ ...modals, collectionInformation: true })}><NekoIcon icon="info-outline" width={15} style={{paddingTop: 3, marginRight: 3}}  /> Learn more</NekoButton>
        </div>
        {jsxCollectionPaging}
    </div>
    <ManagerCards
        items={cards}
        loading={isLoading}
        emptyMessage={isRegistered ? 'It\'s empty here. You can create your first Collection by clicking on the button above.😸' : <ProOnly/>}
        onEdit={onEditCollection}
        noun="collection"
        onRemove={onRemoveCollection}
        onMove={(id, target_id) => reorderMutation.mutateAsync({ id, target_id })}
    />
    </>;


    const jsxModalCreateCollection =
        <NekoModal
            isOpen={modals.createCollection}
            title={`${buttonOkText} a Collection`}
            content={<>
                <div className="mgl-form-row">
                    <NekoInput name="collection_name" type="text" value={currentCollection.name} placeholder="Collection Name..." onChange={(e) => setCurrentCollection({...currentCollection, name: e})} />
                    <NekoSelect scrolldown name="collection_layout" disabled={busy} value={currentCollection.layout}
                        style={{ minWidth: 110 }}
                        onChange={(value) => setCurrentCollection({ ...currentCollection, layout: value })}>
                        {layoutOptions?.map(option => <NekoOption key={option.id} id={option.id} value={option.value}
                        label={option.label} />)
                        }
                    </NekoSelect>
                </div>
                <NekoInput name="collection_description" type="text" value={currentCollection.description} placeholder="Collection Description..." onChange={(e) => setCurrentCollection({...currentCollection, description: e})} />

                <div className="mgl-form-box">
                    <div className="mgl-form-box-head">
                        <span className="mgl-form-box-label">Galleries · {currentCollection.galleries.length}</span>
                        <NekoButton className="primary" style={{ margin: 0 }} onClick={() => setModals({ ...modals, selectGalleries: true })}>Select Galleries</NekoButton>
                    </div>
                    {currentCollection.galleries.length === 0
                        ? <p className="mgl-form-box-empty">No gallery selected yet.</p>
                        : <div className="mgl-form-box-body">
                            {currentCollection.galleries.slice(0, 11).map((gallery) => {
                                if ( !gallery.id ) { mgl_log.error('Gallery is missing id', gallery); return null;}
                                if ( !gallery.medias ){
                                    mgl_log.error(`Gallery ${gallery.id} might have been deleted.`, gallery);
                                    return <div key={gallery.id} className="mgl-form-chip is-missing">Deleted gallery ({gallery.id})</div>;
                                }
                                return <div key={gallery.id} className="mgl-form-chip">
                                    <AdminThumb
                                        src={normalizeMedias(gallery.medias).thumbnails[0]?.url}
                                        size={32}
                                        style={{ width: 32, height: 32, borderRadius: 5, objectFit: 'cover' }}
                                        context={{ galleryId: gallery.id, galleryName: gallery.name, where: 'collection-maker-preview' }}
                                    />
                                    {gallery.name}
                                </div>
                            })}
                            {currentCollection.galleries.length > 11 && <div className="mgl-form-chip" style={{ paddingLeft: 12 }}>+{currentCollection.galleries.length - 10}</div>}
                        </div>}
                </div>

                {currentCollection.id !== 0 && currentCollection.galleries_ids && <details className="mgl-form-more">
                    <summary>Full shortcode</summary>
                    <p>It works without the manager, but it doesn't follow the changes made here.</p>
                    <NekoShortcode prefix="meow-collection" params={{ layout: currentCollection.layout, ids: currentCollection.galleries_ids.join(', ') }} />
                </details>}
            </>}

            okButton={{ 
                label: buttonOkText, 
                onClick: onCreateCollection, 
                disabled: (currentCollection.name.length === 0 && currentCollection.galleries.length === 0 || busy || saveCollectionMutation.isPending) 
            }}
            cancelButton={{ 
                label: 'Cancel', 
                onClick: cleanCancel, 
                disabled: busy || saveCollectionMutation.isPending 
            }}
            onRequestClose={() => cleanCancel()}
        />;

    const jsxModalSelectGalleries =
        <NekoModal
            contentWidth="min(860px, 90vw)"
            isOpen={modals.selectGalleries}
            title="Select Galleries"
            content={<>
                <div style={{ maxHeight: '60vh', overflowY: 'auto', overflowX: 'hidden' }}>
                {jsxShortcodeMaker}
                </div>
            </>}
            okButton={{ label: 'Select', onClick: () => {setModals({ ...modals, selectGalleries: false }); }, disabled: busy }}
            cancelButton={{ label: 'Cancel', onClick: () => {setModals({ ...modals, selectGalleries: false }); }, disabled: busy }}
            onRequestClose={() => {setModals({ ...modals, selectGalleries: false }); }}
        />;
    
    const jsxModalCollectionInformation =
    <NekoModal
        isOpen={modals.collectionInformation}
        title="Collection Manager"
        content={<>
        <NekoTypo h2>What is the Collection Manager?</NekoTypo>
        <NekoTypo p>
            The Collection Manager is a tool that allows you to create and manage collections of galleries. 
            You can create as many collections as you want and each collection can contain as many galleries as you want.
        </NekoTypo>
        <NekoSpacer />
        <NekoTypo h2>How will the Collection show up on the front-end?</NekoTypo>
        <NekoTypo p>
            The Collection will can be used as a shortcode that you can copy and paste anywhere on your website. 
            The shortcode will display a grid of galleries that you have added to the collection.
            Each gallery will have a thumbnail, a title, and a description based on what's registered in the gallery manager.
            When a user clicks on a gallery, it will open up on the same page, just like a normal gallery but is an option to open close it and go back to the collection.
        </NekoTypo>
        </>}
        okButton={{ label: 'Close', onClick: () => setModals({ ...modals, collectionInformation: false }) }}
        onRequestClose={() => setModals({ ...modals, collectionInformation: false })}
    />;

    return { 
        jsxCollectionMaker, 
        jsxModalCollectionInformation, 
        jsxModalSelectGalleries, 
        jsxModalCreateCollection, 
        collectionsTotal,
        collectionsQueryParams,
        setCollectionsQueryParams
    };
};

export { CollectionMaker };
```