export type ContourVariant = 'hero' | 'band-alt' | 'band-light' | 'page';

interface FlowingContourBackdropProps {
  variant?: ContourVariant;
}

export function FlowingContourBackdrop({ variant = 'page' }: FlowingContourBackdropProps) {
  if (variant === 'hero') {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute inset-0 overflow-hidden z-0"
      >
        <svg
          className="w-full h-full"
          viewBox="0 0 1440 640"
          preserveAspectRatio="none"
          fill="none"
        >
          <path
            d="M-80 150 C 210 60, 460 270, 770 180 C 1070 92, 1250 220, 1520 120"
            stroke="#6D3FB5"
            strokeOpacity="0.11"
            strokeWidth="1.5"
            vectorEffect="non-scaling-stroke"
          />
          <path
            d="M-80 190 C 230 110, 480 315, 790 225 C 1090 138, 1265 265, 1520 170"
            stroke="#6D3FB5"
            strokeOpacity="0.07"
            strokeWidth="1.25"
            vectorEffect="non-scaling-stroke"
          />
          <path
            d="M-80 420 C 260 510, 560 310, 880 400 C 1170 482, 1320 340, 1520 390"
            stroke="#C99A2E"
            strokeOpacity="0.24"
            strokeWidth="1.5"
            vectorEffect="non-scaling-stroke"
          />
          <path
            d="M-80 465 C 290 545, 590 355, 910 442 C 1185 516, 1340 385, 1520 432"
            stroke="#6D3FB5"
            strokeOpacity="0.09"
            strokeWidth="1.25"
            vectorEffect="non-scaling-stroke"
          />
          <path
            d="M-80 560 C 310 475, 680 610, 1020 515 C 1250 450, 1390 520, 1520 490"
            stroke="#C99A2E"
            strokeOpacity="0.16"
            strokeWidth="1.25"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      </div>
    );
  }

  if (variant === 'band-alt') {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute inset-0 overflow-hidden z-0"
      >
        <svg
          className="w-full h-full"
          viewBox="0 0 1440 480"
          preserveAspectRatio="none"
          fill="none"
        >
          <path
            d="M-60 95 C 260 190, 560 30, 880 125 C 1160 208, 1310 85, 1500 140"
            stroke="#6D3FB5"
            strokeOpacity="0.10"
            strokeWidth="1.5"
            vectorEffect="non-scaling-stroke"
          />
          <path
            d="M-60 135 C 280 228, 580 72, 905 165 C 1175 242, 1320 125, 1500 180"
            stroke="#C99A2E"
            strokeOpacity="0.22"
            strokeWidth="1.25"
            vectorEffect="non-scaling-stroke"
          />
          <path
            d="M-60 355 C 290 270, 620 430, 960 335 C 1210 265, 1360 365, 1500 320"
            stroke="#6D3FB5"
            strokeOpacity="0.08"
            strokeWidth="1.25"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      </div>
    );
  }

  if (variant === 'band-light') {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute inset-0 overflow-hidden z-0"
      >
        <svg
          className="w-full h-full"
          viewBox="0 0 1440 480"
          preserveAspectRatio="none"
          fill="none"
        >
          <path
            d="M-60 320 C 240 220, 540 390, 870 290 C 1150 205, 1320 315, 1500 250"
            stroke="#6D3FB5"
            strokeOpacity="0.08"
            strokeWidth="1.35"
            vectorEffect="non-scaling-stroke"
          />
          <path
            d="M-60 365 C 265 268, 565 432, 895 335 C 1165 255, 1335 355, 1500 295"
            stroke="#C99A2E"
            strokeOpacity="0.20"
            strokeWidth="1.25"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none absolute inset-0 overflow-hidden z-0"
    >
      <svg
        className="w-full h-full"
        viewBox="0 0 1440 1200"
        preserveAspectRatio="none"
        fill="none"
      >
        <path
          d="M-80 120 C 240 30, 520 230, 840 135 C 1120 52, 1290 175, 1520 95"
          stroke="#6D3FB5"
          strokeOpacity="0.11"
          strokeWidth="1.5"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d="M-80 165 C 265 78, 545 275, 865 180 C 1140 98, 1305 215, 1520 140"
          stroke="#C99A2E"
          strokeOpacity="0.24"
          strokeWidth="1.35"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d="M-80 440 C 280 540, 610 340, 950 435 C 1220 510, 1360 390, 1520 445"
          stroke="#6D3FB5"
          strokeOpacity="0.09"
          strokeWidth="1.35"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d="M-80 488 C 305 585, 630 390, 975 480 C 1235 548, 1375 435, 1520 488"
          stroke="#6D3FB5"
          strokeOpacity="0.06"
          strokeWidth="1.15"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d="M-80 780 C 260 680, 590 885, 920 780 C 1185 695, 1345 815, 1520 745"
          stroke="#C99A2E"
          strokeOpacity="0.22"
          strokeWidth="1.35"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d="M-80 830 C 285 732, 615 930, 945 828 C 1205 748, 1360 860, 1520 795"
          stroke="#6D3FB5"
          strokeOpacity="0.08"
          strokeWidth="1.25"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d="M-80 1070 C 290 1150, 650 985, 990 1075 C 1245 1142, 1385 1040, 1520 1090"
          stroke="#6D3FB5"
          strokeOpacity="0.09"
          strokeWidth="1.25"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </div>
  );
}
