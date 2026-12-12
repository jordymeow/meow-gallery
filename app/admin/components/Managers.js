// Previous: 5.5.2
// Current: 5.6.4

const { useState, useEffect } = wp.element;
import { NekoQuickLinks, NekoLink, NekoBlock, NekoSpacer } from '@neko-ui';

import { ShortcodeMaker } from './ShortcodeMaker';
import { CollectionMaker } from './CollectionMaker';
import { managerCss } from './ManagerCards';

const Managers = ({ busy, setBusyAction, layoutOptions, orderByOptions, mglGalleryShortcodeOverrideDisabled }) => {
    const [displayManager, setDisplayManager] = useState('galleries');
    const [selectedGalleriesItems, setSelectedGalleriesItems] = useState([]);
    const [allGalleries, setAllGalleries] = useState([]);

    const [managersModals, setManagersModals] = useState({
        selectMedia: false, 
        createShortcode: false, 
        shortcodeInformation: false,
        createCollection: false, 
        collectionInformation: false, 
        selectGalleries: false,
    });

    const { 
        jsxShortcodeMaker, 
        jsxCreateShortcodeModal, 
        jsxSelectImagesModal,
        jsxSelectLeadImageModal,
        jsxSelectPostsModal,
        jsxShortcodeInformationModal, 
        setSelectedIdsGalleryMaker, 
        shortcodesTotal,
        savedGalleries
    } = ShortcodeMaker({ 
        allGalleries,
        layoutOptions,
        orderByOptions,
        busy, 
        setBusyAction, 
        mglGalleryShortcodeOverrideDisabled, 
        setSelectedGalleriesItems, 
        modals: managersModals, 
        setModals: setManagersModals
    });

    // Update allGalleries when savedGalleries changes
    useEffect(() => {
        if (savedGalleries && Object.keys(savedGalleries).length > 0) {
            setAllGalleries(prev => ({ ...prev, ...savedGalleries }));
        }
    }, [savedGalleries]);

    const { 
        jsxCollectionMaker, 
        jsxModalCollectionInformation, 
        jsxModalSelectGalleries, 
        jsxModalCreateCollection, 
        collectionsTotal 
    } = CollectionMaker({
        allGalleries,
        busy, 
        setBusyAction, 
        jsxShortcodeMaker, 
        selectedGalleriesItems, 
        setSelectedIdsGalleryMaker, 
        modals: managersModals, 
        setModals: setManagersModals
    });

    const jsxQuickLinks =
        <NekoQuickLinks name='mgl-manager-links' value={displayManager} busy={busy}
            onChange={value => { setDisplayManager(value) }}>
            <NekoLink title={'Galleries'} value='galleries' count={shortcodesTotal} />
            <NekoLink title={'Collections'} value='collections' count={collectionsTotal} />
        </NekoQuickLinks>;
    
    const jsxManagers =
        <NekoBlock busy={busy} title="Galleries & Collections Managers" className="primary" style={{width: '100%'}}>
            <style>{managerCss}</style>
            {jsxQuickLinks}
            <NekoSpacer />
            {displayManager === 'galleries' && jsxShortcodeMaker}
            {displayManager === 'collections' && jsxCollectionMaker}
            
            {jsxModalCreateCollection}
            {jsxModalCollectionInformation}
            {jsxModalSelectGalleries}

            {jsxCreateShortcodeModal}
            {jsxSelectImagesModal}
            {jsxSelectLeadImageModal}
            {jsxSelectPostsModal}
            {jsxShortcodeInformationModal}
        </NekoBlock>

    return { jsxManagers };
};

export { Managers };