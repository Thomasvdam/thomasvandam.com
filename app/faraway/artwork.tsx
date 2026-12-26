const INK = "#2c1428";
const GOLD = "#e3cb3a";
const PURPLE = "#74368a";
const INDIGO = "#4a3f8c";
const ORANGE = "#e2632a";

const A =
  "M343 24Q430 24 468 58 480 180 505 260L549 404 456 406 428 302Q340 312 330 335L302 408 214 406Q280 250 343 24ZM398 158 369 238 411 224Z";

export function Logo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="20 14 2030 402"
      className={className}
      role="img"
      aria-label="Faraway"
    >
      <linearGradient id="faraway-dusk" x2="0" y2="1">
        <stop offset=".2" stopColor={INK} />
        <stop offset=".55" stopColor="#3b2142" />
        <stop offset="1" stopColor="#533c80" />
      </linearGradient>
      <g fill="url(#faraway-dusk)" fillRule="evenodd">
        <path d="M33 24H247Q242 80 225 113L129 114 126 199 192 179 234 221Q222 255 205 266L122 290 135 404 29 406 40 240Z" />
        <path d={A} />
        <path d="M566 37Q650 22 735 24L809 99Q805 170 785 198L739 246 828 320H1031L1018 402 776 408Q720 345 664 290L666 408H562Q580 220 566 37ZM659 110V204Q675 200 700 160 715 140 720 104Z" />
        <path d="M894 24Q955 24 981 48 990 150 1035 278L968 281 946 211Q900 215 896 236L880 280 807 279Q860 160 894 24ZM935 113 917 157 942 150Z" />
        <path d="M1037 26 1140 38Q1144 140 1163 232L1207 57 1262 46 1305 66Q1308 150 1322 228 1355 130 1374 24L1467 33Q1440 220 1384 408H1282Q1272 320 1251 256 1228 320 1214 408H1106Q1055 220 1037 26Z" />
        <path d={A} transform="translate(1201)" />
        <path d="M1706 62Q1750 30 1800 24L1869 183 1940 24Q2000 20 2038 62 1980 170 1922 262L1895 408H1775L1820 286Q1760 160 1706 62Z" />
      </g>
    </svg>
  );
}

const RINGS = [
  [375, 1075, 58],
  [480, 1255, 74],
  [765, 1160, 62],
  [270, 1350, 88],
  [900, 1310, 84],
  [505, 970, 52],
  [780, 970, 62],
  [480, 1450, 66],
  [720, 1430, 72],
];

/** A twisted gold cord: dark outline, gold core, dark twists. */
function Cord({ d }: { d: string }) {
  return (
    <g fill="none">
      <path d={d} stroke={INK} strokeWidth="74" strokeLinecap="round" />
      <path d={d} stroke={GOLD} strokeWidth="42" />
      <path d={d} stroke={INK} strokeWidth="44" strokeDasharray="9 31" />
    </g>
  );
}

