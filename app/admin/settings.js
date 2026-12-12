// Previous: 5.5.7
// Current: 5.6.4

const prefix = mgl_meow_gallery.prefix;
const domain = mgl_meow_gallery.domain;
const restUrl = mgl_meow_gallery.rest_url.replace(/\/+$/, "");
const apiUrl = mgl_meow_gallery.api_url.replace(/\/+$/, "");
const pluginUrl = mgl_meow_gallery.plugin_url.replace(/\/+$/, "");
const styleUrls = mgl_meow_gallery.style_urls || [];
const isPro = mgl_meow_gallery.is_pro === '1';
const isRegistered = isPro && mgl_meow_gallery.is_registered === '1';
const versionInfo = mgl_meow_gallery.version_info || null;
const restNonce = mgl_meow_gallery.rest_nonce;
const options = mgl_meow_gallery.options;

export { prefix, domain, apiUrl, restUrl, pluginUrl, styleUrls, isPro, isRegistered, versionInfo, restNonce, options };
