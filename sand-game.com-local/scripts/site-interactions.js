(function () {
  'use strict';

  const loadingOverlay = document.querySelector('.logading');


  function dismissLoadingOverlay(removeDelay = 900) {
    if (!loadingOverlay || !loadingOverlay.isConnected) return;
    loadingOverlay.classList.add('ready');
    window.setTimeout(() => loadingOverlay?.remove(), removeDelay);
  }

  // Safety net: a missing/failed animation dependency must never leave the page
  // permanently covered by the loading screen.
  window.setTimeout(() => dismissLoadingOverlay(700), 5000);

  const gsap = window.gsap;
  const gsapGlobals = gsap?.core?.globals?.() || {};
  const ScrollTrigger = window.ScrollTrigger || gsapGlobals.ScrollTrigger;
  const ScrollSmoother = window.ScrollSmoother || gsapGlobals.ScrollSmoother;
  const SmoothScroll = window.SmoothScroll;

  if (!gsap || !ScrollTrigger || !ScrollSmoother) {
    console.error('SAND animation libraries did not initialize.');
    dismissLoadingOverlay(700);
    return;
  }

  gsap.registerPlugin(ScrollTrigger, ScrollSmoother);

  const DESKTOP_FRAMES = {
    path: 'frames-156/JPEGs_pc/sand-site_',
    count: 155,
    width: 3360,
    height: 1440
  };

  const MOBILE_FRAMES = {
    path: 'frames-156/JPEGs_mobile/sand-site_mobile_',
    count: 156,
    width: 1800,
    height: 1440,
    middleFrame: 86,
    scrollFrameLimit: 60
  };

  const OPENING = {
    initialDelay: 500,
    animationDelay: 1000,
    playbackRate: 0.75,
    sourceFrameCount: 1630
  };
  OPENING.duration = OPENING.sourceFrameCount * OPENING.playbackRate + OPENING.animationDelay;

  const CONTENT_REVEAL_OFFSET = 40;
  const FIRST_SCREEN_RETURN_OFFSET = 60;
  const MOBILE_TEXT_REVEAL_OFFSET = 20;

  const canvas = document.getElementById('frame-sequence');
  const canvasContext = canvas?.getContext('2d');
  const openingVideo = document.getElementById('start-video');
  const scrollPrompt = document.querySelector('.scroll-needed');
  const contentScreen = document.querySelector('.screen_content');
  const finalLogo = document.querySelector('.screen_last__out-box.logo-wrapper');
  const finalButtons = document.querySelector('.screen_last__out-box.for-buttons');
  const finalScreen = document.querySelector('.screen_last');
  const supportUkraine = document.querySelector('.prapor');
  const frameEnd = document.querySelector('.frame-end');
  const contentSections = Array.from(document.querySelectorAll('.content-box'));

  const isMobileDevice = detectMobileDevice();
  let finalScreenVisible = false;
  let finalButtonTimers = [];
  let scrollFrameRequested = false;
  let previousScrollY = window.scrollY;

  function detectMobileDevice() {
    if (navigator.userAgentData && typeof navigator.userAgentData.mobile === 'boolean') {
      return navigator.userAgentData.mobile;
    }
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|Windows Phone|Mobi/i.test(navigator.userAgent);
  }

  function isAppleMobileDevice() {
    return /iPhone|iPad|iPod|webOS/i.test(navigator.userAgent);
  }

  function select(selector, root = document) {
    return root.querySelector(selector);
  }

  function selectAll(selector, root = document) {
    return Array.from(root.querySelectorAll(selector));
  }

  function frameUrl(configuration, frameNumber) {
    return `${configuration.path}${String(frameNumber).padStart(4, '0')}.jpg`;
  }

  function configureDeviceSpecificLayout() {
    if (isAppleMobileDevice()) {
      select('.logo')?.classList.add('mac');
    }

    if (!isMobileDevice) return;

    select('.pc-video')?.remove();
    const middleFrame = select('.frame-mid');
    if (middleFrame) {
      middleFrame.style.backgroundImage = `url('${frameUrl(MOBILE_FRAMES, MOBILE_FRAMES.middleFrame)}')`;
    }
    if (frameEnd) {
      frameEnd.style.backgroundImage = `url('${frameUrl(MOBILE_FRAMES, MOBILE_FRAMES.count)}')`;
    }
  }

  function scheduleClass(element, className, delay) {
    if (!element) return;
    window.setTimeout(() => element.classList.add(className), delay);
  }

  function initializeOpeningSequence() {
    if (!openingVideo) {
      select('.logo')?.classList.remove('hidden');
      document.querySelector('.lang')?.classList.add('active');
      dismissLoadingOverlay(700);
      return;
    }

    openingVideo.load();
    openingVideo.playbackRate = OPENING.playbackRate;

    window.setTimeout(() => {
      if (!isMobileDevice) {
        openingVideo.play().catch(() => {});
      }
      select('.logo')?.classList.remove('hidden');
    }, OPENING.animationDelay);

    const buttonsStart = OPENING.initialDelay + OPENING.duration;
    scheduleClass(select('.screen_first .button_youtube'), 'active', buttonsStart);
    scheduleClass(select('.screen_first .button_alpha'), 'active', buttonsStart + 300);
    scheduleClass(select('.screen_first .button_steam'), 'active', buttonsStart + 600);
    scheduleClass(select('.screen_first .social-icons'), 'active', buttonsStart + 900);
    scheduleClass(document.querySelector('.lang'), 'active', buttonsStart);

    openingVideo.classList.add('ready', 'anim');
    loadingOverlay?.classList.add('ready');

    const cleanupDelay = OPENING.duration + OPENING.initialDelay + OPENING.animationDelay + 400;
    window.setTimeout(() => {
      openingVideo.remove();
      loadingOverlay?.remove();
    }, cleanupDelay);

    const promptDelay = OPENING.duration * 0.8 + OPENING.initialDelay + OPENING.animationDelay;
    window.setTimeout(() => scrollPrompt?.classList.remove('hidden'), promptDelay);
  }

  function clearFinalButtonTimers() {
    finalButtonTimers.forEach(clearTimeout);
    finalButtonTimers = [];
  }

  function setFinalButtonsActive(active) {
    selectAll('.screen_last__out-box .button').forEach((button) => {
      button.classList.toggle('active', active);
    });
  }

  function showFinalScreen() {
    if (finalScreenVisible) return;
    finalScreenVisible = true;
    clearFinalButtonTimers();

    finalLogo?.classList.remove('hidden');
    finalButtons?.classList.remove('hidden');
    supportUkraine?.classList.add('hidden');
    select('.ScrollSmoother-wrapper')?.classList.add('back');
    if (isMobileDevice) frameEnd?.classList.remove('hidden');

    const staggeredButtons = [
      ['.screen_last__out-box .button_youtube', 500],
      ['.screen_last__out-box .button_alpha', 800],
      ['.screen_last__out-box .button_steam', 1100]
    ];
    staggeredButtons.forEach(([selector, delay]) => {
      finalButtonTimers.push(window.setTimeout(() => select(selector)?.classList.add('active'), delay));
    });

    const logoVideo = document.getElementById('logo-video');
    if (logoVideo) {
      try {
        logoVideo.currentTime = 0;
        logoVideo.play().catch(() => {});
      } catch (_) {}
    }
  }

  function hideFinalScreen() {
    if (!finalScreenVisible && finalLogo?.classList.contains('hidden')) return;
    finalScreenVisible = false;
    clearFinalButtonTimers();

    finalLogo?.classList.add('hidden');
    finalButtons?.classList.add('hidden');
    supportUkraine?.classList.remove('hidden');
    select('.ScrollSmoother-wrapper')?.classList.remove('back');
    if (isMobileDevice) frameEnd?.classList.add('hidden');
    setFinalButtonsActive(false);
  }

  function syncFinalScreenWithViewport() {
    if (!finalScreen) return;
    const rect = finalScreen.getBoundingClientRect();

    if (rect.top <= window.innerHeight * 0.58 && rect.bottom > window.innerHeight * 0.25) {
      showFinalScreen();
    } else if (rect.top > window.innerHeight * 0.78) {
      hideFinalScreen();
    }
  }

  function syncVisibleContent() {
    contentSections.forEach((section) => {
      const rect = section.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.76 && rect.bottom > 0) {
        section.classList.add('show');
        if (!isMobileDevice) {
          select('.text-box', section)?.classList.add('active');
        }
      }
    });
  }

  function updateDecorativeLines() {
    const divisor = isMobileDevice ? 8 : 16;
    const startingAngles = isMobileDevice ? [50, 25] : [100, 45];
    selectAll('.decor_circle-line').forEach((line, index) => {
      const baseAngle = startingAngles[index] ?? startingAngles[startingAngles.length - 1];
      line.style.transform = `rotate(${baseAngle + window.scrollY / divisor}deg)`;
    });
  }

  function handleScrollFrame() {
    scrollFrameRequested = false;
    syncVisibleContent();
    syncFinalScreenWithViewport();
    updateDecorativeLines();

    const currentScrollY = window.scrollY;
    if (currentScrollY > 500 && scrollPrompt && !scrollPrompt.classList.contains('hidden')) {
      scrollPrompt.classList.add('hidden');
      contentScreen?.classList.remove('hidden');
    }

    if (currentScrollY < previousScrollY - 6 && finalScreen) {
      const finalRect = finalScreen.getBoundingClientRect();
      if (finalRect.top > window.innerHeight * 0.45) {
        hideFinalScreen();
      }
    }
    previousScrollY = currentScrollY;
  }

  function handleScroll() {
    if (scrollFrameRequested) return;
    scrollFrameRequested = true;
    requestAnimationFrame(handleScrollFrame);
  }

  function smoothScrollTo(target, speed) {
    if (!target) return;
    if (typeof SmoothScroll === 'function') {
      const controller = new SmoothScroll();
      controller.animateScroll(target, target, {
        speed,
        easing: 'easeInOutCubic'
      });
      return;
    }
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function initializeSmoothScrolling() {
    ScrollSmoother.create({
      smooth: 1,
      effects: true
    });
  }

  function initializeParallax() {
    const timeline = gsap.timeline({
      scrollTrigger: {
        trigger: '.content_wrapper',
        start: 'top top',
        end: 'bottom top',
        scrub: true
      }
    });

    gsap.utils.toArray('.parallax').forEach((layer) => {
      const movement = isMobileDevice ? layer.offsetHeight * 2 : -(layer.offsetHeight * 0.5);
      timeline.to(layer, { y: movement, ease: 'none' }, 0);
    });
  }

  function revealSection(section) {
    section?.classList.add('show');
    if (!isMobileDevice) {
      select('.text-box', section)?.classList.add('active');
    }
  }

  function initializeSectionTriggers() {
    ScrollTrigger.create({
      trigger: '.screen_first',
      start: 'top top',
      end: '+=100%',
      onEnter() {
        if (!isMobileDevice) {
          window.scrollTo({ top: 500, behavior: 'smooth' });
        }
        scrollPrompt?.classList.add('hidden');
        contentScreen?.classList.remove('hidden');
      }
    });

    ScrollTrigger.create({
      trigger: '.screen_first',
      start: `top ${FIRST_SCREEN_RETURN_OFFSET}%`,
      end: '+=100%',
      onEnterBack() {
        smoothScrollTo(select('.screen_first'), 1000);
        scrollPrompt?.classList.remove('hidden');
        contentScreen?.classList.add('hidden');
        if (isMobileDevice) canvas?.classList.remove('hidden');
      }
    });

    const sectionSelectors = ['.game', '.world', '.walkers', '.text4'];
    sectionSelectors.forEach((selector) => {
      const section = select(selector);
      if (!section) return;
      ScrollTrigger.create({
        trigger: selector,
        start: `top ${100 - CONTENT_REVEAL_OFFSET}%`,
        end: '+=100%',
        onEnter: () => revealSection(section)
      });
    });

    if (isMobileDevice) {
      sectionSelectors.forEach((selector, index) => {
        const textBox = select(`${selector} .text-box`);
        if (!textBox) return;
        ScrollTrigger.create({
          trigger: textBox,
          start: `top ${100 - MOBILE_TEXT_REVEAL_OFFSET}%`,
          end: '+=100%',
          onEnter() {
            if (index === 0) canvas?.classList.add('hidden');
            textBox.classList.add('active');
          }
        });
      });
    }

    ScrollTrigger.create({
      trigger: '.text4',
      start: 'bottom 90%',
      end: '+=100%',
      onEnterBack: hideFinalScreen
    });

    const finalStartOffset = isMobileDevice ? '0%' : `${FIRST_SCREEN_RETURN_OFFSET - 20}%`;
    ScrollTrigger.create({
      trigger: '.text4',
      start: `bottom ${finalStartOffset}`,
      onEnter() {
        if (!isMobileDevice) {
          smoothScrollTo(finalScreen, 1500);
        }
        showFinalScreen();
      }
    });
  }

  function preloadFrames(configuration, maximumFrame) {
    const images = [];
    for (let frame = 0; frame <= maximumFrame; frame += 1) {
      const image = new Image();
      image.src = frameUrl(configuration, frame);
      images.push(image);
    }
    return images;
  }

  function initializeFrameSequence() {
    if (!canvas || !canvasContext) return;

    const configuration = isMobileDevice ? MOBILE_FRAMES : DESKTOP_FRAMES;
    canvas.width = configuration.width;
    canvas.height = configuration.height;

    const maximumLoadedFrame = isMobileDevice
      ? configuration.scrollFrameLimit
      : configuration.count - 1;
    const images = preloadFrames(configuration, maximumLoadedFrame);
    const playhead = { frame: 0 };

    function renderFrame() {
      const requestedFrame = Math.round(playhead.frame);
      const drawableFrame = Math.min(requestedFrame, maximumLoadedFrame);
      const image = images[drawableFrame];
      if (!image || !image.complete || image.naturalWidth === 0) return;
      canvasContext.clearRect(0, 0, canvas.width, canvas.height);
      canvasContext.drawImage(image, 0, 0);
    }

    gsap.to(playhead, {
      frame: configuration.count - 1,
      snap: 'frame',
      scrollTrigger: { scrub: 1 },
      onUpdate: renderFrame
    });

    images[0]?.addEventListener('load', renderFrame, { once: true });
  }

  function initializeButtonStrokeAnimations() {
    selectAll('.button').forEach((button) => {
      selectAll('.path', button).forEach((path) => {
        let length = 120;
        try {
          length = path.getTotalLength() || length;
        } catch (_) {}
        path.dataset.strokeLength = String(length);
        path.style.strokeDasharray = `${length}px`;
        path.style.strokeDashoffset = '0px';
      });

      button.addEventListener('mouseenter', () => {
        selectAll('.path', button).forEach((path) => {
          const length = Number(path.dataset.strokeLength) || 120;
          path.getAnimations().forEach((animation) => animation.cancel());
          path.animate(
            [{ strokeDashoffset: `${length}px` }, { strokeDashoffset: '0px' }],
            {
              duration: 680,
              easing: 'cubic-bezier(.22,.61,.36,1)',
              fill: 'both'
            }
          );
        });
      });
    });
  }

  function refreshAnimationsAfterAssetsLoad() {
    const refresh = () => {
      try {
        ScrollTrigger.refresh();
      } catch (_) {}
      syncVisibleContent();
      syncFinalScreenWithViewport();
    };

    window.setTimeout(refresh, 350);
    window.setTimeout(refresh, 1400);
  }

  function initializePage() {
    configureDeviceSpecificLayout();
    initializeOpeningSequence();
    initializeSmoothScrolling();
    initializeParallax();
    initializeSectionTriggers();
    initializeFrameSequence();
    initializeButtonStrokeAnimations();

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('wheel', (event) => {
      if (event.deltaY < 0 && finalScreen && finalScreen.getBoundingClientRect().top > window.innerHeight * 0.38) {
        hideFinalScreen();
      }
    }, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });

    syncVisibleContent();
    syncFinalScreenWithViewport();
    updateDecorativeLines();
    refreshAnimationsAfterAssetsLoad();
  }

  function bootPage() {
    try {
      initializePage();
    } catch (error) {
      console.error('SAND page initialization failed.', error);
      dismissLoadingOverlay(700);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootPage, { once: true });
  } else {
    bootPage();
  }
})();
