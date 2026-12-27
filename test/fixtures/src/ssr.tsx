import { Component, forwardRef, useEffect } from "react";

export const storage = localStorage;
export const hasWindow = typeof window !== "undefined";
export let element: HTMLElement | undefined;

export class Widget {
	width: number;

	constructor() {
		this.width = window.innerWidth;
	}

	measure() {
		return window.innerHeight;
	}
}

export class Legacy extends Component {
	render() {
		const title = document.title;
		return <h1>{title}</h1>;
	}
}

export default function () {
	return <p>{navigator.userAgent}</p>;
}

export const Arrow = () => {
	const href = location.href;
	return href ? <a href={href}>link</a> : null;
};

export const Forwarded = forwardRef<HTMLDivElement>((props, ref) => {
	const scroll = window.scrollY;
	return <div ref={ref}>{scroll}</div>;
});

export function Safe() {
	useEffect(() => {
		document.title = "safe";
	}, []);
	return null;
}

export function helper() {
	return document.title;
}
