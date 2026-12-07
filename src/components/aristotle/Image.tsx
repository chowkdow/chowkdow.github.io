// Stand-in for next/image so AristotleAnimated runs outside Next: a plain
// <img>, dropping the Next-only `priority` prop. Also fires onLoad when the
// image was already cached and finished before React attached the handler.
import { useEffect, useRef, type ImgHTMLAttributes } from "react";

type Props = ImgHTMLAttributes<HTMLImageElement> & { priority?: boolean };

export default function Image({ priority, onLoad, ...rest }: Props) {
	const ref = useRef<HTMLImageElement>(null);
	useEffect(() => {
		const img = ref.current;
		if (img?.complete && img.naturalWidth > 0) {
			onLoad?.({ currentTarget: img, target: img } as never);
		}
		// only on mount
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);
	return (
		<img
			ref={ref}
			onLoad={onLoad}
			loading={priority ? "eager" : undefined}
			{...rest}
		/>
	);
}
