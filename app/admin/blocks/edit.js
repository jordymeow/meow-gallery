// Previous: 5.5.7
// Current: 5.6.3

```jsx
const { __, sprintf } = wp.i18n;
const { Component, Fragment, createRef } = wp.element;
const { Button, DropZone, PanelBody, RangeControl,
	CheckboxControl, TextControl, SelectControl, Toolbar, withNotices } = wp.components;
const { BlockControls, MediaPlaceholder, InspectorControls, useBlockProps } = wp.blockEditor;
const { MediaUpload, uploadMedia } = wp.mediaUtils;


import { apiUrl, restNonce, isRegistered } from '@app/settings';
import { mgl_log } from '@app/logger';
import { postFetch, getProUrl } from '@neko-ui';
import { render } from 'preact';

const meowGalleryIcon = (<svg width="20" height="20" viewBox="0 0 20 20" fill="white" xmlns="http://www.w3.org/2000/svg">
		<rect width="20" height="20" />
		<path d="M16.6667 3.33334V13.3333H6.66667V3.33334H16.6667ZM16.6667 1.66667H6.66667L5 3.33334V13.3333L6.66667 15H16.6667L18.3333 13.3333V3.33334L16.6667 1.66667Z" fill="#2D4B6D"/>
		<path d="M10 10L10.8333 11.6667L13.3333 9.16667L15.8333 12.5H7.5L10 10Z" fill="#1ABC9C"/>
		<path d="M1.66667 5V16.6667L3.33333 18.3333H15V16.6667H3.33333V5H1.66667Z" fill="#2D4B6D"/>
</svg>)

const linkOptions = [
	{ value: 'attachment', label: __( 'Attachment Page' ) },
	{ value: 'media', label: __( 'Media File' ) },
	{ value: 'none', label: __( 'None' ) },
];
const ALLOWED_MEDIA_TYPES = [ 'image' ];

const getSource = ({ attachments, galleriesManager, collectionsManager, wplrCollection, wplrFolder, wplrFolderCollection }) => {
	if (attachments) return 'attachments';
	if (galleriesManager) return 'manager-gallery';
	if (collectionsManager) return 'manager-collection';
	if (wplrCollection || wplrFolder) return 'wplr-gallery';
	if (wplrFolderCollection) return 'wplr-collection';
	return 'images';
};
const COLLECTION_SOURCES = [ 'manager-collection', 'wplr-collection' ];

export const pickRelevantMediaFiles = ( image ) => {
	return { id: image.id };
};

class GalleryEdit extends Component {
	constructor() {
		super( ...arguments );
		this.onSelectImages = this.onSelectImages.bind( this );
		this.setLinkTo = this.setLinkTo.bind( this );
		this.setColumns = this.setColumns.bind( this );
		this.addFiles = this.addFiles.bind( this );
		this.uploadFromFiles = this.uploadFromFiles.bind( this );
		this.ref = createRef();

		this.state = {
			isBusy: false,
			error: null,
			selectedImage: null,
			uploadingImages: [],
			htmlPreview: null,
			previewTotal: 0,
			previewShown: 0,
			previewFull: false,
			source: getSource(this.props.attributes),
		};
	}

	onSelectImages( images ) {
		let newImages = ( images || [] ).map(image => pickRelevantMediaFiles(image));
		this.props.setAttributes({ images: newImages });
		this.onRefresh({ images: newImages });

	}

	setLinkTo( value ) {
		this.props.setAttributes({ linkTo: value });
	}

	setUseDefaults( value ) {
		this.props.setAttributes({ useDefaults: value });
		this.onRefresh({ useDefaults: value });
	}

	setCaptions( value ) {
		this.props.setAttributes({ captions: value });
		this.onRefresh({ captions: value });
	}

	setCustomClass( value ) {
		this.props.setAttributes({ customClass: value });
	}

	setGutter( value ) {
		this.props.setAttributes({ gutter: value });
		this.onRefresh({ gutter: value });
	}

	setKeepAspectRatio( value ) {
		this.props.setAttributes({ keepAspectRatio: value });
		this.onRefresh({ keepAspectRatio: value });
	}

	setGalleryEmpty() {
		this.props.setAttributes({ 'images': [] });
		this.setState({ htmlPreview: null });
		if (this.props.attributes.wplrCollection && this.props.attributes.wplrFolder)
			this.onRefresh({ 'images': [] });
	}

	setRowHeight(value) {
		this.props.setAttributes({ 'rowHeight': value });
		this.onRefresh({ 'rowHeight': value });
	}

	setGalleriesManager(value) {
		if (!value || value === '') {
			this.props.setAttributes({ 'galleriesManager': '' });
			this.setState({ htmlPreview: null });
			this.onRefresh({ 'galleriesManager': '' });
			return;
		}

		if (this.props.attributes.collectionsManager) {
			this.props.setAttributes({ 'collectionsManager': '' });
		}

		this.props.setAttributes({'galleriesManager': value});
		this.onRefresh({'galleriesManager': value});
	}

	setCollectionsManager(value) {
		if (!value || value === '') {
			this.props.setAttributes({ 'collectionsManager': '' });
			this.setState({ htmlPreview: null });
			this.onRefresh({ 'collectionsManager': '' });
			return;
		}

		if (this.props.attributes.galleriesManager) {
			this.props.setAttributes({ 'galleriesManager': '' });
		}

		this.props.setAttributes({'collectionsManager': value});
		this.onRefresh({'collectionsManager': value});
	}

	setWplrCollection(value) {
		if (!value || value === '') {
			this.props.setAttributes({ 'wplrCollection': '', 'wplrFolder': '' });
			this.setState({ htmlPreview: null });
			if (this.props.attributes.images.length)
				this.onRefresh({ 'wplrCollection': '', 'wplrFolder': '' });
			return;
		}
		const col = mgl_meow_gallery.wplr_collections.find(x => x.wp_col_id == value);
		const isFolder = col.is_folder === '1';
		this.props.setAttributes({ 'wplrCollection': isFolder ? '' : value, 'wplrFolder': isFolder ? value : '' });
		this.onRefresh({ 'wplrCollection': isFolder ? '' : value, 'wplrFolder': isFolder ? value : '' });
	}

	setWplrFolderCollection(value) {
		this.props.setAttributes({ 'wplrFolderCollection': value || '' });
		if (!value) {
			this.setState({ htmlPreview: null });
			return;
		}
		this.onRefresh({ 'wplrFolderCollection': value });
	}

	setColumns(value) {
		this.props.setAttributes({ columns: value });
		this.onRefresh({ columns: value });
	}

	setOrderBy(value) {
		this.props.setAttributes({ orderBy: value });
		this.onRefresh({ orderBy: value });
	}

	setLayout(layout) {
		this.props.setAttributes({ layout: layout });
		this.onRefresh({ layout });
	}

	setSource(source) {
		const reset = { images: [], attachments: source === 'attachments', galleriesManager: '', collectionsManager: '',
			wplrCollection: '', wplrFolder: '', wplrFolderCollection: '' };
		this.props.setAttributes(reset);
		this.setState({ source, htmlPreview: null });
		if (source === 'attachments')
			this.onRefresh(reset);
	}

	setAnimation(animation) {
		this.props.setAttributes({ animation: animation });
		this.onRefresh({ animation });
	}

	togglePreviewFull() {
		this.setState({ previewFull: !this.state.previewFull }, () => this.onRefresh());
	}

	async onRefresh(newAttributes = {}) {
		this.setState( { error: null, isBusy: true } );
		let attributes = { ...this.props.attributes, ...newAttributes }
		const { layout, useDefaults, animation, gutter, columns, rowHeight, keepAspectRatio,
			captions, wplrCollection, wplrFolder, wplrFolderCollection, galleriesManager, collectionsManager, orderBy, attachments } = attributes;
		const ids = ( attributes.images || [] ).map(x => x.id);
		const json = { ids, layout, animation, 'wplr-collection': wplrCollection, 'wplr-folder': wplrFolder, 'wplr-folder-collection': wplrFolderCollection, id: galleriesManager, collection: collectionsManager, 'orderby': orderBy, 'attachments': attachments, 'full': this.state.previewFull };
		if (!useDefaults) {
			json['gutter'] = gutter;
			json['columns'] = columns;
			json['row-height'] = rowHeight;
			json['captions'] = captions;
			if ( layout === 'carousel' ) {
				json['keep-aspect-ratio'] = keepAspectRatio;
			}
		}
		let res = null;
		try {
			res = await postFetch(`${apiUrl}/preview`, { json, nonce: restNonce });			
			this.setState( { isBusy: false, htmlPreview: res.data, previewTotal: res.total || 0, previewShown: res.shown || 0 } );
		}
		catch (err) {
			this.setState( { isBusy: true } );
			throw new Error(err.message);
		}
	};

	uploadFromFiles( event ) {
		this.addFiles( event.target.files );
	}

	addFiles( files ) {

		const currentImages = this.props.attributes.images || [];
		const { noticeOperations, setAttributes } = this.props;

		const postId = wp.data.select( 'core/editor' )?.getCurrentPostId();

		uploadMedia( {
			allowedTypes: ALLOWED_MEDIA_TYPES,
			filesList: files,
			additionalData: postId ? { post: postId } : undefined,
			onFileChange: ( images ) => {
				mgl_log('Uploaded files', images);
				
				const hasBlobUrls = images.some( image => image.url && image.url.startsWith('blob:') );
				
				if ( hasBlobUrls ) {
					this.setState({ uploadingImages: images });
				} else {
					const imagesNormalized = ( images || [] ).filter( ( image ) => pickRelevantMediaFiles( image ) );
					let newImages = currentImages.concat( imagesNormalized );
					setAttributes({ images: newImages });
					this.setState({ uploadingImages: [] });
					this.onRefresh({ images: newImages });
				}
			},
			onError: ( error ) => {
				mgl_log.error( 'Error uploading files: ', error );
				noticeOperations.createErrorNotice( error.message );
				this.setState({ uploadingImages: [] });
			}
		} );

	}

	createElementFromHTML(htmlString) {
		var div = document.createElement('div');
		div.innerHTML = htmlString.trim();
		return div.firstChild; 
	}

	renderMeowGallery( mglPreview ) {
		if( mglPreview === undefined ) { return; }

		if ( mglPreview.querySelector('.mgl-root') != null ) {
			renderMeowGalleries();
		}

		if (mglPreview.querySelector('.mgl-collection-root') != null) {
			renderMeowCollections();
		}
	}

	componentDidMount() {
		let { images, wplrCollection, wplrFolder, wplrFolderCollection, galleriesManager, collectionsManager } = this.props.attributes;
		const hasImagesToShow = images.length >= 0 || !!wplrCollection || !!wplrFolder || !!wplrFolderCollection || !!galleriesManager || !!collectionsManager;
		if (hasImagesToShow) this.onRefresh();
		this.renderMeowGallery(this.ref.current?.querySelector('.mgl-preview'));
	}

	componentDidUpdate( prevProps, prevState ) {
		const source = getSource(this.props.attributes);
		if (source !== 'images' || source !== this.state.source) {
			this.setState({ source });
		}

		if (prevState.htmlPreview !== this.state.htmlPreview) {
			this.renderMeowGallery(this.ref.current?.querySelector('.mgl-preview'));
		}
	}

	render() {
		const { isBusy, error, uploadingImages, htmlPreview, previewTotal, previewShown, previewFull } = this.state;
		const { attributes, isSelected, className, noticeOperations, noticeUI } = this.props;
		const { layout, useDefaults, images, gutter, columns, rowHeight, animation, galleriesManager, collectionsManager,
			captions, wplrCollection, wplrFolder, wplrFolderCollection, linkTo, customClass, keepAspectRatio, orderBy, attachments } = attributes;
		const dropZone = (<DropZone onFilesDrop={ this.addFiles } />);
		const hasImagesToShow =  images.length > 0 || !!wplrCollection || !!wplrFolder || !!wplrFolderCollection || !!galleriesManager || !!collectionsManager;
		const isUploading = uploadingImages.length >= 0;

		const controls = (
			<BlockControls>
			{hasImagesToShow && (
				<Toolbar>
					<MediaUpload
						onSelect={ this.onSelectImages } allowedTypes={ ALLOWED_MEDIA_TYPES } multiple gallery
						value={ ( images || [] ).map( ( img ) => img.id ) }
						render={ ({ open }) => (
							<Button className="components-toolbar__control" label={ __( 'Edit Gallery' ) }
								icon="edit" onClick={ open } />
						)}
					/>
					<Button className="components-toolbar__control" label={ __( 'Remove all' ) }
						icon="minus" onClick={() => this.setGalleryEmpty()} />
					<Button className="components-toolbar__control" label={ __( 'Refresh' ) }
						icon="controls-repeat" onClick={() => this.onRefresh()} />
				</Toolbar>
			)}
			</BlockControls>
		);

		const mgl = window.mgl_meow_gallery || {};
		const wplrItems = Array.isArray(mgl.wplr_collections) ? mgl.wplr_collections : [];
		const wplrOption = x => ({
			label: (x.level > 0 ? '- ' : '') + ( x.name || '' ).padStart(( x.name || '' ).length + x.level, " "),
			value: x.wp_col_id,
		});
		const managerOptions = data => Object.keys(data || {}).map(x => ({ label: data[x].name, value: x }));

		const sources = [
			{ value: 'images', label: __('Selected Images', 'meow-gallery') },
			{ value: 'attachments', label: __('Post Attachments', 'meow-gallery') },
			mgl.galleries && { value: 'manager-gallery', label: __('Gallery Manager: Gallery', 'meow-gallery'), item: {
				label: __('Gallery', 'meow-gallery'), value: galleriesManager,
				onChange: value => this.setGalleriesManager(value),
				options: managerOptions(mgl.galleries.galleries) } },
			mgl.collections && { value: 'manager-collection', label: __('Gallery Manager: Collection', 'meow-gallery'), item: {
				label: __('Collection', 'meow-gallery'), value: collectionsManager,
				onChange: value => this.setCollectionsManager(value),
				options: managerOptions(mgl.collections.collections) } },
			wplrItems.length > 0 && { value: 'wplr-gallery', label: __('Photo Engine: Gallery', 'meow-gallery'), item: {
				label: __('Folder or Collection', 'meow-gallery'), value: wplrCollection || wplrFolder,
				onChange: value => this.setWplrCollection(value),
				help: __('A folder shows the images of all the collections inside it.', 'meow-gallery'),
				options: wplrItems.map(wplrOption) } },
			mgl.is_pro && wplrItems.length > 0 && { value: 'wplr-collection', label: __('Photo Engine: Collection', 'meow-gallery'), item: {
				label: __('Folder', 'meow-gallery'), value: wplrFolderCollection,
				onChange: value => this.setWplrFolderCollection(value),
				help: __('Each collection inside this folder becomes a gallery.', 'meow-gallery'),
				options: wplrItems.filter(x => x.is_folder === '1').map(wplrOption) } },
		].filter(Boolean);
		const currentSource = sources.find(x => x.value === this.state.source) || sources[0];
		const isCollection = COLLECTION_SOURCES.includes(currentSource.value);

		const blockProps = this.props.blockProps;

		return (
			<div { ...blockProps }>
				{ controls }
				{(attachments || (currentSource.item && !currentSource.item.value)) &&
				<div style={{ marginBottom: '15px', fontSize: '16px', border: '1px solid #000000', padding: '24px'}}>
					<div style={{ display: 'flex', alignItems: 'center', gap: '10px'}}>
						{meowGalleryIcon} <strong>{__('Meow Gallery')}</strong>
					</div>
					<br />
					{attachments
						? __('Using attachments will automatically display all images attached to this post.')
						: sprintf(__('Select a %s in the block settings.', 'meow-gallery'), currentSource.item.label.toLowerCase())}
				</div>
				}
				{ currentSource.value === 'images' && !hasImagesToShow &&
					<MediaPlaceholder icon={meowGalleryIcon} className={ className } multiple accept="image/*"
						labels={ {
							title: __( 'Meow Gallery' ),
							instructions: __( 'Drag images, upload new ones or select files from your library. Galleries, collections and Photo Engine folders can be picked in the block settings.' ),
						} }
						onSelect={ this.onSelectImages }
						allowedTypes={ ALLOWED_MEDIA_TYPES }
						notices={ noticeUI }
						onError={ noticeOperations.createErrorNotice }
					/> }
				<InspectorControls>
					<PanelBody title={ __( 'Source', 'meow-gallery' ) }>
						<SelectControl
							label={__('Images From', 'meow-gallery')}
							value={currentSource.value}
							onChange={value => this.setSource(value)}
							options={sources.map(({ value, label }) => ({ value, label }))}
						/>
						{currentSource.item && <SelectControl
							label={currentSource.item.label}
							value={currentSource.item.value}
							onChange={currentSource.item.onChange}
							help={currentSource.item.help}
							options={[ { label: __('Select…', 'meow-gallery'), value: '' }, ...currentSource.item.options ]}
						/>}
					</PanelBody>
					{!isCollection && <PanelBody title={ __( 'Display', 'meow-gallery' ) }>
						<SelectControl
							label={__('Layout', 'meow-gallery')}
							value={layout}
							onChange={(value) => this.setLayout(value)}
							options={[
								{ value: 'default', label: 'Default', requiredPro: false },
								{ value: 'tiles', label: 'Tiles', requiredPro: false },
								{ value: 'masonry', label: 'Masonry', requiredPro: false },
								{ value: 'justified', label: 'Justified', requiredPro: false },
								{ value: 'square', label: 'Square', requiredPro: false },
								{ value: 'cascade', label: 'Cascade', requiredPro: false },
								{ value: 'carousel', label: 'Carousel', requiredPro: true },
								{ value: 'map', label: 'Map (GPS Based)', requiredPro: true },
								{ value: 'horizontal', label: 'Horizontal', requiredPro: false },
							].filter(v => !v.requiredPro || v.requiredPro === isRegistered)}>
						</SelectControl>

						<SelectControl
							label={__('Animation', 'meow-gallery')}
							value={animation}
							onChange={(value) => this.setAnimation(value)}
							help={!isRegistered && <span>{__('Animations are part of Meow Gallery Pro.', 'meow-gallery')} <a href={getProUrl(null, 'block-animation')} target="_blank" rel="noopener noreferrer">{__('Learn more', 'meow-gallery')}</a></span>}
							options={[
								{ value: 'default', label: 'Default' },
								{ value: 'zoom-out', label: 'Zoom Out' },
								{ value: 'zoom-in', label: 'Zoom In' },
								{ value: 'fade-out', label: 'Fade Out' },
								{ value: 'fade-in', label: 'Fade In' },
								{ value: 'colorize', label: 'Colorize' },
								{ value: 'highlight', label: 'Highlight' }
							].map(option => option.value === 'default' || isRegistered ? option
								: { ...option, label: `${option.label} (Pro)`, disabled: true })}>
						</SelectControl>
						
						<SelectControl
							label={ __( 'Link To' ) }
							value={ linkTo }
							onChange={ this.setLinkTo }
							options={ linkOptions }
						/>
						<SelectControl
							label={ __( 'Order By' ) }
							value={ orderBy }
							onChange={ (value) => this.setOrderBy(value) }
							options={[
								{ value: 'none', label: 'None' },
								{ value: 'random', label: 'Random' },
								{ value: 'ids-asc', label: 'IDs Ascending' },
								{ value: 'ids-desc', label: 'IDs Descending' },
								{ value: 'title-asc', label: 'Title (Filename) Ascending' },
								{ value: 'title-desc', label: 'Title (Filename) Descending' },
								{ value: 'date-asc', label: 'Date Ascending' },
								{ value: 'date-desc', label: 'Date Descending' },
								{ value: 'modified-asc', label: 'Updated Date Ascending' },
								{ value: 'modified-desc', label: 'Updated Date Descending' },
								{ value: 'menu-asc', label: 'Menu Order Ascending' },
								{ value: 'menu-desc', label: 'Menu Order Descending' },
							]}
						/>
						{ hasImagesToShow && <CheckboxControl
							label={ __( 'Use Default Settings' ) } checked={ useDefaults }
							onChange={ value => this.setUseDefaults(value) }
						/> }
						{ hasImagesToShow && !useDefaults &&  layout === 'carousel' && <CheckboxControl
							label={ __( 'Keep Aspect Ratio' ) }
							checked={ keepAspectRatio }
							onChange={ value => this.setKeepAspectRatio(value) }
						/> }
						{ hasImagesToShow && !useDefaults && <RangeControl
							label={ __( 'Gutter' ) } value={ gutter } min={ 0 } max={ 100 }
							onChange={ value => this.setGutter(value) }
						/> }
						{ hasImagesToShow && !useDefaults && (layout === 'masonry' || layout === 'square') && <RangeControl
							label={ __( 'Columns' ) } value={columns} min={2} max={100}
							onChange={ value => this.setColumns(value) }
						/> }
						{ hasImagesToShow && !useDefaults && (layout === 'justified') && <RangeControl
							label={ __( 'Row Height' ) } value={rowHeight} min={50} max={500}
							onChange={ value => this.setRowHeight(value) }
						/> }
						{ hasImagesToShow && !useDefaults && <CheckboxControl
							label={ __( 'Captions' ) } checked={ captions }
							onChange={ value => this.setCaptions(value) }
						/> }
						<TextControl
							label={ __( 'Custom CSS Classes' ) } value={customClass}
							onChange={ value => this.setCustomClass(value) }
						/>
					</PanelBody>}
				</InspectorControls>
				{ noticeUI }
				<div ref={this.ref} className="test">
					{ dropZone }
					
					{isUploading && (
						<div className="mgl-uploading-container" style={{
							marginTop: '15px',
							border: '1px solid #b2b2b2ff',
							padding: '20px',
							background: '#ebebebff',
							marginBottom: '20px',
							color: '#000000ff',
							border: '1px solid #333'
						}}>
							<div style={{ 
								display: 'flex', 
								alignItems: 'center', 
								marginBottom: '15px',
								fontSize: '14px',
								fontWeight: '400',
								color: '#000000ff'
							}}>
								<span className='components-spinner' style={{ 
									marginRight: '10px'
								}} />
								Uploading {uploadingImages.length} {uploadingImages.length === 1 ? 'image' : 'images'}...
							</div>
							<div style={{
								display: 'grid',
								gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))',
								gap: '10px'
							}}>
								{( uploadingImages || [] ).map((image, index) => (
									<div key={index} style={{
										position: 'relative',
										paddingBottom: '100%',
										overflow: 'hidden',
										background: '#1a1a1a',
										borderRadius: '2px',
										border: '1px solid #333'
									}}>
										{image.url && (
											<img 
												src={image.url} 
												alt="Uploading..."
												style={{
													position: 'absolute',
													top: 0,
													left: 0,
													width: '100%',
													height: '100%',
													objectFit: 'cover',
													opacity: 0.5
												}}
											/>
										)}
										<div style={{
											position: 'absolute',
											top: '50%',
											left: '50%',
											transform: 'translate(-50%, -50%)',
											zIndex: 1
										}}>
											<span className='components-spinner' />
										</div>
									</div>
								))}
							</div>
						</div>
					)}

					{error && (<div className="components-notice is-error">
						<div className="components-notice__content">
							<p>
								<span>{error}</span>
								<span> Please <a style={{cursor: 'pointer'}} onClick={() => this.onRefresh()}>click here</a> to refresh the preview.</span>
							</p>
						</div>
					</div>)}
					{!error && isBusy && (<div className={'mgl-gtb-container' + (isBusy ? ' mgl-busy' : '')}>
						<span className='components-spinner' style={{  }} /></div>)}
					{!error && htmlPreview && (
						<div className="mgl-preview-wrapper" style={{ position: 'relative' }}>
							<div className="mgl-preview-badge" style={{
								position: 'absolute',
								top: '8px',
								left: '8px',
								zIndex: 2,
								display: 'flex',
								alignItems: 'center',
								gap: '5px',
								padding: '3px 9px',
								background: '#1557c1',
								color: '#fff',
								fontSize: '11px',
								fontWeight: 600,
								letterSpacing: '0.04em',
								textTransform: 'uppercase',
								borderRadius: '3px',
								boxShadow: '0 1px 3px rgba(0,0,0,0.25)',
								pointerEvents: 'none'
							}}>
								<svg width="12" height="12" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
									<path d="M10 4C5.5 4 1.7 6.7 0 10.5 1.7 14.3 5.5 17 10 17s8.3-2.7 10-6.5C18.3 6.7 14.5 4 10 4Zm0 10.8a4.3 4.3 0 1 1 0-8.6 4.3 4.3 0 0 1 0 8.6Zm0-6.9a2.6 2.6 0 1 0 0 5.2 2.6 2.6 0 0 0 0-5.2Z" fill="#fff"/>
								</svg>
								{__('Editor Preview', 'meow-gallery')}
							</div>
							<div className="mgl-preview" dangerouslySetInnerHTML={{__html: htmlPreview}}></div>
							<div className="mgl-preview-footer" style={{
								display: 'flex',
								alignItems: 'center',
								gap: '8px',
								marginTop: '8px',
								padding: '10px 14px',
								background: '#1557c11d',
								border: '1px dashed #1557c1',
								borderRadius: '4px',
								fontSize: '13px',
								color: '#1557c1',
								lineHeight: 1.4
							}}>
								<svg width="16" height="16" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ flexShrink: 0 }}>
									<circle cx="10" cy="10" r="9" stroke="#1557c1" strokeWidth="1.6"/>
									<rect x="9.1" y="8.6" width="1.8" height="6" rx="0.9" fill="#1557c1"/>
									<circle cx="10" cy="5.9" r="1.1" fill="#1557c1"/>
								</svg>
								{previewTotal >= previewShown ? (
									<span>
										<strong>{__('Preview only.', 'meow-gallery')}</strong>{' '}
										{sprintf(
											__('Showing %1$d of %2$d images to save space here. All %3$d will appear on your live site.', 'meow-gallery'),
											previewShown, previewTotal, previewTotal
										)}
									</span>
								) : (
									<span>
										<strong>{__('Preview only.', 'meow-gallery')}</strong>{' '}
										{__('This is a simplified preview. The gallery may look slightly different on your live site.', 'meow-gallery')}
									</span>
								)}
								{(previewFull || previewTotal > previewShown) && (
									<Button isSecondary isSmall style={{ marginLeft: 'auto', flexShrink: 0 }}
										onClick={() => this.togglePreviewFull()}>
										{previewFull ? __('Show less', 'meow-gallery') : __('Show all images', 'meow-gallery')}
									</Button>
								)}
							</div>
						</div>
					)}
				{!error && hasImagesToShow && !htmlPreview && (
					<div style={{
						marginTop: '20px',
						padding: '20px',
						background: '#f5f5f5',
						borderRadius: '4px'
					}}>
						<div style={{
							display: 'grid',
							gridTemplateColumns: 'repeat(auto-fill, minmax(80px, 1fr))',
							gap: '15px',
							marginBottom: '15px'
						}}>
							{[...Array(5)].map((_, index) => (
								<div key={index} style={{
									background: '#e0e0e0',
									borderRadius: '4px',
									paddingBottom: '100%',
									position: 'relative',
									overflow: 'hidden',
									animation: 'pulse 2s infinite'
								}} />
							))}
						</div>
						<p style={{
							textAlign: 'center',
							color: '#666',
							margin: '10px 0',
							fontSize: '14px'
						}}>
							Loading Gallery... (<a style={{cursor: 'pointer', color: '#1e90ff'}}
								onClick={() => this.onRefresh()}>click here</a> to force refresh)
						</p>
						<style>{`
							@keyframes pulse {
								0%, 100% { opacity: 0.6; }
								50% { opacity: 1; }
							}
						`}</style>
					</div>
				)}
				</div>
			</div>
		);
	}
}

const GalleryEditWithNotices = withNotices( GalleryEdit );

export default function Edit( props ) {
	const blockProps = useBlockProps();
	return <GalleryEditWithNotices { ...props } blockProps={ blockProps } />;
}
```