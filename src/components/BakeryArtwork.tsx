import { MenuCategoryId } from '../data/menu';

export function CategoryArtwork({ categoryId }: { categoryId: MenuCategoryId }) {
  if (categoryId === 'cafe') {
    return (
      <svg
        viewBox="0 0 280 150"
        className="w-full h-full"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="Illustration of roasted coffee cup and steam"
      >
        <rect width="280" height="150" className="fill-[#F3EFE9] dark:fill-[#261D19]" />
        <circle cx="215" cy="36" r="42" className="fill-[#E9DFD3] dark:fill-[#332621]" />
        <ellipse cx="140" cy="122" rx="64" ry="11" className="fill-[#D9CFC2] dark:fill-[#17110E]" />
        <ellipse cx="140" cy="117" rx="54" ry="8" fill="#FAF9F6" stroke="#CBBBA9" strokeWidth="1.5" />
        <path
          d="M96 64H184V92C184 106.359 172.359 118 158 118H122C107.641 118 96 106.359 96 92V64Z"
          fill="#3E2723"
        />
        <path
          d="M184 71H194C200.627 71 206 76.3726 206 83C206 89.6274 200.627 95 194 95H184"
          stroke="#3E2723"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <ellipse cx="140" cy="64" rx="44" ry="9" fill="#D97706" />
        <ellipse cx="140" cy="64" rx="34" ry="6" fill="#92400E" />
        <path
          d="M126 64C131 60 135 68 140 64C145 60 149 68 154 64"
          stroke="#FEF3C7"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M122 46C122 39 128 36 126 28"
          stroke="#D97706"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          d="M142 44C142 36 148 33 146 24"
          stroke="#D97706"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          d="M160 47C160 41 165 38 163 31"
          stroke="#D97706"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (categoryId === 'bakery') {
    return (
      <svg
        viewBox="0 0 280 150"
        className="w-full h-full"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="Illustration of a layered eggless celebration cake"
      >
        <rect width="280" height="150" className="fill-[#F4EFE7] dark:fill-[#261D19]" />
        <circle cx="62" cy="40" r="34" className="fill-[#EAE0D2] dark:fill-[#332621]" />
        <rect x="82" y="120" width="116" height="8" rx="4" className="fill-[#CBBBA9] dark:fill-[#6E5C52]" />
        <rect x="128" y="128" width="24" height="10" rx="2" className="fill-[#B5A18D] dark:fill-[#54463F]" />
        <rect x="92" y="84" width="96" height="36" rx="8" fill="#5D3A2E" />
        <rect x="104" y="54" width="72" height="32" rx="7" fill="#7A4B3A" />
        <path
          d="M92 89C100 96 108 86 116 93C124 100 132 87 140 94C148 101 156 87 164 94C172 100 180 88 188 91V84H92V89Z"
          fill="#FAF9F6"
        />
        <path
          d="M104 59C111 65 118 56 125 63C132 69 138 57 145 63C152 69 160 57 167 63C171 66 174 62 176 60V54H104V59Z"
          fill="#FDE68A"
        />
        <circle cx="140" cy="45" r="7" fill="#D97706" />
        <circle cx="122" cy="49" r="5" fill="#B45309" />
        <circle cx="158" cy="49" r="5" fill="#B45309" />
        <rect x="138" y="25" width="4" height="14" rx="2" fill="#FAF9F6" stroke="#D97706" strokeWidth="1" />
        <path d="M140 16C143 19 144 23 140 25C136 23 137 19 140 16Z" fill="#F59E0B" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 280 150"
      className="w-full h-full"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Illustration of toasted burger and savory pizza slice"
    >
      <rect width="280" height="150" className="fill-[#F3EFE8] dark:fill-[#261D19]" />
      <circle cx="222" cy="112" r="36" className="fill-[#E8DDD0] dark:fill-[#332621]" />
      <ellipse cx="116" cy="118" rx="48" ry="8" className="fill-[#D7CCC0] dark:fill-[#17110E]" />
      <path d="M74 96C74 75 93 62 116 62C139 62 158 75 158 96H74Z" fill="#D97706" />
      <ellipse cx="102" cy="75" rx="2.5" ry="1.5" fill="#FEF3C7" />
      <ellipse cx="118" cy="71" rx="2.5" ry="1.5" fill="#FEF3C7" />
      <ellipse cx="132" cy="77" rx="2.5" ry="1.5" fill="#FEF3C7" />
      <path
        d="M72 98C80 94 88 102 96 98C104 94 112 102 120 98C128 94 136 102 144 98C150 95 156 100 160 98"
        stroke="#4D7C0F"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <rect x="74" y="101" width="84" height="9" rx="4.5" fill="#4A2C23" />
      <path d="M76 110H156V115C156 118.866 152.866 122 149 122H83C79.134 122 76 118.866 76 115V110Z" fill="#B45309" />
      <path d="M174 118L216 54L228 118H174Z" fill="#F59E0B" stroke="#92400E" strokeWidth="2" strokeLinejoin="round" />
      <path d="M214 54L228 118L236 115L220 48L214 54Z" fill="#B45309" />
      <circle cx="202" cy="95" r="5" fill="#991B1B" />
      <circle cx="212" cy="107" r="4.5" fill="#991B1B" />
      <circle cx="211" cy="82" r="4" fill="#991B1B" />
    </svg>
  );
}

export function HeroShowcaseArtwork() {
  return (
    <svg
      viewBox="0 0 460 360"
      className="w-full h-full"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Artisanal bakery centerpiece featuring eggless layered cake, coffee cup, and golden croissant"
    >
      <defs>
        <linearGradient id="stageBg" x1="0" y1="0" x2="460" y2="360" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#2B1D18" />
          <stop offset="100%" stopColor="#160F0C" />
        </linearGradient>
        <radialGradient id="warmGlow" cx="50%" cy="42%" r="52%">
          <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="460" height="360" rx="20" fill="url(#stageBg)" />
      <rect width="460" height="360" rx="20" fill="url(#warmGlow)" />

      {/* Subtle architectural arch */}
      <path
        d="M90 310V170C90 92.6801 152.68 30 230 30C307.32 30 370 92.6801 370 170V310"
        stroke="#F59E0B"
        strokeOpacity="0.22"
        strokeWidth="1.5"
      />

      {/* Countertop surface */}
      <ellipse cx="230" cy="292" rx="170" ry="20" fill="#0E0907" fillOpacity="0.65" />
      <rect x="64" y="280" width="332" height="10" rx="5" fill="#3E2A23" />

      {/* Cake pedestal */}
      <rect x="138" y="248" width="144" height="10" rx="5" fill="#E7DFD5" />
      <path d="M196 258H224L230 280H190L196 258Z" fill="#C9BEB1" />

      {/* Two-tier eggless celebration cake */}
      <rect x="148" y="190" width="124" height="58" rx="10" fill="#4A2D24" />
      <rect x="166" y="138" width="88" height="54" rx="9" fill="#633D31" />
      {/* Cream glaze */}
      <path
        d="M148 197C158 208 168 194 178 205C188 216 198 195 208 206C218 217 228 195 238 206C248 216 260 195 272 203V190H148V197Z"
        fill="#FAF9F6"
      />
      <path
        d="M166 146C174 155 182 143 190 152C198 161 206 144 214 152C222 160 230 144 238 152C244 157 250 148 254 146V138H166V146Z"
        fill="#FDE68A"
      />
      {/* Gold garnish & candle */}
      <circle cx="210" cy="127" r="8" fill="#D97706" />
      <circle cx="190" cy="132" r="6" fill="#F59E0B" />
      <circle cx="230" cy="132" r="6" fill="#F59E0B" />
      <rect x="207" y="102" width="6" height="18" rx="3" fill="#FAF9F6" />
      <path d="M210 88C214 93 215 99 210 102C205 99 206 93 210 88Z" fill="#F59E0B" />

      {/* Artisan coffee cup on right */}
      <ellipse cx="332" cy="274" rx="38" ry="6" fill="#E7DFD5" />
      <path
        d="M304 232H360V256C360 265.941 351.941 274 342 274H322C312.059 274 304 265.941 304 256V232Z"
        fill="#FAF9F6"
      />
      <path
        d="M360 237H368C372.418 237 376 240.582 376 245C376 249.418 372.418 253 368 253H360"
        stroke="#FAF9F6"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      <ellipse cx="332" cy="232" rx="28" ry="5.5" fill="#92400E" />
      <path
        d="M322 216C322 208 327 205 325 197"
        stroke="#FCD34D"
        strokeOpacity="0.65"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path
        d="M337 215C337 206 343 203 341 194"
        stroke="#FCD34D"
        strokeOpacity="0.65"
        strokeWidth="2.5"
        strokeLinecap="round"
      />

      {/* Croissant / Pastry on left */}
      <ellipse cx="102" cy="274" rx="36" ry="6" fill="#E7DFD5" />
      <path
        d="M72 268C75 251 89 242 102 242C115 242 129 251 132 268C123 272 112 273 102 273C92 273 81 272 72 268Z"
        fill="#D97706"
      />
      <path d="M88 245L94 271" stroke="#92400E" strokeWidth="2" strokeLinecap="round" />
      <path d="M102 243V272" stroke="#92400E" strokeWidth="2" strokeLinecap="round" />
      <path d="M116 245L110 271" stroke="#92400E" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
