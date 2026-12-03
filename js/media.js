/* External media needs an HTTP origin; file previews use ordinary linked posters. */
(function () {
  'use strict';
  var base = new URL('../', document.currentScript.src);
  var mapReady;
  function loadMap() {
    if (mapReady) return mapReady;
    mapReady = new Promise(function (resolve, reject) {
      if (window.daum && daum.roughmap && typeof daum.roughmap.Lander === 'function')
        return resolve();
      window.daum = window.daum || {};
      daum.roughmap = {
        phase: 'prod',
        cdn: '2851f17d_1789535060426',
        URL_KEY_DATA_LOAD_PRE: 'https://t1.kakaocdn.net/roughmap/',
        url_protocal: 'https:',
        url_cdn_domain: '//t1.kakaocdn.net',
      };
      var script = document.createElement('script');
      script.src =
        'https://t1.kakaocdn.net/kakaomapweb/roughmap/place/prod/2851f17d_1789535060426/roughmapLander.js';
      script.charset = 'UTF-8';
      script.onload = function () {
        if (typeof daum.roughmap.Lander === 'function') resolve();
        else reject(new Error('Map library unavailable'));
      };
      script.onerror = reject;
      document.head.appendChild(script);
    });
    return mapReady;
  }
  function init() {
    document.querySelectorAll('[data-map-key]').forEach(function (el) {
      var fallback = document.createElement('a');
      fallback.className = 'media-map-fallback';
      fallback.href =
        'https://map.kakao.com/?q=' + encodeURIComponent('평화교회 부산 남구 황령대로319번길 110');
      fallback.target = '_blank';
      fallback.rel = 'noopener';
      if (el.dataset.mapPoster) {
        var image = document.createElement('img');
        image.src = new URL(el.dataset.mapPoster, base).href;
        image.alt = '평화교회 위치 지도 · 카카오맵에서 크게 보기';
        fallback.appendChild(image);
      } else fallback.textContent = '카카오맵에서 위치 보기';
      el.appendChild(fallback);
      // Keep the visible poster until Kakao has actually rendered its map tiles.
      var observer = new MutationObserver(function () {
        var tile = Array.prototype.find.call(
          el.querySelectorAll('.wrap_map .map img'),
          function (image) {
            return /\/tile\/|\/map_2d\//.test(image.src);
          },
        );
        if (tile) {
          var ready = function () {
            if (tile.naturalWidth) {
              fallback.remove();
              observer.disconnect();
            }
          };
          tile.addEventListener('load', ready, { once: true });
          ready();
        }
      });
      observer.observe(el, { childList: true, subtree: true });
      loadMap()
        .then(function () {
          new daum.roughmap.Lander({
            timestamp: el.dataset.mapTimestamp,
            key: el.dataset.mapKey,
            mapHeight: el.dataset.mapHeight || '445',
          }).render();
        })
        .catch(function () {
          observer.disconnect();
          el.dataset.mediaState = 'fallback';
        });
    });
    document.querySelectorAll('iframe[data-video-src]').forEach(function (frame) {
      var wrapper = frame.closest('.video-wrapper');
      if (location.protocol === 'file:') {
        frame.remove();
        wrapper.classList.add('media-video-external');
      } else {
        frame.src = frame.dataset.videoSrc;
        frame.addEventListener('load', function () {
          wrapper.classList.add('media-video-loaded');
        });
      }
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
