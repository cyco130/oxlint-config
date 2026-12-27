import { useEffect, useState } from "react";

const width = window.innerWidth;

export function Component(props: { items: string[]; enabled: boolean }) {
	const [count, setCount] = useState(width);
	const height = document.body.clientHeight;
	const now = Date.now();

	if (props.enabled) {
		useEffect(() => {});
	}

	useEffect(() => {
		const title = document.title;
		console.warn(count, title);
	}, []);

	return (
		<div class="box" onClick={() => setCount(count + 1)}>
			{height}
			{now}
			{props.items.map((item) => (
				<a target="_blank" href="https://example.com">
					{item}
				</a>
			))}
		</div>
	);
}
