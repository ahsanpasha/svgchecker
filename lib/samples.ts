export interface SampleColoringPage {
  id: string;
  title: string;
  emoji: string;
  svg: string;
}

export const SAMPLE_PAGES: SampleColoringPage[] = [
  {
    id: "caped-kitten",
    title: "Caped Kitten on a Cloud",
    emoji: "🐱",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -165 800 1131" width="700" height="990">
  <rect x="0" y="-165" width="800" height="1131" fill="#ffffff"/>
  <!-- Fluffy Cloud -->
  <path d="M165 555 C115 555 82 515 95 470 C105 432 145 412 182 422 C192 375 238 345 290 355 C325 318 395 315 435 352 C480 330 545 348 565 395 C612 385 662 412 672 456 C715 468 730 518 702 554 C684 577 650 584 622 574 C605 612 560 632 516 620 C486 655 426 662 386 635 C345 665 282 658 254 620 C210 632 162 605 165 555 Z" fill="#ffffff" stroke="#111111" stroke-width="6" stroke-linejoin="round"/>
  <!-- Cloud inner puff lines -->
  <path d="M150 515 C175 505 202 520 210 542" fill="none" stroke="#111111" stroke-width="4.5" stroke-linecap="round"/>
  <path d="M590 520 C618 510 644 525 650 548" fill="none" stroke="#111111" stroke-width="4.5" stroke-linecap="round"/>
  <path d="M352 608 C372 595 396 598 408 612" fill="none" stroke="#111111" stroke-width="4.5" stroke-linecap="round"/>

  <!-- Flowing Superhero Cape -->
  <path d="M335 335 C270 355 215 405 190 465 C225 478 270 465 305 442 C282 470 265 492 248 508 C295 512 342 485 372 448 Z" fill="#ffffff" stroke="#111111" stroke-width="5.5" stroke-linejoin="round"/>
  <path d="M235 448 C275 430 315 402 345 368" fill="none" stroke="#111111" stroke-width="4" stroke-linecap="round"/>

  <!-- Kitten Tail -->
  <path d="M475 480 C535 482 575 452 578 415 C580 392 558 386 548 404 C538 424 515 445 472 448 Z" fill="#ffffff" stroke="#111111" stroke-width="5.5" stroke-linejoin="round"/>

  <!-- Kitten Body -->
  <path d="M348 352 C332 395 332 458 348 495 C375 512 442 512 470 495 C486 458 486 395 470 352 Z" fill="#ffffff" stroke="#111111" stroke-width="5.5" stroke-linejoin="round"/>

  <!-- Chest Paw Emblem Badge -->
  <circle cx="409" cy="410" r="34" fill="#ffffff" stroke="#111111" stroke-width="4.5"/>
  <ellipse cx="409" cy="418" rx="13" ry="10" fill="#ffffff" stroke="#111111" stroke-width="3.5"/>
  <circle cx="394" cy="401" r="5" fill="#ffffff" stroke="#111111" stroke-width="3"/>
  <circle cx="404" cy="395" r="5" fill="#ffffff" stroke="#111111" stroke-width="3"/>
  <circle cx="415" cy="395" r="5" fill="#ffffff" stroke="#111111" stroke-width="3"/>
  <circle cx="425" cy="401" r="5" fill="#ffffff" stroke="#111111" stroke-width="3"/>

  <!-- Cape Collar / Clasp -->
  <path d="M344 345 Q409 375 474 345 Q445 365 409 365 Q373 365 344 345 Z" fill="#ffffff" stroke="#111111" stroke-width="4.5" stroke-linejoin="round"/>

  <!-- Left Arm Resting -->
  <path d="M348 372 C318 395 318 438 345 456 C362 464 378 448 366 426" fill="#ffffff" stroke="#111111" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>

  <!-- Right Arm Waving -->
  <path d="M468 375 C508 372 548 348 566 318 C584 308 602 325 588 346 C565 380 518 408 470 412 Z" fill="#ffffff" stroke="#111111" stroke-width="5.5" stroke-linejoin="round"/>
  <!-- Waving Paw Pads -->
  <ellipse cx="576" cy="328" rx="8" ry="7" fill="#ffffff" stroke="#111111" stroke-width="3"/>
  <circle cx="566" cy="316" r="3.5" fill="#ffffff" stroke="#111111" stroke-width="2.5"/>
  <circle cx="577" cy="312" r="3.5" fill="#ffffff" stroke="#111111" stroke-width="2.5"/>
  <circle cx="587" cy="317" r="3.5" fill="#ffffff" stroke="#111111" stroke-width="2.5"/>

  <!-- Left & Right Feet -->
  <ellipse cx="368" cy="502" rx="34" ry="20" fill="#ffffff" stroke="#111111" stroke-width="5"/>
  <path d="M352 496 L354 514 M368 494 L368 515 M384 496 L382 514" stroke="#111111" stroke-width="3.5" stroke-linecap="round"/>
  <ellipse cx="450" cy="502" rx="34" ry="20" fill="#ffffff" stroke="#111111" stroke-width="5"/>
  <path d="M434 496 L436 514 M450 494 L450 515 M466 496 L464 514" stroke="#111111" stroke-width="3.5" stroke-linecap="round"/>

  <!-- Kitten Head & Ears -->
  <path d="M300 225 L292 142 C292 128 308 122 320 132 L366 172 C394 164 424 164 452 172 L498 132 C510 122 526 128 526 142 L518 225 C532 252 532 288 514 314 C488 348 450 362 409 362 C368 362 330 348 304 314 C286 288 286 252 300 225 Z" fill="#ffffff" stroke="#111111" stroke-width="6" stroke-linejoin="round"/>
  <!-- Inner Ears -->
  <path d="M312 204 L309 156 L348 186 Z" fill="#ffffff" stroke="#111111" stroke-width="4.5" stroke-linejoin="round"/>
  <path d="M506 204 L509 156 L470 186 Z" fill="#ffffff" stroke="#111111" stroke-width="4.5" stroke-linejoin="round"/>

  <!-- Superhero Eye Mask -->
  <path d="M294 252 C304 218 352 212 385 232 C400 242 418 242 433 232 C466 212 514 218 524 252 C526 276 508 296 476 296 C446 296 426 278 409 278 C392 278 372 296 342 296 C310 296 292 276 294 252 Z" fill="#ffffff" stroke="#111111" stroke-width="5" stroke-linejoin="round"/>

  <!-- Eyes -->
  <ellipse cx="352" cy="260" rx="25" ry="26" fill="#ffffff" stroke="#111111" stroke-width="4.5"/>
  <circle cx="356" cy="260" r="14" fill="#111111"/>
  <circle cx="362" cy="253" r="5" fill="#ffffff"/>
  <circle cx="349" cy="266" r="2.5" fill="#ffffff"/>

  <ellipse cx="466" cy="260" rx="25" ry="26" fill="#ffffff" stroke="#111111" stroke-width="4.5"/>
  <circle cx="462" cy="260" r="14" fill="#111111"/>
  <circle cx="468" cy="253" r="5" fill="#ffffff"/>
  <circle cx="455" cy="266" r="2.5" fill="#ffffff"/>

  <!-- Nose & Smile -->
  <path d="M398 296 Q409 289 420 296 Q415 308 409 310 Q403 308 398 296 Z" fill="#ffffff" stroke="#111111" stroke-width="4" stroke-linejoin="round"/>
  <path d="M409 310 L409 319" stroke="#111111" stroke-width="4" stroke-linecap="round"/>
  <path d="M385 318 Q397 330 409 319 Q421 330 433 318" fill="none" stroke="#111111" stroke-width="4.5" stroke-linecap="round"/>
  <path d="M394 324 Q409 344 424 324 Z" fill="#ffffff" stroke="#111111" stroke-width="4" stroke-linejoin="round"/>

  <!-- Cute Whiskers & Cheek Stars -->
  <path d="M270 282 L310 290 M265 302 L308 302 M548 282 L508 290 M553 302 L510 302" stroke="#111111" stroke-width="4" stroke-linecap="round"/>

  <!-- Floating Stars in Sky -->
  <path d="M140 165 L150 188 L175 190 L156 206 L162 230 L140 217 L118 230 L124 206 L105 190 L130 188 Z" fill="#ffffff" stroke="#111111" stroke-width="4.5" stroke-linejoin="round"/>
  <path d="M660 155 L670 178 L695 180 L676 196 L682 220 L660 207 L638 220 L644 196 L625 180 L650 178 Z" fill="#ffffff" stroke="#111111" stroke-width="4.5" stroke-linejoin="round"/>
  <circle cx="205" cy="260" r="14" fill="#ffffff" stroke="#111111" stroke-width="4"/>
  <circle cx="620" cy="270" r="16" fill="#ffffff" stroke="#111111" stroke-width="4"/>
</svg>`,
  },
  {
    id: "space-rocket",
    title: "Space Rocket Adventure",
    emoji: "🚀",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -165 800 1131" width="700" height="990">
  <rect x="0" y="-165" width="800" height="1131" fill="#ffffff"/>
  <!-- Ringed Planet -->
  <circle cx="170" cy="200" r="64" fill="#ffffff" stroke="#111111" stroke-width="5.5"/>
  <path d="M84 222 C110 245 230 198 256 176 C272 162 252 154 226 162" fill="none" stroke="#111111" stroke-width="5.5" stroke-linecap="round"/>
  <path d="M112 200 C138 214 212 188 234 172" fill="none" stroke="#111111" stroke-width="4.5" stroke-linecap="round"/>
  <!-- Crescent Moon -->
  <path d="M625 130 C578 135 552 182 572 226 C590 264 638 276 676 254 C638 258 608 230 606 192 C605 164 614 144 625 130 Z" fill="#ffffff" stroke="#111111" stroke-width="5.5" stroke-linejoin="round"/>
  <!-- Rocket Flame -->
  <path d="M352 545 C330 600 355 660 400 700 C445 660 470 600 448 545 Z" fill="#ffffff" stroke="#111111" stroke-width="5.5" stroke-linejoin="round"/>
  <path d="M376 545 C368 585 380 625 400 648 C420 625 432 585 424 545 Z" fill="#ffffff" stroke="#111111" stroke-width="4.5" stroke-linejoin="round"/>
  <!-- Rocket Left & Right Fins -->
  <path d="M322 415 C265 445 238 505 246 555 L324 518 Z" fill="#ffffff" stroke="#111111" stroke-width="5.5" stroke-linejoin="round"/>
  <path d="M478 415 C535 445 562 505 554 555 L476 518 Z" fill="#ffffff" stroke="#111111" stroke-width="5.5" stroke-linejoin="round"/>
  <!-- Rocket Body -->
  <path d="M400 120 C335 190 315 320 324 528 L476 528 C485 320 465 190 400 120 Z" fill="#ffffff" stroke="#111111" stroke-width="6" stroke-linejoin="round"/>
  <!-- Nose Cone Line -->
  <path d="M342 232 Q400 250 458 232" fill="none" stroke="#111111" stroke-width="5.5"/>
  <!-- Booster Base -->
  <rect x="336" y="528" width="128" height="24" rx="8" fill="#ffffff" stroke="#111111" stroke-width="5"/>
  <!-- Porthole Window -->
  <circle cx="400" cy="345" r="58" fill="#ffffff" stroke="#111111" stroke-width="5.5"/>
  <circle cx="400" cy="345" r="40" fill="#ffffff" stroke="#111111" stroke-width="4.5"/>
  <!-- Stars -->
  <path d="M160 520 L170 544 L196 546 L176 562 L182 588 L160 574 L138 588 L144 562 L124 546 L150 544 Z" fill="#ffffff" stroke="#111111" stroke-width="4.5" stroke-linejoin="round"/>
  <path d="M645 450 L655 474 L681 476 L661 492 L667 518 L645 504 L623 518 L629 492 L609 476 L635 474 Z" fill="#ffffff" stroke="#111111" stroke-width="4.5" stroke-linejoin="round"/>
  <circle cx="640" cy="610" r="24" fill="#ffffff" stroke="#111111" stroke-width="4.5"/>
  <circle cx="155" cy="380" r="18" fill="#ffffff" stroke="#111111" stroke-width="4.5"/>
</svg>`,
  },
  {
    id: "happy-dino",
    title: "Happy Dino Valley",
    emoji: "🦕",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -165 800 1131" width="700" height="990">
  <rect x="0" y="-165" width="800" height="1131" fill="#ffffff"/>
  <!-- Sun -->
  <circle cx="640" cy="145" r="56" fill="#ffffff" stroke="#111111" stroke-width="5.5"/>
  <path d="M640 60 L640 78 M640 212 L640 230 M555 145 L573 145 M707 145 L725 145 M580 85 L593 98 M687 192 L700 205 M700 85 L687 98 M593 192 L580 205" stroke="#111111" stroke-width="5" stroke-linecap="round"/>
  <!-- Cloud -->
  <path d="M125 185 C98 185 82 162 92 140 C98 122 122 114 142 122 C154 96 196 92 216 116 C240 112 262 128 262 152 C264 174 244 188 220 185 Z" fill="#ffffff" stroke="#111111" stroke-width="5" stroke-linejoin="round"/>
  <!-- Hills -->
  <path d="M40 640 Q220 510 420 630 Q610 530 760 640 L760 740 L40 740 Z" fill="#ffffff" stroke="#111111" stroke-width="5.5" stroke-linejoin="round"/>
  <!-- Back Plates -->
  <path d="M385 288 L410 245 L432 292 Z" fill="#ffffff" stroke="#111111" stroke-width="4.5" stroke-linejoin="round"/>
  <path d="M438 308 L472 270 L485 322 Z" fill="#ffffff" stroke="#111111" stroke-width="4.5" stroke-linejoin="round"/>
  <path d="M492 342 L532 315 L532 368 Z" fill="#ffffff" stroke="#111111" stroke-width="4.5" stroke-linejoin="round"/>
  <!-- Dinosaur Body -->
  <path d="M235 205 C185 205 155 245 170 288 C182 322 225 325 258 314 C274 378 272 442 262 505 C254 558 260 638 295 648 L338 648 L342 562 C376 572 422 572 456 562 L462 648 L508 648 C525 602 524 548 524 510 C575 516 635 495 662 450 C635 460 582 456 548 432 C522 365 465 305 386 292 C352 286 330 255 316 226 C298 205 268 205 235 205 Z" fill="#ffffff" stroke="#111111" stroke-width="6" stroke-linejoin="round"/>
  <!-- Belly Patch -->
  <path d="M286 385 C276 445 284 508 320 538 C355 548 408 548 440 532 C424 475 372 405 286 385 Z" fill="#ffffff" stroke="#111111" stroke-width="4.5" stroke-linejoin="round"/>
  <!-- Dino Spots -->
  <circle cx="458" cy="402" r="24" fill="#ffffff" stroke="#111111" stroke-width="4"/>
  <circle cx="496" cy="446" r="16" fill="#ffffff" stroke="#111111" stroke-width="4"/>
  <!-- Dino Eye & Smile -->
  <circle cx="222" cy="248" r="16" fill="#ffffff" stroke="#111111" stroke-width="4.5"/>
  <circle cx="220" cy="248" r="8" fill="#111111"/>
  <circle cx="223" cy="244" r="3" fill="#ffffff"/>
  <path d="M180 282 Q212 302 246 286" fill="none" stroke="#111111" stroke-width="4.5" stroke-linecap="round"/>
  <!-- Flowers on Ground -->
  <circle cx="145" cy="672" r="14" fill="#ffffff" stroke="#111111" stroke-width="4"/>
  <circle cx="635" cy="675" r="16" fill="#ffffff" stroke="#111111" stroke-width="4"/>
</svg>`,
  },
  {
    id: "ocean-whale",
    title: "Friendly Ocean Whale",
    emoji: "🐳",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -165 800 1131" width="700" height="990">
  <rect x="0" y="-165" width="800" height="1131" fill="#ffffff"/>
  <!-- Sun -->
  <circle cx="150" cy="145" r="54" fill="#ffffff" stroke="#111111" stroke-width="5.5"/>
  <!-- Water Spout Drops -->
  <path d="M350 220 C335 160 285 135 255 155 C242 164 252 184 275 182 C298 180 326 196 340 232 Z" fill="#ffffff" stroke="#111111" stroke-width="4.5" stroke-linejoin="round"/>
  <path d="M378 220 C395 155 445 132 475 152 C488 162 478 182 454 180 C432 178 402 195 388 232 Z" fill="#ffffff" stroke="#111111" stroke-width="4.5" stroke-linejoin="round"/>
  <!-- Whale Tail -->
  <path d="M565 405 C625 385 675 335 672 288 C640 294 606 324 585 358 C595 316 582 276 555 258 C532 292 536 346 548 386 Z" fill="#ffffff" stroke="#111111" stroke-width="5.5" stroke-linejoin="round"/>
  <!-- Whale Body -->
  <path d="M165 425 C165 295 275 230 398 238 C495 244 554 316 575 398 C576 462 522 522 415 535 C272 552 165 512 165 425 Z" fill="#ffffff" stroke="#111111" stroke-width="6" stroke-linejoin="round"/>
  <!-- Whale Belly Stripes -->
  <path d="M174 446 C228 468 335 478 430 462 C415 510 340 538 252 522 C204 510 176 480 174 446 Z" fill="#ffffff" stroke="#111111" stroke-width="5" stroke-linejoin="round"/>
  <path d="M235 466 L225 514 M286 472 L280 526 M340 472 L338 525" stroke="#111111" stroke-width="4" stroke-linecap="round"/>
  <!-- Side Fin -->
  <path d="M362 442 C348 492 368 538 408 552 C432 530 434 482 406 445 Z" fill="#ffffff" stroke="#111111" stroke-width="5" stroke-linejoin="round"/>
  <!-- Eye & Smile -->
  <circle cx="252" cy="365" r="20" fill="#ffffff" stroke="#111111" stroke-width="4.5"/>
  <circle cx="248" cy="365" r="10" fill="#111111"/>
  <circle cx="252" cy="360" r="3.5" fill="#ffffff"/>
  <path d="M174 415 Q214 438 256 418" fill="none" stroke="#111111" stroke-width="4.5" stroke-linecap="round"/>
  <!-- Ocean Waves -->
  <path d="M40 595 Q115 555 190 595 T340 595 T490 595 T640 595 T760 595 L760 740 L40 740 Z" fill="#ffffff" stroke="#111111" stroke-width="5.5" stroke-linejoin="round"/>
  <!-- Bubbles -->
  <circle cx="120" cy="340" r="18" fill="#ffffff" stroke="#111111" stroke-width="4"/>
  <circle cx="95" cy="285" r="12" fill="#ffffff" stroke="#111111" stroke-width="4"/>
  <circle cx="670" cy="485" r="20" fill="#ffffff" stroke="#111111" stroke-width="4"/>
</svg>`,
  },
];
