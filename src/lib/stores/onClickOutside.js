// @ts-nocheck
export function onClickOutside(node, callback) {
	let shouldIgnoreClick = false;

	const handleClick = (event) => {
		if (shouldIgnoreClick) {
			shouldIgnoreClick = false;
			return;
		}

		if (!node.contains(event.target)) {
			callback();
		}
	};

	const ignoreClickOnce = () => {
		shouldIgnoreClick = true;
	};

	document.addEventListener('click', handleClick, true);

	return {
		ignoreClickOnce, // expose function to call
		destroy() {
			document.removeEventListener('click', handleClick, true);
		}
	};
}
