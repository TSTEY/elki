'use strict';

document.addEventListener('DOMContentLoaded', () => {
  initZeroGalleries();
  initCtaModal();
  initAccordions();
});

function initZeroGalleries() {
  const galleryElems = document.querySelectorAll('.tn-elem[data-elem-type="gallery"]');
  if (!galleryElems.length) return;

  galleryElems.forEach((elem) => {
    const galleryContainer = elem.querySelector('.tn-atom__gallery');
    if (!galleryContainer) return;
    const rawImages = elem.getAttribute('data-field-imgs-value');
    if (!rawImages) return;

    let parsed;
    try {
      parsed = JSON.parse(rawImages.replace(/&quot;/g, '"'));
    } catch (error) {
      console.error('Failed to parse gallery images', error);
      return;
    }

    const images = (parsed || [])
      .map((item) => item.li_img || item.li_imgurl || '')
      .filter(Boolean);
    if (!images.length) return;

    buildCustomSlider(galleryContainer, images, elem);
  });

  function buildCustomSlider(container, images, elem) {
    container.innerHTML = `
      <div class="custom-slider" role="region" aria-label="Галерея изображений">
        <button class="custom-slider__arrow custom-slider__arrow--prev" type="button" aria-label="Предыдущее изображение"></button>
        <div class="custom-slider__viewport">
          ${images
            .map(
              (url, index) =>
                `<div class="custom-slider__slide${index === 0 ? ' is-active' : ''}" style="background-image:url('${url}')"></div>`,
            )
            .join('')}
        </div>
        <button class="custom-slider__arrow custom-slider__arrow--next" type="button" aria-label="Следующее изображение"></button>
        <div class="custom-slider__dots">
          ${images
            .map(
              (_, index) =>
                `<button class="custom-slider__dot${index === 0 ? ' is-active' : ''}" type="button" aria-label="Перейти к слайду ${index + 1}" data-slide="${index}"></button>`,
            )
            .join('')}
        </div>
      </div>`;

    const slider = container.querySelector('.custom-slider');
    const slides = Array.from(slider.querySelectorAll('.custom-slider__slide'));
    const dots = Array.from(slider.querySelectorAll('.custom-slider__dot'));
    const prevBtn = slider.querySelector('.custom-slider__arrow--prev');
    const nextBtn = slider.querySelector('.custom-slider__arrow--next');
    let current = 0;

    const setSlide = (index) => {
      if (!slides.length) return;
      current = (index + slides.length) % slides.length;
      slides.forEach((slide, idx) => slide.classList.toggle('is-active', idx === current));
      dots.forEach((dot, idx) => dot.classList.toggle('is-active', idx === current));
    };

    const autoplaySeconds = parseFloat(elem.getAttribute('data-field-slds_autoplay-value'));
    const autoplayDelay = !Number.isNaN(autoplaySeconds) && autoplaySeconds > 0 ? autoplaySeconds * 1000 : null;
    let autoplayTimer = null;

    const startAutoplay = () => {
      if (!autoplayDelay || slides.length < 2) return;
      autoplayTimer = window.setInterval(() => setSlide(current + 1), autoplayDelay);
    };

    const stopAutoplay = () => {
      if (autoplayTimer) {
        window.clearInterval(autoplayTimer);
        autoplayTimer = null;
      }
    };

    const restartAutoplay = () => {
      stopAutoplay();
      startAutoplay();
    };

    prevBtn?.addEventListener('click', () => {
      setSlide(current - 1);
      restartAutoplay();
    });

    nextBtn?.addEventListener('click', () => {
      setSlide(current + 1);
      restartAutoplay();
    });

    dots.forEach((dot) =>
      dot.addEventListener('click', () => {
        const targetIndex = parseInt(dot.dataset.slide || '0', 10);
        setSlide(Number.isNaN(targetIndex) ? 0 : targetIndex);
        restartAutoplay();
      }),
    );

    slider.addEventListener('mouseenter', stopAutoplay);
    slider.addEventListener('mouseleave', restartAutoplay);

    setSlide(0);
    startAutoplay();
  }
}

function initCtaModal() {
  const modal = document.getElementById('ctaModal');
  if (!modal) return;
  const dialog = modal.querySelector('.cta-modal__dialog');
  const closeElements = modal.querySelectorAll('[data-modal-close]');
  const targetPhrases = [
    'Получить КП',
    'Получить расчёт «под ключ»',
    'Получить расчет «под ключ»',
    'Хочу так же — рассчитайте под мой объем',
    'Хочу так же - рассчитайте под мой объем',
  ];

  const activatingButtons = Array.from(document.querySelectorAll('a.tn-atom, button.tn-atom')).filter((element) => {
    const text = element.textContent.replace(/\s+/g, ' ').trim();
    return targetPhrases.some((phrase) => text.includes(phrase));
  });

  if (!activatingButtons.length) return;

  const openModal = () => {
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('cta-modal-open');
    if (dialog && typeof dialog.focus === 'function') {
      dialog.focus();
    }
  };

  const closeModal = () => {
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('cta-modal-open');
  };

  activatingButtons.forEach((button) => {
    button.addEventListener('click', (event) => {
      event.preventDefault();
      openModal();
    });
  });

  closeElements.forEach((element) => {
    element.addEventListener('click', (event) => {
      event.preventDefault();
      closeModal();
    });
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && modal.classList.contains('is-open')) {
      closeModal();
    }
  });
}

function initAccordions() {
  const accordions = document.querySelectorAll('.t668__accordion');
  if (!accordions.length) return;

  accordions.forEach((accordion) => {
    const buttons = accordion.querySelectorAll('.t668__trigger-button');
    buttons.forEach((button) => {
      const header = button.closest('.t668__header');
      const content = header?.nextElementSibling;
      const initialOpen = button.getAttribute('aria-expanded') === 'true';
      setAccordionState(button, header, content, initialOpen);

      button.addEventListener('click', () => {
        const isOpen = button.getAttribute('aria-expanded') === 'true';
        if (!isOpen && accordion.dataset.accordion === 'true') {
          buttons.forEach((otherButton) => {
            if (otherButton === button) return;
            const otherHeader = otherButton.closest('.t668__header');
            const otherContent = otherHeader?.nextElementSibling;
            setAccordionState(otherButton, otherHeader, otherContent, false);
          });
        }
        setAccordionState(button, header, content, !isOpen);
      });
    });
  });
}

function setAccordionState(button, header, content, open) {
  if (!button || !content) return;
  button.setAttribute('aria-expanded', open ? 'true' : 'false');
  if (header) {
    header.classList.toggle('t668__opened', open);
  }
  if (open) {
    content.style.display = 'block';
    content.removeAttribute('hidden');
  } else {
    content.style.display = 'none';
    content.setAttribute('hidden', 'hidden');
  }
}