/** The masked traveler, drawn on a 1100 × 1625 grid. */
function Traveler() {
  return (
    <g stroke={INK} strokeWidth="14" strokeLinejoin="round">
      <ellipse
        cx="620"
        cy="1570"
        rx="430"
        ry="50"
        fill={INK}
        opacity=".18"
        stroke="none"
      />
      <path
        d="M330 900 185 1200 230 1290 195 1480Q560 1690 965 1480L920 1290 950 1190 830 900Z"
        fill={INK}
        strokeWidth="24"
      />
      <path
        d="M305 1000 215 1190 240 1265ZM850 990 928 1180 908 1240Z"
        fill={ORANGE}
      />
      <clipPath id="faraway-robe">
        <path d="M345 930 240 1400Q560 1580 915 1365L820 920Q600 1010 345 930Z" />
      </clipPath>
      <g clipPath="url(#faraway-robe)">
        <path d="M200 900H950V1600H200Z" fill={PURPLE} />
        <path d="M200 1290Q560 1420 950 1260V1600H200Z" fill={INDIGO} />
        {RINGS.map(([cx, cy, r]) => (
          <g key={`${cx}-${cy}`}>
            <circle cx={cx} cy={cy} r={r} fill="none" strokeWidth="44" />
            <circle
              cx={cx}
              cy={cy}
              r={r}
              fill="none"
              stroke="#a8923f"
              strokeWidth="24"
            />
            <circle cx={cx} cy={cy} r="15" fill="#7a6a3a" />
          </g>
        ))}
        <path d="M530 940H690L696 1600H510Z" fill={GOLD} />
        <path d="M556 940H664L668 1600H540Z" fill="#c24a24" />
        <path d="M604 960V1560" stroke={GOLD} strokeWidth="26" />
        {[1055, 1165, 1275, 1380, 1480].map((cy) => (
          <circle
            key={cy}
            cx="604"
            cy={cy}
            r="27"
            fill={INK}
            stroke={GOLD}
            strokeWidth="28"
          />
        ))}
      </g>
      <path
        d="M225 1400Q560 1560 930 1370L945 1465Q570 1640 210 1480Z"
        fill="#df5340"
      />
      <path
        d="M280 1424 295 1512M350 1450 372 1540M425 1470 450 1558M505 1482 530 1566M590 1486 612 1566M675 1478 695 1556M755 1460 774 1538M830 1430 848 1514M890 1400 905 1488"
        fill="none"
      />
      <path
        d="M280 660 840 640Q850 720 800 800L830 880Q600 1010 335 880L340 790Z"
        fill={INK}
      />
      <path
        d="M310 730Q430 780 490 900L360 830ZM815 710Q720 770 695 900L790 810Z"
        fill={PURPLE}
      />
      <path
        d="M300 660Q300 725 400 760 480 790 505 900M812 650Q805 720 740 760 690 800 690 900"
        fill="none"
        stroke={GOLD}
        strokeWidth="24"
      />
      <Cord d="M355 865Q590 1010 800 862" />
      <path d="M465 650Q570 830 675 650Z" fill={GOLD} />
      <path d="M505 650Q572 770 640 650Z" fill="#7cc6c4" />
      <path d="M88 590V670M238 640V710M905 610V670M1015 560V620" />
      <g fill={GOLD} strokeWidth="18">
        <ellipse cx="90" cy="722" rx="32" ry="62" />
        <ellipse cx="240" cy="762" rx="36" ry="62" />
        <ellipse cx="908" cy="717" rx="35" ry="58" />
        <ellipse cx="1026" cy="664" rx="30" ry="48" />
      </g>
      <path
        d="M36 500Q50 400 330 290H780Q1040 380 1048 490 1040 570 900 610 560 690 200 640 40 590 36 500Z"
        fill={ORANGE}
        strokeWidth="28"
      />
      <path
        d="M96 420Q300 296 540 300 800 290 975 375 820 500 540 515 260 522 96 420Z"
        fill={PURPLE}
      />
      <path
        d="M280 350 215 400M350 372 300 440M420 390 395 450M690 380 730 430M770 350 840 400M850 330 920 370M150 495Q200 515 270 522M320 625Q420 640 510 632M700 520 760 512M740 600Q800 594 860 580M90 450 80 545M130 465 128 575M165 475 170 590M940 425 955 550M975 405 995 535M1002 400 1022 510"
        fill="none"
        strokeWidth="9"
        strokeLinecap="round"
      />
      <path
        d="M355 290Q340 100 430 60 560 0 690 70 760 130 750 250 560 360 355 290Z"
        fill={INDIGO}
        strokeWidth="28"
      />
      <path
        d="M400 265V160M430 270V205M465 275V225M640 268V225M680 255V190M712 240V160M480 150H530M570 128H620M650 145 700 132"
        fill="none"
        strokeWidth="9"
        strokeLinecap="round"
      />
      <Cord d="M350 300Q560 392 768 268" />
    </g>
  );
}

const PAPER = "#f7f5f1";

