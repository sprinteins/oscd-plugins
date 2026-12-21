type MS = number

export function debounce<This, Args extends unknown[]>(
	callbackFn: (this: This, ...args: Args) => void,
	wait: MS
) {
	let timeout: ReturnType<typeof setTimeout>
	return function (this: This, ...args: Args) {
		clearTimeout(timeout)
		timeout = setTimeout(() => callbackFn.apply(this, args), wait)
	}
}
