const BUTTON_SELECTOR = '.pixfort-likes';
const COUNT_SELECTOR = '.pixfort-likes-count';
const ODOMETER_MODULE_SPECIFIER = window.pixfortLikesOdometerModuleId || 'pixfort-likes-odometer';
const LIKED_CLASS = 'pixfort-likes-liked';
const WAITING_CLASS = 'pix-waiting';
const ODOMETER_DURATION = 500;

let isInitialized = false;
let odometerPromise = null;

function getButtons() {
	return Array.from(document.querySelectorAll(BUTTON_SELECTOR));
}

function getCountValue(value) {
	const count = Number.parseInt(value, 10);

	return Number.isNaN(count) ? 0 : count;
}

function getAjaxUrl(button) {
	return button && button.dataset ? button.dataset.ajaxUrl || '' : '';
}

function buildRequestBody(payload) {
	const params = new URLSearchParams();

	Object.keys(payload).forEach((key) => {
		params.append(key, payload[key] == null ? '' : String(payload[key]));
	});

	return params.toString();
}

async function postRequest(url, payload) {
	return fetch(url, {
		method: 'POST',
		credentials: 'same-origin',
		headers: {
			'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
		},
		body: buildRequestBody(payload),
	});
}

async function ensureOdometer() {
	if (window.Odometer) {
		return window.Odometer;
	}

	if (!odometerPromise) {
		odometerPromise = import(ODOMETER_MODULE_SPECIFIER)
			.then(() => window.Odometer || null)
			.catch(() => null);
	}

	return odometerPromise;
}

function updateCount(countElement, value) {
	if (!countElement) {
		return;
	}

	const count = getCountValue(value);
	countElement.dataset.count = String(count);

	if (!window.Odometer) {
		countElement.textContent = String(count);
		return;
	}

	if (!countElement._pixfortOdometer) {
		countElement._pixfortOdometer = new window.Odometer({
			el: countElement,
			duration: ODOMETER_DURATION,
		});
	}

	countElement._pixfortOdometer.update(count);
}

async function hydrateCounts(buttons) {
	await ensureOdometer();

	buttons.forEach((button) => {
		const countElement = button.querySelector(COUNT_SELECTOR);

		if (countElement) {
			updateCount(countElement, countElement.dataset.count);
		}
	});
}

async function refreshAjaxCounts(buttons) {
	if (!document.body.classList.contains('ajax-pixfort-likes')) {
		return;
	}

	await Promise.all(buttons.map(async (button) => {
		const ajaxUrl = getAjaxUrl(button);

		if (!ajaxUrl || !button.id) {
			return;
		}

		try {
			const response = await postRequest(ajaxUrl, {
				action: 'pixfort-likes',
				post_id: button.id,
			});

			if (!response.ok) {
				return;
			}

			button.innerHTML = await response.text();
		} catch (error) {
			return;
		}
	}));
}

function updateButtonState(button, data) {
	const icon = button.querySelector('.pixfort-likes-icon');
	const likedState = button.querySelector('.pixfort-likes-small');

	if (icon && typeof data.icon === 'string') {
		icon.innerHTML = data.icon;
	}

	if (likedState) {
		likedState.classList.toggle(LIKED_CLASS, data.action === 'like');
	}

	button.classList.toggle('active', data.action === 'like');

	if (typeof data.count !== 'undefined') {
		updateCount(button.querySelector(COUNT_SELECTOR), data.count);
	}
}

function bindClickHandler() {
	document.addEventListener('click', async (event) => {
		const button = event.target.closest(BUTTON_SELECTOR);

		if (!button) {
			return;
		}

		event.preventDefault();

		if (button.classList.contains(WAITING_CLASS)) {
			return;
		}

		const ajaxUrl = getAjaxUrl(button);

		if (!ajaxUrl || !button.id) {
			return;
		}

		button.classList.add(WAITING_CLASS);

		try {
			const postfix = button.querySelector('.pixfort-likes-postfix');
			const response = await postRequest(ajaxUrl, {
				action: 'pixfort-likes',
				likes_id: button.id,
				postfix: postfix ? postfix.textContent : '',
			});

			if (!response.ok) {
				return;
			}

			const data = await response.json();

			if (!data || typeof data !== 'object') {
				return;
			}

			await ensureOdometer();
			updateButtonState(button, data);
		} catch (error) {
			return;
		} finally {
			button.classList.remove(WAITING_CLASS);
		}
	});
}

export async function initPixfortLikes() {
	if (isInitialized) {
		return;
	}

	isInitialized = true;
	bindClickHandler();

	const buttons = getButtons();

	if (!buttons.length) {
		return;
	}

	await refreshAjaxCounts(buttons);
	await hydrateCounts(getButtons());
}
