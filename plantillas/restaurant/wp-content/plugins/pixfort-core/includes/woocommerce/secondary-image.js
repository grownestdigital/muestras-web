(function () {
    'use strict';

    var selector = '[data-pix-secondary-product-image]';

    function loadSecondaryImage(wrapper) {
        if (!wrapper || wrapper.dataset.pixSecondaryLoaded || wrapper.dataset.pixSecondaryLoading) {
            return;
        }

        var image = wrapper.querySelector('.pix-secondary-product-image-secondary');
        if (!image || !image.dataset.src) {
            return;
        }

        wrapper.dataset.pixSecondaryLoading = '1';

        var complete = function () {
            wrapper.dataset.pixSecondaryLoaded = '1';
            wrapper.classList.add('is-pix-secondary-loaded');
            delete wrapper.dataset.pixSecondaryLoading;
        };

        image.addEventListener('load', complete, { once: true });
        image.addEventListener('error', function () {
            delete wrapper.dataset.pixSecondaryLoading;
        }, { once: true });

        if (image.dataset.sizes) {
            image.setAttribute('sizes', image.dataset.sizes);
        }

        if (image.dataset.srcset) {
            image.setAttribute('srcset', image.dataset.srcset);
        }

        image.setAttribute('src', image.dataset.src);

        if (image.complete && image.naturalWidth > 0) {
            complete();
        }
    }

    function loadFromEvent(event) {
        var wrapper = event.target && event.target.closest ? event.target.closest(selector) : null;

        if (!wrapper && event.target && event.target.querySelector) {
            wrapper = event.target.querySelector(selector);
        }

        loadSecondaryImage(wrapper);
    }

    document.addEventListener('mouseover', loadFromEvent, { passive: true });
    document.addEventListener('focusin', loadFromEvent);
    document.addEventListener('touchstart', loadFromEvent, { passive: true });
}());
