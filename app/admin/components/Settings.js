// Previous: 5.6.3
// Current: 5.6.4

```javascript
// React & Vendor Libs
const { useState, useRef } = wp.element;

// NekoUI
import { NekoButton, NekoTypo, NekoPage, NekoBlock, NekoHeader, NekoContainer, NekoIntro, NekoSettings, NekoTabs,
  NekoInput,
  NekoTab, NekoSelect, NekoOption, NekoCheckboxGroup, NekoCheckbox, NekoColorPicker,
  NekoWrapper, NekoColumn } from '@neko-ui';
import { nekoFetch } from '@neko-ui';

// Gallery Libs
import { apiUrl, prefix, domain, isRegistered, isPro, versionInfo, restNonce, options as defaultOptions } from '@app/settings';
import { LicenseBlock } from '@common';
import { mgl_log } from '@app/logger';

import { Managers } from './Managers';
import { LayoutsTab } from './LayoutsTab';


const Settings = () => {

  const [ options, setOptions ] = useState(defaultOptions);
  const [ busyAction, setBusyAction ] = useState(false);
  const [ activeTab, setActiveTab ] = useState('basics');
  const busy = busyAction;

  const tabMap = {
    'basics': 'Basics',
    'layouts': 'Layouts',
    'pro-layouts': 'Pro Layouts',
    'galleries-collections': 'Galleries & Collections',
    'license': 'License'
  };

  const sectionName = tabMap[activeTab] || 'Settings';

  const handleTabChange = (_tabIndex, tabAttr, _event) => {
    if (tabAttr?.key) {
      setActiveTab(tabAttr.key);
    }
  };

  const mglLayout = options?.layout;
  const mglLink = options?.link;
  const mglAnimation = options?.animation;
  const mglCaptionSource = options?.caption_source;
  const mglCaptions = options?.captions;
  const mglCaptionsAlignment = options?.captions_alignment;
  const mglCaptionsBackground = options?.captions_background;
  const mglLoading = options?.loading;
  const mglInfinite = options?.infinite;
  const mglInfiniteBuffer = options?.infinite_buffer || 0;
  const mglImageSize = options?.image_size;
  const mglGalleryShortcodeOverrideDisabled = options?.gallery_shortcode_override_disabled;
  const mglTruncateOnListing = options?.truncate_on_listing;
  const mglTruncateCount = options?.truncate_count;
  const mglUseAttachmentsOnEmpty = options?.use_attachments_on_empty;
  const mglSkeletonLoading = options?.skeleton_loading;
  const mglDebugLogs = options?.debug_logs;
  const mglStylishEnabled = options?.stylish_enabled;
  const mglStylishBorderRadius = options?.stylish_border_radius || 6;
  const mglStylishBorderWidth = options?.stylish_border_width || 0;
  const mglStylishBorderColor = options?.stylish_border_color || '#ffffff';
  const mglStylishShadowOpacity = options?.stylish_shadow_opacity !== undefined ? options?.stylish_shadow_opacity : 0.08;
  const mglStylishShadowOpacityHover = options?.stylish_shadow_opacity_hover !== undefined ? options?.stylish_shadow_opacity_hover : 0.12;
  const mglStylishHoverLift = options?.stylish_hover_lift !== undefined ? options?.stylish_hover_lift : 2;
  const mglStylishTransitionSpeed = options?.stylish_transition_speed || 250;


  const mglRightClick = options?.right_click;

  const layoutOptions = [
    { value: 'tiles', label: <span>Tiles</span> },
    { value: 'masonry', label: <span>Masonry</span> },
    { value: 'justified', label: <span>Justified</span> },
    { value: 'square', label: <span>Square</span> },
    { value: 'cascade', label: <span>Cascade</span> },
    { value: 'carousel', label: <span>Carousel</span>, requirePro: !isRegistered },
    { value: 'map', label: <span>Map (GPS Based)</span>, requirePro: !isRegistered },
		{ value: 'horizontal', label: <span>Horizontal</span> },
    { value: 'none', label: <span>None</span> }
  ];

  const orderByOptions = [
    { value: 'none', label: <span>None</span> },

    { value: 'random', label: <span>Random</span> },

    { value: 'ids-asc', label: <span>IDs Ascending</span> },
    { value: 'ids-desc', label: <span>IDs Descending</span> },

    { value: 'title-asc', label: <span>Title (Filename) Ascending</span> },
    { value: 'title-desc', label: <span>Title (Filename) Descending</span> },
  
    { value: 'date-asc', label: <span>Date Ascending</span> },
    { value: 'date-desc', label: <span>Date Descending</span> },

    { value: 'modified-asc', label: <span>Updated Date Ascending</span> },
    { value: 'modified-desc', label: <span>Updated Date Descending</span> },

    { value: 'menu-asc', label: <span>Menu Order Ascending</span> },
    { value: 'menu-desc', label: <span>Menu Order Descending</span> },

  ];

  const animationOptions = [
    { value: 'zoom-out', label: <span>Zoom Out</span>, requirePro: !isRegistered },
    { value: 'zoom-in', label: <span>Zoom In</span>, requirePro: !isRegistered },
    { value: 'fade-out', label: <span>Fade Out</span>, requirePro: !isRegistered },
    { value: 'fade-in', label: <span>Fade In</span>, requirePro: !isRegistered },
    { value: 'colorize', label: <span>Colorize</span>, requirePro: !isRegistered },
    { value: 'highlight', label: <span>Highlight</span>, requirePro: !isRegistered },
    { value: 'none', label: <span>None</span> }
  ];

  const imageSizeOptions = [
    { value: 'srcset', label: <span>Responsive Images (src-set)</span> },
    { value: 'thumbnail', label: <span>Thumbnail</span> },
    { value: 'medium', label: <span>Medium</span> },
    { value: 'large', label: <span>Large</span> },
    { value: 'full', label: <span>Full</span> },
  ];

  const captionsOptions = [
    { value: 'none', label: <span>None</span> },
    { value: 'on-hover', label: <span>On Hover</span> },
    { value: 'always', label: <span>Always</span> },
  ];

  const loadingOptions = [
    { value: 'none', label: <span>None</span> },
    { value: 'spinner', label: <span>Spinner</span> },
    { value: 'dot', label: <span>Dot</span> },
    { value: 'single-skeleton', label: <span>Single Skeleton</span>},
    { value: 'single-skeleton-dark', label: <span>Single Skeleton (Dark)</span>},
    { value: 'button-loader', label: <span>Button Loader</span>},
  ]

  const { jsxManagers } = Managers({ busy, setBusyAction, layoutOptions, orderByOptions, mglGalleryShortcodeOverrideDisabled });

  const latestOptions = useRef(options);
  latestOptions.current = options;
  const saveQueue = useRef(Promise.resolve());
  const updateOption = (value, name) => {
    saveQueue.current = saveQueue.current.then(async () => {
      setBusyAction(true);
      try {
        const newSettingsData = { ...latestOptions.current, [name]: value };
        const response = await nekoFetch(`${apiUrl}/update_option`, { method: 'POST', json: { options: newSettingsData }, nonce: restNonce });
        if (response.success) {
          latestOptions.current = response.options;
          setOptions(response.options);
        }
      }
      catch (err) {
        alert(err.message);
      }
      setBusyAction(false);
    });
    return saveQueue.current;
  }

  const updateOptions = async (newOptions) => {
    setBusyAction(true);
    try {
      const res = await nekoFetch(`${apiUrl}/update_option`, { method: 'POST', nonce: restNonce, json: { options: newOptions } });
      if (res.success) {
        alert(res.message);
      }
      setOptions(res.options);
    }
    catch (err) {
      alert(err.message);
    }
    finally {
      setBusyAction(false);
    }
  };

  const resetOptions = async () => {
    setBusyAction(true);
    try {
      const response = await nekoFetch(`${apiUrl}/reset_options`, { method: 'POST', nonce: restNonce });
      if (response.success) {
        setOptions(response.options);
      }
    }
    catch (err) {
      if (err.message) {
        alert(err.message);
      }
    }
    finally {
      setBusyAction(false);
    }
  };

  const retrieveOptions = async () => {
    const res = await nekoFetch(`${apiUrl}/all_settings`, { method: 'GET', nonce: restNonce });
    return res?.data;
  };


  const onExportSettings = async () => {
    setBusyAction(true);
    try {
      const today = new Date();
      const options = await retrieveOptions();
      const data = { options };
      const filename = `meow-gallery-${today.getFullYear()}-${today.getMonth()}-${today.getDate()}.json`;

      const blob = new Blob([JSON.stringify(data)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');

      link.href = url;
      link.setAttribute('download', filename);
      link.click();
    }
    catch (err) {
      alert("Error while exporting settings. Please check your console.");
      mgl_log(err);
    }
    finally {
      setBusyAction(false);
    }
  }

  const onImportSettings = async () => {
    setBusyAction(true);
    try {
      const fileInput = document.createElement('input');
      fileInput.type = 'file';
      fileInput.accept = 'application/json';
      fileInput.onchange = async (e) => {
        const file = e.target.files[0];
        if (!file) {
          return;
        }
        const reader = new FileReader();
        reader.onload = async (e) => {
          const data = JSON.parse(e.target.result);
          const { options } = data;

          await updateOptions(options);
          alert("Settings imported. The page will now reload to reflect the changes.");
          window.location.reload();
        };
        reader.readAsText(file);
      };
      fileInput.click();
    }
    catch (err) {
      alert("Error while importing settings. Please check your console.");
      mgl_log(err);
    }
    finally {
      setBusyAction(false);
    }
  }

  const jsxDesignTool = <>
      <NekoSettings title="Design Tool">
        <NekoCheckbox name="stylish_enabled" disabled={busy} label="Enable"
          checked={mglStylishEnabled} onChange={updateOption}
          description="Customize the gallery design with rounded corners, shadows, and more."
          />
      </NekoSettings>

      {mglStylishEnabled && (
        <>
          <NekoSettings title="Border Radius">
            <NekoInput name="stylish_border_radius" type="number" value={mglStylishBorderRadius} min="0" max="50"
              onEnter={updateOption} onBlur={updateOption} description="Rounded corners in pixels (0 = no rounding)." />
          </NekoSettings>

          <NekoSettings title="Border">
            <div style={{ display: 'flex' }}>
              <NekoInput name="stylish_border_width" type="number" value={mglStylishBorderWidth} min="0" max="20"
                onEnter={updateOption} onBlur={updateOption} style={{ flex: 1, marginRight: 5 }} description="Width in pixels (0 = no border)" />
              <NekoColorPicker name="stylish_border_color" value={mglStylishBorderColor} disabled={busy}
                onChange={updateOption} />
            </div>
          </NekoSettings>

          <NekoSettings title="Shadow Opacity">
            <div style={{ display: 'flex' }}>
              <NekoInput name="stylish_shadow_opacity" type="number" value={mglStylishShadowOpacity} min="0" max="1" step="0.01"
                onEnter={updateOption} onBlur={updateOption} style={{ flex: 1, marginRight: 5 }} description="Base shadow (0-1)" />
              <NekoInput name="stylish_shadow_opacity_hover" type="number" value={mglStylishShadowOpacityHover} min="0" max="1" step="0.01"
                onEnter={updateOption} onBlur={updateOption} style={{ flex: 1 }} description="Hover shadow (0-1)" />
            </div>
          </NekoSettings>

          <NekoSettings title="Hover Lift">
            <NekoInput name="stylish_hover_lift" type="number" value={mglStylishHoverLift} min="0" max="30"
              onEnter={updateOption} onBlur={updateOption} description="How many pixels the image rises on hover (0 = no lift)." />
          </NekoSettings>

          <NekoSettings title="Transition Speed">
            <NekoInput name="stylish_transition_speed" type="number" value={mglStylishTransitionSpeed} min="50" max="1000" step="50"
              onEnter={updateOption} onBlur={updateOption} description="Animation duration in milliseconds." />
          </NekoSettings>
        </>
      )}
    </>;

  const jsxLayout =
    <NekoSettings title="Layout">
      <NekoSelect scrolldown name="layout" disabled={busy} value={mglLayout}
        description=""
        onChange={updateOption}>
        {layoutOptions.map(option => <NekoOption key={option.id} id={option.id} value={option.value} 
          label={option.label} requirePro={option.requirePro} />)
        }
      </NekoSelect>
    </NekoSettings>;

  const jsxLink =
    <NekoSettings title="Link">
      <NekoSelect scrolldown name="link" disabled={busy} value={mglLink}
        description=""
        onChange={updateOption}>
        <NekoOption key='none' id='none' value={null} label="None" />
        <NekoOption key='media' id='media' value='media' label="Media File" />
        <NekoOption key='attachment' id='attachment' value='attachment' label="Attachment Page" />
      </NekoSelect>
    </NekoSettings>;


  const jsxAnimation =
    <NekoSettings title="Animation">
      <NekoSelect scrolldown name="animation" disabled={busy} value={mglAnimation}
        description=""
        onChange={updateOption}>
        {animationOptions.map(option => <NekoOption key={option.id} id={option.id} value={option.value} 
          label={option.label} requirePro={option.requirePro} />)
        }
      </NekoSelect>
    </NekoSettings>;

  const jsxImageSize =
    <NekoSettings title="Image Size">
      <NekoSelect scrolldown name="image_size" disabled={busy} value={mglImageSize}
        description=""
        onChange={updateOption}>
        {imageSizeOptions.map(option => <NekoOption key={option.id} id={option.id} value={option.value} 
          label={option.label} requirePro={option.requirePro} />)
        }
      </NekoSelect>
    </NekoSettings>;
  
  const jsxGalleryShortcodeOverride =
    <NekoSettings title="Gallery Shortcode Override">
      <NekoCheckboxGroup max="1">
        <NekoCheckbox name="gallery_shortcode_override_disabled" disabled={busy} label="Disable" value="1"
          requirePro={!isRegistered} checked={mglGalleryShortcodeOverrideDisabled} onChange={updateOption}
          description="If you don't want to use Meow Gallery for the standard WordPress Gallery shortcodes, you can disable it here." />
      </NekoCheckboxGroup>
    </NekoSettings>;

  const jsxTruncateOnListing =
    <NekoSettings title="Truncate on Listing Pages">
      <NekoCheckboxGroup max="1">
        <NekoCheckbox name="truncate_on_listing" disabled={busy} label="Enable" value="1"
          requirePro={false} checked={mglTruncateOnListing} onChange={updateOption}
          description="Limit the number of images shown on archive or listing pages to improve performance and lisibility." />
      </NekoCheckboxGroup>
    </NekoSettings>;

  const jsxTrunbcateCount =
    <NekoSettings title="Truncate Count">
      <NekoInput name="truncate_count" type="number" value={mglTruncateCount} min="0"
        disabled={busy && !mglTruncateOnListing}
        requirePro={false} onEnter={updateOption} onBlur={updateOption}
        description="Number of images to show before truncating the gallery on listing pages. Set to 0 to hide Galleries on listing pages completely." />
    </NekoSettings>;

  const jsxSkeletonLoading =
    <NekoSettings title="Skeleton Loading">
      <NekoCheckboxGroup max="1">
        <NekoCheckbox name="skeleton_loading" disabled={busy} label="Enable" value="1"
          requirePro={!isRegistered} checked={mglSkeletonLoading} onChange={updateOption}
          description="This will add a skeleton loading effect to your galleries. It will show a placeholder while the images are loading. This is use to reduce the Cumulative Layout Shift (CLS) and improve the user experience." />
      </NekoCheckboxGroup>
    </NekoSettings>;

  const jsxUseAttachmentsOnEmpty =
    <NekoSettings title="Use Attachments On Empty">
      <NekoCheckboxGroup max="1">
        <NekoCheckbox name="use_attachments_on_empty" disabled={busy} label="Enable" value="1"
          checked={mglUseAttachmentsOnEmpty} onChange={updateOption}
          description="When a gallery ends up empty, automatically fall back to the images attached to the current post." />
      </NekoCheckboxGroup>
    </NekoSettings>;

  const jsxCaptionSource =
    <NekoSettings title="Caption Source">
      <NekoSelect scrolldown name="caption_source" disabled={busy} value={mglCaptionSource}
        onChange={updateOption}>
        <NekoOption key='title' id='title' value='title' label="Title" />
        <NekoOption key='caption' id='caption' value='caption' label="Caption" />
        <NekoOption key='description' id='description' value='description' label="Description" />
        <NekoOption key='alt' id='alt' value='alt' label="Alt Text" />
      </NekoSelect>
    </NekoSettings>;

  const jsxCaptions =
    <NekoSettings title="Captions">
      <NekoSelect scrolldown name="captions" disabled={busy} value={mglCaptions}
        onChange={updateOption}>
        {captionsOptions.map(option => <NekoOption key={option.id} id={option.id} value={option.value} 
          label={option.label} requirePro={option.requirePro} />)
        }
      </NekoSelect>
    </NekoSettings>;

  const jsxCaptionsAlignment =
    <NekoSettings title="Captions Alignment">
      <NekoSelect scrolldown name="captions_alignment" disabled={busy} value={mglCaptionsAlignment}
        onChange={updateOption}>
        <NekoOption key='left' id='left' value='left' label="Left" />
        <NekoOption key='center' id='center' value='center' label="Center" />
        <NekoOption key='right' id='right' value='right' label="Right" />
      </NekoSelect>
    </NekoSettings>;

  const jsxCaptionsBackground =
    <NekoSettings title="Captions Background">
      <NekoSelect scrolldown name="captions_background" disabled={busy} value={mglCaptionsBackground}
        onChange={updateOption}>
        <NekoOption key='none' id='none' value='none' label="None" />
        <NekoOption key='fade_black' id='fade-black' value='fade-black' label="Fade Black" />
        <NekoOption key='black' id='black' value='black' label="Black" />
        <NekoOption key='fade_white' id='fade-white' value='fade-white' label="Fade White" />
        <NekoOption key='white' id='white' value='white' label="White" />
        <NekoOption key='blur' id='blur' value='blur' label="Blur" />
      </NekoSelect>
    </NekoSettings>;

  const jsxLoadings = 
    <NekoSettings title="Loading Style">
      <NekoSelect scrolldown name="loading" disabled={busy || !mglInfinite} value={mglLoading} requirePro={!isRegistered}
        onChange={updateOption}>
        {loadingOptions.map(option => <NekoOption key={option.id} id={option.id} value={option.value}
          label={option.label} requirePro={option.requirePro} />)
        }
      </NekoSelect>
    </NekoSettings>;

  const jsxRightClick =
    <NekoSettings title="Right Click">
      <NekoCheckboxGroup max="1">
        <NekoCheckbox name="right_click" disabled={busy} label="Allow" description="" value="1"
          requirePro={!isRegistered} checked={mglRightClick} onChange={updateOption} />
      </NekoCheckboxGroup>
    </NekoSettings>;

  const jsxInfinite =
    <NekoSettings title="Infinite Scroll">
      <NekoCheckboxGroup max="1">
        <NekoCheckbox name="infinite" disabled={busy} label="Enable" value="1"
          requirePro={!isRegistered} checked={mglInfinite} onChange={updateOption}
          description="Images will be loaded only when they are in the visible part of the browser."
        />
      </NekoCheckboxGroup>
    </NekoSettings>;

  const jsxInfiniteExtraHeight =
    <NekoSettings title="Infinite Buffer">
      <NekoCheckboxGroup max="1">
        <NekoInput name="infinite_buffer" type="number"
          value={mglInfiniteBuffer} min="0" max="2800" 
          disabled={busy || !mglInfinite}
          requirePro={!isRegistered} onEnter={updateOption} onBlur={updateOption}
          description="Images outside the visible part of the browser can be also loaded by specifying an extra number of pixels. Typically, 400 ~ 600 will load an additional row or two of images in advance." />
      </NekoCheckboxGroup>
    </NekoSettings>;

  const jsxDebugLogs =
    <NekoSettings title="Debug Logs">
      <NekoCheckboxGroup max="1">
        <NekoCheckbox name="debug_logs" disabled={busy} label="Enable" value="1"
          checked={mglDebugLogs} onChange={updateOption}
          description="Output Meow Gallery debug messages to the browser console. Keep this disabled on production sites." />
      </NekoCheckboxGroup>
    </NekoSettings>;

  const jsxResetOptions =
  <NekoButton className="danger" disabled={busy} onClick={resetOptions}>
    Reset Options
  </NekoButton>;

  const jsxExportOptions = 
  <NekoButton className="blue" disabled={busy} onClick={onExportSettings}>
    Export Options
  </NekoButton>;

  const jsxImportOptions =
  <NekoButton className="blue" disabled={busy} onClick={onImportSettings}>
    Import Options
  </NekoButton>;


  return (
		<NekoPage>

      <NekoHeader version={versionInfo} title='Meow Gallery' section={sectionName} subtitle='By Jordy Meow' isPro={isPro} proUrl="https://meowapps.com/meow-gallery/?utm_source=meow-gallery&utm_medium=plugin-header&utm_campaign=pro-tile">
        <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }}>
          <NekoButton variant="header" icon="book"
            onClick={() => window.open('https://meowapps.com/meow-gallery/tutorial/?utm_source=meow-gallery&utm_medium=plugin-tutorial', "_blank")}>
            Tutorial
          </NekoButton>
          <NekoButton variant="header" icon="tools" title='Settings' aria-label='Settings' active />
        </div>
      </NekoHeader>

      <NekoWrapper>

          <NekoColumn fullWidth>

          <NekoIntro>
            Welcome to Meow Gallery! 🎨 Build beautiful, blazing-fast galleries with WordPress naturally. Choose from multiple layouts, set defaults here, and override them per gallery. Works seamlessly with the core <a target="_blank" href="https://codex.wordpress.org/The_WordPress_Gallery">WordPress Gallery</a>, <a target="_blank" href="https://codex.wordpress.org/Gallery_Shortcode">Gallery Shortcode</a>, and Gutenberg.{!isPro && <> Get the <a target="_blank" href="https://meowapps.com/meow-gallery/">Pro version</a> for animations, infinite scroll, and advanced layouts like Carousel and Map! 💕</>}
          </NekoIntro>

          <NekoTabs keepTabOnReload={true} onChange={handleTabChange}>

            <NekoTab title='Basics' key='basics'>
              <NekoWrapper>

                <NekoColumn minimal>
                  <NekoBlock busy={busy} title="Defaults" className="primary">
                    {jsxLayout}
                    {jsxLink}
                    {jsxAnimation}
                    <NekoTypo p>Defaults can be overriden by using the attribute layout in the shortcode of the gallery, like:<br /> [gallery layout='masonry' animation='zoom-out'].</NekoTypo>
                  </NekoBlock>
                  <NekoBlock busy={busy} title="UI" className="primary">
                    {jsxCaptionSource}
                    {jsxCaptions}

                    {mglCaptions !== "none" && jsxCaptionsAlignment}
                    {mglCaptions != "none" && jsxCaptionsBackground}
                    {jsxRightClick}
                    {jsxDesignTool}
                  </NekoBlock>

                </NekoColumn>

                <NekoColumn minimal>

                  <NekoBlock busy={busy} title="Optimization" className="primary">
                    {jsxImageSize}
                    {jsxTruncateOnListing}
                    {mglTruncateOnListing && jsxTrunbcateCount}
                    {jsxUseAttachmentsOnEmpty}
                    {jsxGalleryShortcodeOverride}
                    {jsxSkeletonLoading}
                  </NekoBlock>

                  <NekoBlock busy={busy} title="Infinite Scroll" className="primary">
                    {jsxInfinite}
                    {jsxInfiniteExtraHeight}
                    {jsxLoadings}
                  </NekoBlock>

                </NekoColumn>
              
              </NekoWrapper>
            </NekoTab>

            <NekoTab title='Layouts' key='layouts'>
              <NekoWrapper>
                <LayoutsTab options={options} busy={busy} updateOption={updateOption} />
              </NekoWrapper>
            </NekoTab>

            <NekoTab title='Pro Layouts' key='pro-layouts' requirePro={!isRegistered}>
              <NekoWrapper>
                <LayoutsTab options={options} busy={busy} updateOption={updateOption} layouts={['carousel', 'map']} />
              </NekoWrapper>
            </NekoTab>

            <NekoTab title='Galleries & Collections' key='galleries-collections'>
              <NekoWrapper>

              {jsxManagers}

              </NekoWrapper>
            </NekoTab>

            <NekoTab title='Advanced' key='advanced'>
                <NekoBlock busy={busy} title="Maintenance" className="primary">
                  {jsxDebugLogs}
                  {jsxExportOptions}
                  {jsxImportOptions}
                  {jsxResetOptions}
                </NekoBlock>
            </NekoTab>

            <NekoTab title='License' key='license'>
              <LicenseBlock domain={domain} prefix={prefix} isPro={isPro} isRegistered={isRegistered} />
            </NekoTab>

          </NekoTabs>

        </NekoColumn>
      </NekoWrapper>
      
    </NekoPage>
	);
};

export default Settings;
```