/** The traveler before the cave cities and mushroom forests of Alula. */
export function Landscape({ className }: { className?: string }) {
  return (
    <svg viewBox="90 40 1160 730" className={className} aria-hidden="true">
      <linearGradient
        id="faraway-sunset"
        gradientUnits="userSpaceOnUse"
        x1="0"
        y1="230"
        x2="0"
        y2="690"
      >
        <stop stopColor="#5f4a86" />
        <stop offset=".45" stopColor="#a3506b" />
        <stop offset="1" stopColor="#e8662c" />
      </linearGradient>
      <g fill="#b9b2d8" stroke="#6f64a6" strokeWidth="3">
        <circle cx="933" cy="117" r="66" />
        <path
          d="M896 82q18-18 30 0t-8 30-26 0ZM946 96q26-8 34 14t-14 26-26-14ZM902 138q20-8 28 10t-14 16ZM950 152q14-6 18 4t-14 8Z"
          fill="#958bc4"
          stroke="none"
        />
      </g>
      <g
        fill={PAPER}
        stroke="url(#faraway-sunset)"
        strokeWidth="4"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        <path d="M130 345 260 312 330 300 400 280 460 318 540 350 780 340 850 286 930 330 1010 304 1080 336 1130 318 1210 352" />
        <path
          d="M400 280 390 312 410 330M850 286 846 316 872 334M1010 304 1006 326M1130 318 1124 336"
          fill="none"
        />
        {/* Cave city */}
        <path d="M218 285 212 500H278L270 285Z" />
        <path d="M202 276Q204 230 245 228 285 230 287 276 245 294 202 276Z" />
        <path
          d="M206 256Q245 270 284 256M214 242Q245 252 276 242"
          fill="none"
        />
        <path d="M280 370 276 500H342L334 370Z" />
        <path d="M264 364Q266 328 306 326 340 328 342 364 304 380 264 364Z" />
        <path d="M268 348Q304 360 339 348" fill="none" />
        <path d="M340 470Q325 430 350 415 345 385 378 386 412 384 410 415 446 425 442 462 452 510 410 522L345 510Z" />
        <path d="M180 500Q120 505 122 465 122 430 160 424L190 440Z" />
        <path d="M184 425 178 535H246L240 425Z" />
        <path d="M172 424Q174 384 210 382 248 384 250 424 210 440 172 424Z" />
        <path d="M176 406Q210 418 246 406" fill="none" />
        <path
          d="M240 304h9v20h-9ZM298 398h9v18h-9ZM206 456h10v18h-10Z"
          fill="url(#faraway-sunset)"
        />
        <path d="M262 545Q258 480 320 458 382 470 388 520L370 560Z" />
        <path
          d="M290 500Q320 480 350 505M280 525Q325 505 372 530"
          fill="none"
        />
        {/* Stacked rocks around the spring */}
        <path d="M150 530H240L262 600 130 612Z" />
        <path d="M118 610Q140 585 190 592L210 640 120 648Z" />
        <path d="M205 580Q240 555 290 578 304 600 270 612L205 610Z" />
        <path d="M200 612Q250 596 300 615 308 640 270 650L196 642Z" />
        <path d="M190 650Q240 634 290 652 300 680 260 690L196 684Z" />
        <path d="M182 690Q230 676 282 692L270 718 200 722Z" />
        <path d="M385 560Q430 530 500 552L520 590 400 600Z" />
        <path d="M378 610Q440 584 500 612 512 650 470 664L384 652Z" />
        <path
          d="M160 550H232M154 570H240M220 594H280M214 630H290M206 668H286M210 704H264M410 570H490M400 625Q440 615 480 630M400 642H470M310 600Q330 640 320 690M330 596Q352 640 350 694M350 596Q376 640 384 690M290 720H400M330 735H450M410 700 480 706M120 668 108 640M132 668 130 636M144 668 152 640"
          fill="none"
        />
        {/* Mushroom forest */}
        <path d="M872 420Q900 362 985 364 1090 372 1104 452L1020 470 890 460Z" />
        <path
          d="M900 408Q960 384 1040 396M940 440Q1000 424 1080 440"
          fill="none"
        />
        <path d="M758 478 850 470 960 500 1010 540 860 560Z" />
        <path d="M950 430 958 480H996L990 430Z" />
        <path d="M904 420Q920 396 972 402 1030 404 1034 420 970 446 904 420Z" />
        <path d="M925 480Q942 560 926 640H980Q960 560 968 480Z" />
        <path d="M874 482Q900 456 945 460 1000 464 1000 484 940 506 874 482Z" />
        <path
          d="M900 482 930 494M930 478 942 496M965 478 958 496M984 482 972 494"
          fill="none"
        />
        <path d="M1008 530 1012 600H1040L1036 530Z" />
        <path d="M972 526Q984 498 1030 500 1072 506 1072 526 1020 548 972 526Z" />
        <path d="M1008 610 1004 650H1048L1040 610Z" />
        <path d="M978 604Q994 580 1040 582 1092 588 1094 606 1034 626 978 604Z" />
        <path d="M1082 530 1100 500 1112 536ZM1120 510 1142 474 1160 516ZM1150 530 1170 490 1184 532ZM1140 590 1158 556 1172 596Z" />
        <path
          d="M1098 534 1090 600M1140 512 1128 620M1168 532 1140 630M1158 594 1140 650"
          fill="none"
        />
        <path d="M800 690Q776 640 806 600 830 560 880 580 930 584 940 620 990 630 1000 670 1010 700 970 712L820 712Z" />
        <path d="M820 620q16-20 28 4-16 14-28-4ZM860 600q16-20 28 4-16 14-28-4ZM850 645q16-20 28 4-16 14-28-4ZM900 625q16-20 28 4-16 14-28-4ZM815 670q16-20 28 4-16 14-28-4ZM890 675q16-20 28 4-16 14-28-4ZM940 660q16-20 28 4-16 14-28-4Z" />
        <path
          d="M1020 660Q1110 640 1210 660M1060 680H1150M850 440 838 404M862 440 862 396M874 440 886 408M1130 450 1118 424M1142 450 1144 420M1154 452 1168 430M500 520 486 470M512 518 512 458M524 520 540 474"
          fill="none"
        />
      </g>
      <g transform="translate(420 110) scale(.4)">
        <Traveler />
      </g>
    </svg>
  );
}

