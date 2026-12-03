(function () {
  'use strict';

  const siteRoot = new URL('../', document.currentScript.src);
  const domReady =
    document.readyState === 'loading'
      ? new Promise((resolve) =>
          document.addEventListener('DOMContentLoaded', resolve, { once: true }),
        )
      : Promise.resolve();

  async function loadFragment(name) {
    if (location.protocol !== 'file:') {
      try {
        const response = await fetch(new URL(`includes/${name}.html`, siteRoot), {
          cache: 'no-cache',
        });
        if (!response.ok) throw new Error(`Include failed: ${response.status}`);
        return await response.text();
      } catch (error) {
        if (!window.siteFragments?.[name]) throw error;
      }
    }
    if (!window.siteFragments?.[name]) throw new Error(`Missing include: ${name}`);
    return window.siteFragments[name];
  }

  window.siteIncludesReady = domReady.then(async () => {
    const slots = [...document.querySelectorAll('[data-include]')];
    await Promise.all(
      slots.map(async (slot) => {
        const name = slot.dataset.include;
        const template = document.createElement('template');
        template.innerHTML = await loadFragment(name);
        const fragmentRoot = new URL(`includes/${name}.html`, siteRoot);

        for (const element of template.content.querySelectorAll('[href], [src], [poster]')) {
          for (const attribute of ['href', 'src', 'poster']) {
            const value = element.getAttribute(attribute);
            if (!value || /^(#|data:|mailto:|tel:|javascript:)/i.test(value)) continue;
            element.setAttribute(attribute, new URL(value, fragmentRoot).href);
          }
        }
        const heading = template.content.querySelector('#hd_h1');
        if (heading) heading.textContent = document.body.dataset.pageTitle || document.title;
        slot.replaceWith(template.content);
      }),
    );
    document.dispatchEvent(new Event('site:ready'));
  });
})();
