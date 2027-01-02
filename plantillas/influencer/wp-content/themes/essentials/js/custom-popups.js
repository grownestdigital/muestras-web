(function ($) {
	'use strict';

	if (typeof pixfort_main_object === 'undefined') {
		return;
	}

	function pixLSTest() {
		let test = 't';
		try {
			localStorage.setItem(test, test);
			localStorage.removeItem(test);
			return true;
		} catch (e) {
			return false;
		}
	}
	const isLSEnabled = pixLSTest();

	jQuery(document).ready(function ($) {
		function pixfort_popup(id = false) {
			if (window.loadPopup)
				window.loadPopup({
					id
				});
		}

		if (pixfort_main_object.hasOwnProperty('dataExitPopupId')) {
			setTimeout(function () {
				let currentExitPopup = false;
				let id = pixfort_main_object.dataExitPopupId;
				let exit_opened = false;
				let dataExitPopupOptionId = id;
				if (pixfort_main_object.hasOwnProperty('dataExitPopupOptionId')) {
					dataExitPopupOptionId = pixfort_main_object.dataExitPopupOptionId;
				}
				if (isLSEnabled) {
					currentExitPopup = localStorage.getItem('pix_exit_popup');
				}
				if (!currentExitPopup || currentExitPopup !== id) {
					document.addEventListener(
						'mouseout',
						function (e) {
							if (!exit_opened) {
								e = e ? e : window.event;
								let from = e.relatedTarget || e.toElement;
								if (!from || from.nodeName == 'HTML') {
									exit_opened = true;
									pixfort_popup(id);
									localStorage.setItem('pix_exit_popup', dataExitPopupOptionId);
								}
							}
						},
						false
					);
				}
			}, 0);
		}

		if (pixfort_main_object.hasOwnProperty('dataAutoPopupId')) {
			setTimeout(function () {
				let currentAutoPopup = false;
				let id = pixfort_main_object.dataAutoPopupId;
				let dataAutoPopupOptionId = id;
				if (pixfort_main_object.hasOwnProperty('dataAutoPopupOptionId')) {
					dataAutoPopupOptionId = pixfort_main_object.dataAutoPopupOptionId;
				}
				if (isLSEnabled) {
					currentAutoPopup = localStorage.getItem('pix_auto_popup');
				}
				if (!currentAutoPopup || currentAutoPopup !== dataAutoPopupOptionId) {
					let time = 1000;
					if (pixfort_main_object.hasOwnProperty('dataAutoPopupTime')) {
						time = pixfort_main_object.dataAutoPopupTime;
					}
					if (time && !isNaN(time)) {
						time = time * 1000;
					} else {
						time = 5000;
					}
					setTimeout(function () {
						pixfort_popup(id);
						localStorage.setItem('pix_auto_popup', dataAutoPopupOptionId);
					}, time);
				}
			}, 0);
		}
	});
})(jQuery);
