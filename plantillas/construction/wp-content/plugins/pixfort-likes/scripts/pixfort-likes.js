const SELECTOR = '.pixfort-likes';
const MODULE_ID = window.pixfortLikesRuntimeModuleId || 'pixfort-likes-runtime';
const EVENTS = ['scroll', 'mousemove', 'touchstart', 'keydown'];

let loading = null;
let ready = false;
let bound = false;
let replaying = false;

const hasButtons = () => document.querySelector(SELECTOR);

function unbind() {
	EVENTS.forEach((eventName) => {
		window.removeEventListener(eventName, triggerLoad);
	});

	document.removeEventListener('click', handleEarlyClick, true);
	bound = false;
}

function bind() {
	if (bound || !hasButtons()) {
		return;
	}

	EVENTS.forEach((eventName) => {
		window.addEventListener(
			eventName,
			triggerLoad,
			eventName === 'keydown' ? { once: true } : { once: true, passive: true }
		);
	});

	document.addEventListener('click', handleEarlyClick, true);
	bound = true;
}

function load() {
	if (!hasButtons() || ready) {
		return loading;
	}

	if (loading) {
		return loading;
	}

	unbind();

	loading = import(MODULE_ID)
		.then((module) => module.initPixfortLikes())
		.then(() => {
			ready = true;
		})
		.catch((error) => {
			loading = null;
			bind();
			throw error;
		});

	return loading;
}

function triggerLoad() {
	load().catch(() => {});
}

async function handleEarlyClick(event) {
	if (ready || replaying) {
		return;
	}

	const button = event.target.closest(SELECTOR);

	if (!button) {
		return;
	}

	event.preventDefault();
	event.stopImmediatePropagation();

	try {
		await load();
		replaying = true;
		button.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
	} catch (error) {
		return;
	} finally {
		replaying = false;
	}
}

if (document.readyState === 'complete') {
	bind();
} else {
	window.addEventListener('load', bind, { once: true });
}