/** The traveler as printed on the card backs, simplified for small sizes. */
export function CardBack({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 34 44" className={className} aria-hidden="true">
      <circle cx="27" cy="9" r="2.500" fill="#b9b2d8" />
      <path
        d="M3 28 7 21 11 25 13 28ZM22 28 25 23 29 22 32 28Z"
        fill="#d3a5a0"
      />
      <path
        d="M13.500 18H20.500L23 30Q17 32.500 11 30Z"
        fill={PURPLE}
        stroke={INK}
      />
      <path d="M17 21V31" stroke={GOLD} strokeWidth="1.500" />
      <path d="M7 16Q17 11 27 16 17 21.500 7 16Z" fill={ORANGE} stroke={INK} />
      <path
        d="M12.500 14Q12 7 17 7T21.500 14Q17 16 12.500 14Z"
        fill={INDIGO}
        stroke={INK}
      />
      <path
        d="M27 37.500H8M11.500 35 8 37.500 11.500 40"
        fill="none"
        stroke={ORANGE}
        strokeWidth="1.500"
      />
    </svg>
  );
}

export function SanctuaryGate({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 22" className={className} aria-hidden="true">
      <path
        d="M1 21 3 16 5 15 6 9 9 7 8 4 11 1H14L16 4 15 7 18 9 19 15 22 17 23 21H15V12H9V21Z"
        fill="#77806f"
        stroke={INK}
        strokeWidth="1.500"
        strokeLinejoin="round"
      />
    </svg>
  );
}
