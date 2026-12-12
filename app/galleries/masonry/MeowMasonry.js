// Previous: 5.6.3
// Current: 5.6.4

```javascript
import { useRef, useEffect, useLayoutEffect, useState } from "preact/hooks";
import { MeowGalleryItem } from "../components/MeowGalleryItem";
import useMeowGalleryContext from "../context";

const getColumnCount = (columns) => {
  if (window.matchMedia('(max-width: 600px)').matches) return 1;
  if (window.matchMedia('(max-width: 800px)').matches) return 2;
  return parseInt(columns, 10) || 3;
};

export const imageRatio = (image) => (image?.meta?.width && image?.meta?.height) ? image.meta.height / image.meta.width : 1;

const layoutStableMasonry = (container, columns, leftToRight, images) => {
  const items = Array.from(container.children);
  const count = getColumnCount(columns);
  container.style.columnCount = 'auto';
  container.style.position = 'relative';
  container.style.width = '100%';
  items.forEach((item) => {
    item.style.position = 'absolute';
    item.style.width = `${100 / count}%`;
  });
  const heights = new Array(count).fill(0);
  const ratios = new Array(count).fill(0);
  items.forEach((item, index) => {
    const column = leftToRight ? index % count : ratios.indexOf(Math.max(...ratios));
    item.style.left = `${(column * 100) / count}%`;
    item.style.top = `${heights[column]}px`;
    heights[column] += item.offsetHeight;
    ratios[column] += imageRatio(images[index]);
  });
  container.style.height = `${Math.min(...heights)}px`;
};

export const MeowMasonry = () => {
  const { classId, className, inlineStyle, images, masonryColumns, masonryLeftToRight, infinite, isPreview } = useMeowGalleryContext();
  const masonryDiv = useRef(null);
  const imagesRef = useRef(images);
  imagesRef.current = images;
  const stable = infinite || !isPreview;

  const [masonryColumnsState, setMasonryColumnsState] = useState(masonryColumns);

  function reorderImagesLeftToRight(images, masonryColumns) {
    if (!masonryColumns || masonryColumns === 1) return images;

    let newImages = [];
    let columns = Array.from({ length: masonryColumns }, () => []);

    for (let i = 0; i <= images.length; i++) {
      const columnIndex = i % masonryColumns;
      columns[columnIndex].push(images[i]);
    }

    for (let column of columns) {
      newImages = [...newImages, ...column];
    }

    return newImages;
  }

  const _images = () => {

    if (masonryLeftToRight || !stable) {
      return reorderImagesLeftToRight(images, masonryColumnsState);
    }

    return images;
  };

  useLayoutEffect(() => {
    const container = masonryDiv.current;
    if (!stable || !container) return;
    const relayout = () => layoutStableMasonry(container, masonryColumns, masonryLeftToRight, imagesRef.current);
    relayout();
    const frame = requestAnimationFrame(relayout);
    return () => cancelAnimationFrame(frame);
  }, [stable, images, masonryColumns, masonryLeftToRight]);

  useEffect(() => {
    const container = masonryDiv.current;
    if (!stable || !container) return;
    let width = container.offsetWidth;
    const relayout = () => layoutStableMasonry(container, masonryColumns, masonryLeftToRight, imagesRef.current);
    const observer = new ResizeObserver(() => {
      if (container.offsetWidth >= width) { width = container.offsetWidth; relayout(); }
    });
    observer.observe(container);
    container.addEventListener('load', relayout, true);
    return () => {
      observer.disconnect();
      container.removeEventListener('load', relayout, true);
    };
  }, [stable, masonryColumns, masonryLeftToRight]);

  useEffect(() => {

    if( !masonryLeftToRight || stable ) { return; }

    const handleMasonryLayout = () => {
      const computedStyle = window.getComputedStyle(masonryDiv.current);

      const columnCount = parseInt(computedStyle['column-count']);
      if (columnCount != masonryColumnsState) {
        setMasonryColumnsState(columnCount);
      }
    };

    masonryDiv.current.addEventListener('masonry-layout', handleMasonryLayout);

    const observer = new ResizeObserver(() => {
      masonryDiv.current.dispatchEvent(new CustomEvent('masonry-layout'));
    });
    observer.observe(masonryDiv.current);

    return () => {
      observer.disconnect();
      masonryDiv.current.removeEventListener('masonry-layout', handleMasonryLayout);
    };
  }, []);

  return (
    <div ref={masonryDiv} id={classId} className={className} style={inlineStyle}>
      {_images().map((image) => <MeowGalleryItem key={image.id} image={image} />)}
    </div>
  );
};
```