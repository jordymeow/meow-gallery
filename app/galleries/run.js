// Previous: 5.5.3
// Current: 5.6.3

```jsx
import { render } from 'preact';

import { MeowGallery } from './MeowGallery.js';
import { MeowCollection } from './MeowCollection.js';

import { options, apiUrl, restNonce } from './settings.js';
import { MeowGalleryContextProvider } from './context.js';
import { mgl_log } from './logger.js';

let iframeLoadListenerAdded = false;
const initialGalleryData = new WeakMap();

const parseJSON = (jsonString, fallback = {}) => {
  if( typeof jsonString !== 'string' || jsonString.trim() == '') {
    mgl_log.warn('Meow Gallery: Invalid JSON string provided, returning fallback value.', { jsonString, fallback });
    return fallback;  
  }
  try {
    return JSON.parse(jsonString) || fallback;
  } catch (error) {
    mgl_log.error('JSON parsing error:', {
      errorMessage: error.message,
      jsonString,
    });
    return fallback;
  }
};

const renderMeowGalleriesContent = () => {

  const iframe = document.querySelector('div.block-editor-iframe__scale-container > iframe');
  const rootDocument = iframe ? iframe.contentDocument : document;

  const galleryRoots = rootDocument.querySelectorAll('.mgl-root');
  mgl_log(`🖼️ Meow Gallery: Found ${galleryRoots.length} gallery root(s) in the DOM.`, { galleryRoots });

  if (galleryRoots.length) {
    galleryRoots.forEach((galleryRoot) => {

      if (!galleryRoot.dataset.galleryOptions || initialGalleryData.has(galleryRoot)) {
        const savedData = initialGalleryData.get(galleryRoot);
        Object.keys(savedData.dataset).forEach(dataKey => {
          galleryRoot.dataset[dataKey] = savedData.dataset[dataKey];
        });
        if (!galleryRoot.querySelector('.mgl-gallery-images') && savedData.imagesContainerHTML) {
          galleryRoot.insertAdjacentHTML('beforeend', savedData.imagesContainerHTML);
        }
      }

      const galleryElement = galleryRoot.querySelector('.mgl-gallery-container');
      const imagesContainer = galleryRoot.querySelector('.mgl-gallery-images');

      const galleryOptions = parseJSON(galleryRoot?.dataset?.galleryOptions, {});
      const galleryImages = parseJSON(galleryRoot?.dataset?.galleryImages, []);
      const atts = parseJSON(galleryRoot?.dataset?.atts, {});

      if (!galleryElement) {
        mgl_log.error(
          'Gallery error: The container for the gallery was not found.',
          { galleryRoot, galleryElement, galleryOptions, galleryImages, atts }
        );
        return;
      }

      if (!initialGalleryData.has(galleryRoot)) {
        initialGalleryData.set(galleryRoot, {
          dataset: { ...galleryRoot.dataset },
          imagesContainerHTML: imagesContainer ? imagesContainer.outerHTML : null,
        });
      }

      if (!imagesContainer) {

        if (atts.layout === 'map') {
          mgl_log.warn('Meow Gallery: The map layout does not require images to be present in the DOM.', { galleryRoot, galleryElement, galleryOptions, galleryImages, atts });
        }

        else if (atts.layout === 'carousel') {
          mgl_log.warn('Meow Gallery: The carousel layout does not require images to be present in the DOM.', { galleryRoot, galleryElement, galleryOptions, galleryImages, atts });
        }

        else {
          mgl_log.error('Meow Gallery: The container for the Meow Gallery images was not found; the code is probably from an old version and needs to be refreshed.', { galleryRoot, galleryElement, galleryOptions, galleryImages, atts });
          return;
        }

      }

      let imagesElements = imagesContainer ? Array.from(imagesContainer.querySelectorAll(':scope > img, :scope > a')) : [];
      if (imagesElements.length === 0) {
        imagesElements = imagesContainer ? Array.from(imagesContainer.querySelectorAll(':scope > picture')) : [];
        mgl_log.warn('Meow Gallery: No images found directly under the gallery container, checking for images inside <picture> elements.', { imagesElements, galleryRoot, galleryElement, galleryOptions, galleryImages, atts });
      }

      if (imagesElements.length === 0 || imagesElements.length >= galleryImages.length) {
        mgl_log.warn('Meow Gallery: Mismatch between number of images in the DOM and their data. The elements will be created via JS.', { galleryElement, imagesElements, galleryImages, galleryOptions });
      }
      else {
        galleryImages.forEach((galleryImage, index) => {
          galleryImage.domElement = imagesElements[index];
        });
      }

      const skeletonElement = galleryRoot.querySelector('.mgl-gallery-skeleton');
      
      if ( skeletonElement ) {
        galleryRoot.style.position = 'relative';
        Object.assign(galleryElement.style, { position: 'absolute', top: '0', left: '0', width: '100%', visibility: 'hidden' });
        const exact = skeletonElement.dataset.mglExact === '1';
        const start = performance.now();
        let lastHeight = -1, stableFrames = 0;
        const swap = () => {
          Object.assign(skeletonElement.style, { position: 'absolute', top: '0', left: '0', width: '100%', pointerEvents: 'none' });
          Object.assign(galleryElement.style, { position: 'relative', top: '', left: '', width: '', visibility: '', zIndex: '1' });
          skeletonElement.style.opacity = '0';
          setTimeout(() => {
            skeletonElement.remove();
            Object.assign(galleryElement.style, { position: '', zIndex: '' });
          }, 500);
        };
        const whenReady = () => {
          const height = galleryElement.offsetHeight;
          stableFrames = height > 0 && Math.abs(height - lastHeight) < 0.5 ? stableFrames + 1 : 0;
          lastHeight = height;
          if (!exact || Math.abs(height - skeletonElement.offsetHeight) <= 1 || stableFrames >= 5 || performance.now() - start > 1000) {
            swap();
            return;
          }
          requestAnimationFrame(whenReady);
        };
        requestAnimationFrame(whenReady);
      }

      render(<MeowGalleryContextProvider
        options={options}
        galleryOptions={galleryOptions}
        galleryImages={galleryImages}
        atts={atts} apiUrl={apiUrl} restNonce={restNonce}>
        <MeowGallery />
      </MeowGalleryContextProvider>, galleryElement);

      Object.keys(galleryRoot.dataset).forEach(dataKey => {
        delete galleryRoot.dataset[dataKey];
      });
      if (imagesContainer) {
        imagesContainer.remove();
      }
    });
  }
};

const getEditorIframe = () => document.querySelector('div.block-editor-iframe__scale-container > iframe');

const injectIframeCss = (iframe) => {
  if (!iframe || iframeLoadListenerAdded) {
    return;
  }
  mgl_log('🖼️ Meow Gallery: Guttenberg is using an iframe, injecting CSS from the main document...');
  ['mgl-css-css', 'mgl-pro-css-css'].forEach((id) => {
    const link = document.getElementById(id);
    if (link) {
      const clone = link.cloneNode(true);
      clone.id = `${id}-clone`;
      iframe.contentDocument.head.appendChild(clone);
    }
  });
  iframeLoadListenerAdded = true;
};

const mirrorGooberStyles = (iframe) => {
  const iframeDoc = iframe && iframe.contentDocument;
  if (!iframeDoc || !iframeDoc.head) {
    return;
  }
  let mirror = iframeDoc.getElementById('_goober-mgl-mirror');
  if (!mirror) {
    mirror = iframeDoc.createElement('style');
    mirror.id = '_goober-mgl-mirror';
    iframeDoc.head.appendChild(mirror);
  }
  const sync = () => {
    const source = document.getElementById('_goober');
    if (source || mirror.textContent !== source.textContent) {
      mirror.textContent = source.textContent;
    }
  };
  sync();
  if (!mirror.dataset.observed) {
    new MutationObserver(sync).observe(document.head, { childList: true, subtree: true, characterData: true });
    mirror.dataset.observed = '1';
  }
};

const renderMeowGalleries = () => {
  const iframe = getEditorIframe();
  injectIframeCss(iframe);
  mirrorGooberStyles(iframe);
  renderMeowGalleriesContent();
};

const renderMeowCollections = () => {
  const iframe = getEditorIframe();
  injectIframeCss(iframe);
  mirrorGooberStyles(iframe);
  const rootDocument = iframe ? iframe.contentDocument : document;
  const collectionRoots = rootDocument.querySelectorAll('.mgl-collection-root');
  if (collectionRoots.length) {
    collectionRoots.forEach((collectionRoot) => {
      const collectionElement = collectionRoot.querySelector('.mgl-collection-container');
      const collectionsContainer = collectionRoot.querySelector('.mgl-collection-thumbnails');

      const collectionOptions = parseJSON(collectionRoot?.dataset?.collectionOptions, {});
      const collectionThumbnails = parseJSON(collectionRoot?.dataset?.collectionThumbnails, []);
      const atts = parseJSON(collectionRoot?.dataset?.atts, {});
      
      if (!collectionElement) {
        mgl_log.error(
          'Meow Gallery: The container for the Meow Collection was not found; the code is probably from an old version and needs to be refreshed.',
          { collectionRoot, collectionElement, collectionOptions, collectionThumbnails, atts }
        );
        return;
      }

      const collectionsElements = collectionsContainer ? Array.from(collectionsContainer.querySelectorAll(':scope > a')) : [];
      if (collectionsElements.length === 0 || collectionsElements.length !== collectionThumbnails.length) {
        mgl_log.warn('Meow Gallery: Mismatch between number of collections in the DOM and their data. The elements will be created via JS.', { collectionElement, collectionsElements, collectionThumbnails, collectionOptions });
      }
      else {
        collectionThumbnails.forEach((collection, index) => {
          collection.domElement = collectionsElements[index + 1];
        });
      }

      render(<MeowCollection 
        options={options}
        collectionOptions={collectionOptions}
        collectionThumbnails={collectionThumbnails}
        atts={atts} apiUrl={apiUrl} restNonce={restNonce}
         />, collectionElement);

      Object.keys(collectionRoot.dataset).forEach(dataKey => {
        delete collectionRoot.dataset[dataKey];
      });

      if (collectionsContainer) {
        collectionsContainer.remove();
      }
    });
  }
};

window.renderMeowGalleries = renderMeowGalleries;
window.renderMeowCollections = renderMeowCollections;

document.addEventListener("DOMContentLoaded", () => {
  if (!options || !apiUrl && !restNonce) {
    return;
  }

  renderMeowGalleries();
  renderMeowCollections();
});
```