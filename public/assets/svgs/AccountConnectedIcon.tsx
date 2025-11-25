import React from "react";

interface ImportIconProps extends React.SVGProps<SVGSVGElement> {
	className?: string;
}

export default function AccountConnectedIcon({ ...props }: ImportIconProps) {
	return (
		<svg
			width="14"
			height="14"
			viewBox="0 0 14 14"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
			xmlnsXlink="http://www.w3.org/1999/xlink"
		>
			<rect width="14" height="14" fill="url(#pattern0_553_87)" />
			<defs>
				<pattern id="pattern0_553_87" patternContentUnits="objectBoundingBox" width="1" height="1">
					<use xlinkHref="#image0_553_87" transform="scale(0.0104167)" />
				</pattern>
				<image
					id="image0_553_87"
					width="96"
					height="96"
					preserveAspectRatio="none"
					xlinkHref="data:image/png;base64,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"
				/>
			</defs>
		</svg>
	);
}
