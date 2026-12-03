(function () {
  'use strict';

  function initMenu() {
    const header = document.getElementById('hd');
    const menu = document.getElementById('total_m_lay');
    const backdrop = header.querySelector('.fix_bg');
    const trigger = header.querySelector('.btnMenu');
    const wrapper = document.getElementById('wrapper');
    trigger.setAttribute('aria-expanded', 'false');
    trigger.setAttribute('aria-controls', menu.id);
    trigger.setAttribute('aria-label', '메뉴 열기');

    const closeMenu = () => {
      menu.style.right = '-100%';
      backdrop.style.display = 'none';
      wrapper.classList.remove('wra_box');
      header.querySelector('.btnMenuClose')?.remove();
      trigger.setAttribute('aria-expanded', 'false');
    };
    trigger.addEventListener('click', () => {
      menu.style.display = 'block';
      backdrop.style.display = 'block';
      wrapper.classList.add('wra_box');
      requestAnimationFrame(() => {
        menu.style.right = '0';
      });
      trigger.setAttribute('aria-expanded', 'true');
      if (!header.querySelector('.btnMenuClose')) {
        const close = document.createElement('button');
        close.type = 'button';
        close.className = 'btnMenuClose';
        close.textContent = '닫기';
        close.addEventListener('click', closeMenu);
        menu.after(close);
      }
    });
    backdrop.addEventListener('click', closeMenu);
    header.querySelector('.btnClose')?.addEventListener('click', closeMenu);
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeMenu();
    });

    for (const item of header.querySelectorAll('.gnb_1dli')) {
      const setOpen = (open) => {
        item.classList.toggle('gnb_1dli_over', open);
        item.classList.toggle('gnb_1dli_on', open);
      };
      item.addEventListener('mouseenter', () => setOpen(true));
      item.addEventListener('mouseleave', () => setOpen(false));
      item.addEventListener('focusin', () => setOpen(true));
      item.addEventListener('focusout', (event) => {
        if (!item.contains(event.relatedTarget)) setOpen(false);
      });
    }
  }

  function initQuickLinks() {
    const quick = document.getElementById('quick');
    quick.querySelector('#quick-trigger').addEventListener('click', (event) => {
      event.stopPropagation();
      quick.classList.toggle('active');
    });
    document.addEventListener('click', () => quick.classList.remove('active'));
  }

  function initContent() {
    const visual = document.querySelector('.mainvisual .swiper');
    if (visual) {
      new Swiper(visual, {
        effect: 'fade',
        fadeEffect: { crossFade: true },
        speed: 1000,
        spaceBetween: 0,
        slidesPerView: 1,
        centeredSlides: true,
        loop: true,
        autoplay: { delay: 5000, disableOnInteraction: false },
      });
    }

  }

  document.addEventListener(
    'submit',
    (event) => {
      event.preventDefault();
      alert('정적 복제본에서는 검색·로그인·글쓰기·댓글 전송을 지원하지 않습니다.');
    },
    true,
  );
  document.addEventListener(
    'click',
    (event) => {
      if (event.target.closest('[data-local-unavailable]')) {
        event.preventDefault();
        alert('이 기능은 원본 서버가 필요한 기능으로 정적 복제본에서는 지원하지 않습니다.');
      }
    },
    true,
  );

  window.siteIncludesReady
    .then(() => {
      initMenu();
      initQuickLinks();
      initContent();
    })
    .catch((error) => console.error('공통 영역을 불러오지 못했습니다.', error));
})();
