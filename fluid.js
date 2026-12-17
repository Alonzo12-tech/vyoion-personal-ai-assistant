"use strict";
(function () {
/* fluid.js — vyoiōn motion engine: springs, glass light, extended type, WebGL chrome stage, orb, intro. No dependencies. */
const root = document.documentElement;
try { root.setAttribute("data-theme", localStorage.getItem("vyoion.theme") === "dark" ? "dark" : "light"); } catch (_) { root.setAttribute("data-theme", "light"); }
const reduce = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)").matches : false;
const $ = function (s, r) { return (r || document).querySelector(s); };
const $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
const clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
const lerp = function (a, b, t) { return a + (b - a) * t; };
const NS = "http://www.w3.org/2000/svg";
function sv(tag, attrs) { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); return n; }

/* damped spring: x chases t. k = stiffness, c = damping. Underdamped by default, so it overshoots (bounce). */
function Spring(v, k, c) { this.x = v || 0; this.v = 0; this.t = v || 0; this.k = k || 170; this.c = c || 15; }
Spring.prototype.step = function (dt) {
  dt = Math.min(dt, .05);
  const n = Math.ceil(dt / (1 / 120)), h = dt / n;
  for (let i = 0; i < n; i++) { this.v += (this.k * (this.t - this.x) - this.c * this.v) * h; this.x += this.v * h; }
  return this.x;
};
Spring.prototype.snap = function (v) { this.x = this.t = v; this.v = 0; };
Spring.prototype.settled = function () { return Math.abs(this.t - this.x) < .002 && Math.abs(this.v) < .01; };

/* one shared rAF loop. A ticker returns false when it has nothing left to do. */
const tickers = new Set();
let raf = 0, lastT = 0;
function frame(now) {
  raf = 0;
  const dt = Math.min(.05, (now - lastT) / 1000 || .016);
  lastT = now;
  tickers.forEach(function (fn) { if (fn(dt, now) === false) tickers.delete(fn); });
  if (tickers.size && !document.hidden) raf = requestAnimationFrame(frame);
}
function wake(fn) {
  tickers.add(fn);
  if (!raf && !document.hidden) { lastT = performance.now(); raf = requestAnimationFrame(frame); }
}
document.addEventListener("visibilitychange", function () { if (!document.hidden && tickers.size && !raf) { lastT = performance.now(); raf = requestAnimationFrame(frame); } });

const pointer = { x: -9999, y: -9999, nx: 0, ny: 0, inside: false, touch: false };
window.addEventListener("pointermove", function (e) {
  pointer.touch = e.pointerType === "touch";
  pointer.x = e.clientX; pointer.y = e.clientY;
  pointer.nx = e.clientX / window.innerWidth * 2 - 1; pointer.ny = e.clientY / window.innerHeight * 2 - 1;
  pointer.inside = true;
  if (!pointer.touch) wake(uiTick);
}, { passive: true });
document.addEventListener("pointerleave", function () { pointer.inside = false; pointer.x = pointer.y = -9999; pointer.nx = pointer.ny = 0; wake(uiTick); });

const XG={"black":{"cap":728,"stem":203,"g":{"A":[1085,"M0 728H315L366 608H711L761 728H1085L735 0H347ZM433 452 435 446C473 358 508 273 542 185C575 273 609 358 645 446L648 452Z"],"B":[923,"M55 728H542C766 728 899 641 899 522C899 419 797 349 664 346V345C784 329 864 267 864 182C864 76 739 0 503 0H55ZM336 576V432H488C558 432 603 460 603 504C603 547 558 576 488 576ZM336 289V153H471C535 153 575 180 575 221C575 262 535 289 471 289Z"],"C":[1036,"M530 740C794 740 980 626 1010 455H719C701 523 634 564 535 564C395 564 319 492 319 365C319 237 395 165 535 165C634 165 702 206 719 275H1010C981 103 794 -11 530 -11C248 -11 28 122 28 365C28 606 248 740 530 740Z"],"D":[1010,"M459 728C777 728 982 585 982 365C982 144 774 0 455 0H55V728ZM344 560V168H437C611 168 691 231 691 365C691 497 614 560 445 560Z"],"E":[897,"M55 728H856V556H344V448H816V282H344V172H856V0H55Z"],"F":[859,"M55 728H344V466H804V301H344V172H831V0H55Z"],"G":[1051,"M535 740C822 740 1012 616 1012 427V322H544V467H731C728 525 663 564 546 564C397 564 319 494 319 365C319 235 395 165 542 165C641 165 696 197 711 251H1005C986 93 781 -11 530 -11C248 -11 28 122 28 365C28 595 227 740 535 740Z"],"H":[1032,"M55 728H344V444H688V728H976V0H688V272H344V0H55Z"],"I":[399,"M344 0H55V728H344Z"],"J":[831,"M397 740C641 740 776 655 776 502V0H487V499C487 545 453 572 392 572C331 572 297 545 297 499V439H31V497C31 653 162 740 397 740Z"],"K":[1035,"M55 728H344V559L469 451L705 728H1035L655 313L1016 0H682L477 187C433 228 388 268 344 309V0H55Z"],"L":[817,"M55 728H789V556H344V0H55Z"],"M":[1313,"M55 728H338V447C338 400 333 307 329 217C363 306 397 397 419 447L541 728H774L894 447C915 395 951 299 984 208C981 300 975 398 975 447V728H1258V0H826L734 228C714 277 684 362 657 436C631 362 600 277 580 228L487 0H55Z"],"N":[1048,"M55 728H344V462C344 433 344 376 340 311C389 374 435 430 464 462L699 728H993V0H704V267C704 302 705 361 708 420C668 368 625 313 601 286L349 0H55Z"],"O":[1059,"M530 740C811 740 1032 607 1032 365C1032 122 811 -11 530 -11C248 -11 28 122 28 365C28 606 248 740 530 740ZM530 564C395 564 319 490 319 365C319 239 395 165 530 165C666 165 741 239 741 365C741 490 666 564 530 564Z"],"P":[920,"M55 728H344V508H494C741 508 896 410 896 254C896 99 741 0 494 0H55ZM344 341V167H473C560 167 614 201 614 254C614 308 560 341 473 341Z"],"Q":[1059,"M530 740C595 740 657 732 713 719L788 782H1030L873 652C971 589 1032 492 1032 365C1032 122 811 -11 530 -11C248 -11 28 122 28 365C28 606 248 740 530 740ZM422 458 535 564C533 564 532 564 530 564C395 564 319 490 319 365C319 239 395 165 530 165C666 165 741 239 741 365C741 424 724 471 693 505L639 458Z"],"R":[945,"M55 728H344V500H473L627 728H928L738 457C839 415 896 345 896 254C896 99 741 0 494 0H55ZM344 343V166H473C560 166 614 201 614 254C614 308 560 343 473 343Z"],"S":[973,"M488 740C768 740 928 653 928 500C928 384 828 320 591 289L508 278C400 265 354 246 354 211C354 175 410 149 492 149C578 149 635 180 642 231H907C900 79 744 -11 486 -11C235 -11 64 83 64 221C64 329 172 404 372 431L474 444C591 460 643 480 643 516C643 554 582 580 492 580C387 580 321 545 317 486H44C44 649 202 740 488 740Z"],"T":[932,"M28 172H322V728H610V172H904V0H28Z"],"U":[1001,"M501 740C770 740 946 633 946 469V0H666V453C666 520 598 569 501 569C405 569 336 520 336 453V0H55V469C55 634 230 740 501 740Z"],"V":[1065,"M347 728H729L1065 0H752L637 283C603 368 571 452 539 537C507 452 474 368 438 283L318 0H0Z"],"W":[1473,"M274 728H591L708 392C717 367 725 336 736 298C747 336 756 367 765 392L882 728H1199L1473 0H1159L1076 283C1057 346 1041 410 1025 473C1007 410 989 346 968 283L876 0H596L505 283C484 347 465 411 448 475C431 411 415 347 396 283L313 0H0Z"],"X":[1053,"M0 728H326L444 603C473 573 499 543 526 514C552 543 578 573 605 603L718 728H1053L688 351L1012 0H695L612 95C583 127 556 159 530 191C503 159 477 127 449 95L367 0H42L372 356Z"],"Y":[1037,"M385 728H664V480L1037 0H709L570 205C555 228 539 250 526 274C510 250 495 228 478 205L330 0H0L385 480Z"],"Z":[926,"M35 728H892V556H399C435 527 471 499 506 470L888 153V0H44V172H532C494 202 457 230 421 260L35 576Z"],"0":[968,"M484 740C770 740 940 598 940 365C940 131 770 -11 484 -11C198 -11 28 132 28 365C28 597 198 740 484 740ZM484 583C370 583 300 500 300 365C300 228 370 145 484 145C598 145 668 228 668 365C668 500 598 583 484 583Z"],"1":[587,"M531 0H276L22 110V278L252 179H254V728H531Z"],"2":[895,"M52 728H845V571H443V570L610 474C747 395 842 330 842 221C842 76 676 -11 447 -11C197 -11 42 94 42 263H306C306 187 363 145 447 145C523 145 575 180 575 232C575 295 498 333 440 366L52 586Z"],"3":[906,"M453 740C707 740 878 647 878 523C878 436 795 359 639 348V346C756 336 846 280 846 191C846 72 685 -11 456 -11C204 -11 54 91 54 224H323C323 172 380 135 456 135C529 135 582 169 582 215C582 263 527 290 434 290H334V427H434C530 427 592 459 592 508C592 555 535 588 452 588C361 588 305 547 305 478H35C35 614 158 740 453 740Z"],"4":[980,"M44 587H549V728H820V587H935V438H820V0H465L44 434ZM549 438H304V437L548 182H549Z"],"5":[877,"M435 740C686 740 849 630 849 478C849 340 676 231 492 231C416 231 352 247 309 276H308L321 159H786V0H69L40 435H297C313 399 365 374 437 374C520 374 579 420 579 484C579 547 521 590 437 590C354 590 291 549 291 494H24C38 647 196 740 435 740Z"],"6":[917,"M476 740C717 740 889 637 889 485C889 343 736 240 526 240C422 240 345 264 291 319H290C290 206 345 137 467 137C545 137 598 166 610 212H875C858 88 705 -11 477 -11C196 -11 28 137 28 373C28 604 193 740 476 740ZM473 587C390 587 330 544 330 485C330 425 390 382 473 382C557 382 617 425 617 485C617 544 557 587 473 587Z"],"7":[822,"M98 728H387L795 159V0H28V166H503V166Z"],"8":[911,"M455 740C713 740 883 657 883 531C883 431 780 367 613 351C762 335 851 279 851 188C851 66 697 -11 455 -11C218 -11 60 69 60 188C60 279 150 336 298 351C131 367 28 431 28 531C28 657 197 740 455 740ZM455 604C376 604 319 567 319 515C319 464 376 427 455 427C535 427 592 464 592 515C592 566 534 604 455 604ZM455 285C381 285 334 255 334 207C334 160 381 130 455 130C529 130 577 160 577 207C577 255 529 285 455 285Z"],"9":[917,"M440 740C721 740 889 591 889 356C889 124 723 -11 441 -11C200 -11 28 91 28 244C28 386 180 489 391 489C494 489 571 464 625 410H627C627 522 571 591 450 591C372 591 318 562 306 516H42C59 641 211 740 440 740ZM444 346C360 346 300 303 300 244C300 184 360 141 444 141C526 141 587 184 587 244C587 303 526 346 444 346Z"],",":[377,"M28 893H218L327 595H70Z"],".":[377,"M189 737C268 737 333 692 333 636C333 580 268 534 189 534C109 534 44 580 44 636C44 692 109 737 189 737Z"],"-":[652,"M568 376H84V524H568Z"],"&":[965,"M390 740C474 740 571 724 652 688L706 728H985L821 601C892 534 922 444 922 349H702C702 395 684 437 655 473L523 371L573 346C661 302 710 242 710 174C710 73 603 -10 430 -10C248 -10 128 80 128 191C128 254 166 309 211 352L209 353C100 401 32 453 32 535C32 647 167 740 390 740ZM499 573C469 582 439 586 409 586C342 586 298 562 298 521C298 492 319 474 346 459ZM399 270C370 242 354 218 354 194C354 164 383 144 430 144C480 144 505 165 505 188C505 206 491 230 444 250Z"],"'":[406,"M105 298H302L326 0H80Z"],"’":[365,"M44 298H235L343 0H87Z"],":":[377,"M189 737C268 737 333 692 333 636C333 580 268 534 189 534C109 534 44 580 44 636C44 692 109 737 189 737ZM189 431C268 431 333 386 333 330C333 273 268 228 189 228C109 228 44 273 44 330C44 386 109 431 189 431Z"],"/":[563,"M566 -34H330L-3 837H233Z"],"·":[377,"M189 485C268 485 333 440 333 384C333 328 268 282 189 282C109 282 44 328 44 384C44 440 109 485 189 485Z"],"!":[383,"M71 498H312L338 0H44ZM191 737C271 737 336 692 336 636C336 580 271 534 191 534C112 534 47 580 47 636C47 692 112 737 191 737Z"],"?":[858,"M288 498H526V480C526 431 591 401 672 365C761 325 803 267 803 191C803 74 650 -9 430 -9C198 -9 44 92 44 231H302C302 178 352 143 426 143C492 143 538 172 538 214C538 249 508 279 444 301C324 342 288 381 288 469ZM411 737C491 737 555 692 555 636C555 580 491 534 411 534C331 534 267 580 267 636C267 692 331 737 411 737Z"],"(":[510,"M67 439C67 599 121 749 223 872H488C399 706 347 583 347 439C347 274 410 97 488 -37H223C130 72 67 264 67 439Z"],")":[510,"M22 872H287C390 749 444 599 444 439C444 264 381 72 287 -37H22C101 97 164 274 164 439C164 583 112 706 22 872Z"],"+":[962,"M368 710H594V523H854V372H594V184H368V372H108V523H368Z"]}},"bold":{"cap":728,"stem":150,"g":{"A":[970,"M6 728H226L298 569H668L737 728H964L616 0H353ZM353 449 387 374C419 300 450 226 485 135C521 226 551 300 582 374L615 449Z"],"B":[877,"M74 728H493C718 728 839 645 839 523C839 419 746 357 626 349V348C734 328 803 271 803 187C803 76 683 0 470 0H74ZM274 610V416H468C570 416 631 454 631 515C631 575 569 610 464 610ZM274 303V119H455C545 119 600 154 600 211C600 267 545 303 455 303Z"],"C":[987,"M512 740C744 740 916 635 948 473H742C717 558 632 607 515 607C346 607 248 513 248 365C248 216 347 122 515 122C632 122 718 171 741 257H948C916 94 744 -11 512 -11C240 -11 42 132 42 365C42 596 240 740 512 740Z"],"D":[954,"M423 728C726 728 912 588 912 364C912 141 724 0 427 0H74V728ZM278 602V127H414C611 127 706 211 706 364C706 517 612 602 412 602Z"],"E":[827,"M74 728H784V599H278V423H746V298H278V129H784V0H74Z"],"F":[791,"M74 728H278V433H728V308H278V129H762V0H74Z"],"G":[1001,"M513 740C769 740 951 615 951 434V341H535V456H751C749 546 654 607 518 607C349 607 248 514 248 365C248 215 349 122 515 122C634 122 715 170 737 244H944C919 92 736 -11 509 -11C242 -11 42 132 42 365C42 589 232 740 513 740Z"],"H":[977,"M74 728H278V421H699V728H902V0H699V292H278V0H74Z"],"I":[352,"M278 0H74V728H278Z"],"J":[764,"M363 739C568 739 693 657 693 511V0H489V509C489 576 440 612 361 612C281 612 232 576 232 509V458H39V508C39 656 162 739 363 739Z"],"K":[932,"M74 728H278V528L409 416L689 728H924L544 315L914 0H669L425 210C376 254 327 297 278 340V0H74Z"],"L":[757,"M74 728H728V599H278V0H74Z"],"M":[1216,"M74 728H274V382C274 334 271 252 268 175C302 257 335 337 356 382L525 728H691L859 382C880 336 914 250 948 165C946 245 942 332 942 382V728H1142V0H843L682 339C664 382 633 459 609 521C585 459 554 382 535 339L372 0H74Z"],"N":[986,"M74 728H278V391C278 359 278 297 274 221C329 295 380 358 408 391L697 728H912V0H709V360C709 391 709 451 712 507C673 455 630 400 607 373L289 0H74Z"],"O":[1017,"M508 740C774 740 975 596 975 365C975 133 774 -11 508 -11C242 -11 42 133 42 365C42 595 242 740 508 740ZM508 607C355 607 248 519 248 365C248 209 355 122 508 122C661 122 769 209 769 365C769 519 661 607 508 607Z"],"P":[859,"M74 728H278V478H462C684 478 826 386 826 239C826 93 687 0 464 0H74ZM278 352V126H451C559 126 626 170 626 239C626 309 559 352 451 352Z"],"Q":[1017,"M508 740C570 740 628 732 681 717L758 789H944L806 663C910 599 975 496 975 365C975 133 774 -11 508 -11C242 -11 42 133 42 365C42 595 242 740 508 740ZM429 478 559 603C543 606 526 607 508 607C355 607 248 519 248 365C248 209 355 122 508 122C661 122 769 209 769 365C769 449 737 513 683 555L602 478Z"],"R":[885,"M74 728H278V474H458C458 474 459 474 460 474L635 728H854L655 445C766 408 832 335 832 239C832 93 693 0 469 0H74ZM278 353V125H457C565 125 632 170 632 239C632 309 565 353 458 353Z"],"S":[887,"M448 740C692 740 841 653 841 513C841 404 747 340 536 307L441 292C319 272 270 248 270 203C270 149 341 112 442 112C549 112 618 155 626 224H817C811 77 669 -11 442 -11C216 -11 66 78 66 210C66 314 161 381 357 412L461 429C586 449 638 476 638 523C638 580 563 616 450 616C323 616 246 569 244 489H46C46 647 195 740 448 740Z"],"T":[864,"M30 129H330V728H535V129H834V0H30Z"],"U":[958,"M479 740C726 740 887 632 887 475V0H687V462C687 548 605 610 479 610C353 610 272 548 272 462V0H72V475C72 632 232 740 479 740Z"],"V":[960,"M353 728H614L954 0H734L579 354C551 424 520 502 485 591C450 502 418 424 388 354L228 0H6Z"],"W":[1355,"M272 728H501L640 331C653 295 664 255 677 209C691 255 703 295 715 331L855 728H1083L1349 0H1131L1015 362C995 425 978 489 961 552C944 489 924 425 904 362L782 0H574L451 362C430 426 411 490 394 554C377 490 359 426 340 362L224 0H6Z"],"X":[948,"M8 728H238L381 574C413 540 444 506 474 471C504 506 534 540 565 574L704 728H940L591 352L912 0H685L574 124C540 162 508 199 476 237C445 199 413 162 381 124L271 0H39L363 356Z"],"Y":[938,"M373 728H572V456L932 0H699L537 219C515 248 493 277 473 307C452 277 431 248 408 219L240 0H6L373 456Z"],"Z":[863,"M36 728H827V599H288C323 569 359 539 392 508L823 117V0H50V129H574C540 158 506 187 473 216L36 612Z"],"0":[885,"M442 740C691 740 843 596 843 365C843 133 691 -11 442 -11C193 -11 42 133 42 365C42 596 193 740 442 740ZM442 620C313 620 234 523 234 365C234 206 313 109 442 109C571 109 650 206 650 365C650 523 571 620 442 620Z"],"1":[530,"M456 0H271L26 115V247L258 139H260V728H456Z"],"2":[814,"M53 728H762V607H329V606L539 472C677 385 758 317 758 215C758 78 612 -11 408 -11C189 -11 49 92 49 250H237C237 162 302 109 408 109C505 109 568 154 568 223C568 291 503 333 416 390L53 618Z"],"3":[843,"M424 740C645 740 801 649 801 523C801 436 720 364 582 351V349C693 332 770 274 770 192C770 73 624 -11 422 -11C205 -11 67 86 67 219H260C260 148 324 103 422 103C516 103 580 145 580 207C580 266 512 302 405 302H317V412H405C522 412 600 453 600 515C600 580 527 623 422 623C309 623 242 572 242 488H47C47 626 177 740 424 740Z"],"4":[893,"M39 571H533V728H724V571H854V455H724V0H474L39 455ZM533 455H236V454L531 144H533Z"],"5":[814,"M406 739C627 739 772 633 772 483C772 342 625 236 446 236C364 236 296 255 245 294H244L262 122H715V0H81L50 426H237C259 378 324 350 411 350C511 350 580 407 580 487C580 566 510 622 407 622C308 622 235 572 230 504H37C48 645 195 739 406 739Z"],"6":[839,"M432 740C646 740 798 638 798 490C798 350 658 247 467 247C365 247 280 276 231 332H230C230 196 296 105 438 105C525 105 581 141 596 198H787C769 78 637 -11 440 -11C180 -11 42 143 42 383C42 609 185 740 432 740ZM430 622C333 622 258 564 258 490C258 416 334 359 432 359C530 359 604 416 604 490C604 564 529 622 430 622Z"],"7":[748,"M98 728H305L719 124V0H30V125H513V126Z"],"8":[835,"M417 740C641 740 794 656 794 533C794 435 698 364 556 350C680 334 760 274 760 186C760 69 622 -11 417 -11C216 -11 75 70 75 186C75 274 155 335 279 350C137 364 42 435 42 533C42 656 193 740 417 740ZM417 630C315 630 246 586 246 522C246 457 318 410 417 410C517 410 588 457 588 522C588 586 519 630 417 630ZM417 299C329 299 270 259 270 199C270 140 329 101 417 101C506 101 564 140 564 199C564 259 506 299 417 299Z"],"9":[839,"M398 740C658 740 798 585 798 346C798 120 655 -11 408 -11C193 -11 42 89 42 238C42 378 181 480 373 480C475 480 558 452 607 396H608C608 532 542 624 400 624C313 624 256 587 241 530H50C68 650 201 740 398 740ZM407 367C309 367 236 312 236 238C236 163 311 107 409 107C506 107 581 163 581 237C581 311 505 367 407 367Z"],",":[333,"M31 880H168L268 609H80Z"],".":[333,"M166 737C229 737 279 700 279 654C279 608 229 571 166 571C104 571 54 608 54 654C54 700 104 737 166 737Z"],"-":[605,"M527 384H78V499H527Z"],"&":[880,"M369 739C458 739 552 718 622 678L682 728H890L742 603C803 542 831 463 831 377H666C666 422 649 465 623 501L456 360L515 328C602 282 646 225 646 161C646 65 546 -8 391 -8C231 -8 124 70 124 176C124 236 161 286 222 343C94 409 39 457 39 535C39 651 167 739 369 739ZM515 590C473 610 426 623 379 623C294 623 230 582 230 528C230 491 260 464 313 436L323 431ZM359 276C315 235 294 208 294 178C294 136 335 108 391 108C450 108 487 137 487 170C487 194 467 222 418 247Z"],"'":[369,"M114 275H255L274 0H96Z"],"’":[308,"M47 271H184L284 0H96Z"],":":[333,"M166 737C229 737 279 700 279 654C279 608 229 571 166 571C104 571 54 608 54 654C54 700 104 737 166 737ZM166 395C229 395 279 358 279 312C279 267 229 229 166 229C104 229 54 267 54 312C54 358 104 395 166 395Z"],"/":[495,"M492 -34H321L3 837H173Z"],"·":[333,"M166 466C229 466 279 429 279 383C279 337 229 300 166 300C104 300 54 337 54 383C54 429 104 466 166 466Z"],"!":[335,"M81 514H254L272 0H63ZM168 737C230 737 280 700 280 654C280 608 230 571 168 571C105 571 55 608 55 654C55 700 105 737 168 737Z"],"?":[772,"M278 514H454V483C454 426 499 402 582 361C671 318 716 258 716 185C716 71 580 -10 386 -10C180 -10 42 86 42 224H230C230 152 289 107 384 107C470 107 525 143 525 198C525 236 498 272 430 302C327 347 278 376 278 473ZM368 737C430 737 481 700 481 654C481 608 430 571 368 571C305 571 255 608 255 654C255 700 305 737 368 737Z"],"(":[451,"M80 439C80 595 133 745 234 872H422C327 708 277 580 277 439C277 281 337 102 422 -37H234C143 75 80 268 80 439Z"],")":[451,"M29 872H216C317 745 371 595 371 439C371 268 308 75 216 -37H29C114 102 174 281 174 439C174 580 124 708 29 872Z"],"+":[891,"M362 697H529V505H785V389H529V197H362V389H106V505H362Z"]}},"regular":{"cap":728,"stem":108,"g":{"A":[875,"M10 728H160L246 539H628L712 728H865L524 0H354ZM289 447 348 318C374 258 401 194 439 100C477 194 503 258 529 318L587 447Z"],"B":[832,"M86 728H451C674 728 786 647 786 523C786 420 700 363 590 351V350C689 327 749 275 749 192C749 75 635 0 440 0H86ZM226 637V403H447C572 403 643 449 643 523C643 597 570 637 442 637ZM226 314V92H438C545 92 609 135 609 203C609 271 545 314 438 314Z"],"C":[941,"M493 740C699 740 859 642 891 487H748C719 585 622 641 494 641C307 641 193 529 193 365C193 199 307 88 494 88C623 88 720 144 748 243H891C858 87 699 -11 493 -11C231 -11 51 141 51 365C51 587 232 740 493 740Z"],"D":[901,"M392 728C681 728 850 589 850 363C850 138 680 0 402 0H86V728ZM227 634V95H393C604 95 708 195 708 363C708 533 604 634 383 634Z"],"E":[766,"M86 728H722V633H227V404H686V310H227V96H722V0H86Z"],"F":[733,"M86 728H227V407H666V313H227V96H702V0H86Z"],"G":[952,"M489 740C722 740 896 613 896 440V356H522V447H757C755 562 640 641 491 641C312 641 193 530 193 365C193 199 311 88 491 88C621 88 720 149 746 239H889C859 91 694 -11 489 -11C235 -11 51 141 51 365C51 585 233 740 489 740Z"],"H":[925,"M86 728H227V403H698V728H839V0H698V309H227V0H86Z"],"I":[314,"M227 0H86V728H227Z"],"J":[707,"M333 738C508 738 625 659 625 518V0H484V517C484 600 424 644 333 644C241 644 182 600 182 517V474H44V517C44 659 160 738 333 738Z"],"K":[847,"M86 728H227V502L361 389L668 728H833L457 315L830 0H652L383 228C330 274 279 318 227 363V0H86Z"],"L":[705,"M86 728H675V633H227V0H86Z"],"M":[1131,"M86 728H225V332C225 282 223 213 221 147C255 222 287 291 307 332L508 728H623L823 332C843 290 875 216 910 137C908 206 906 280 906 332V728H1044V0H845L636 427C620 464 588 533 567 583C545 533 514 464 497 427L285 0H86Z"],"N":[929,"M86 728H227V334C227 302 227 239 222 154C285 237 336 303 363 335L686 728H844V0H702V434C702 460 703 522 706 575C668 523 626 468 604 440L242 0H86Z"],"O":[973,"M486 740C738 740 922 587 922 365C922 141 738 -11 486 -11C234 -11 51 141 51 365C51 587 234 740 486 740ZM486 641C323 641 193 542 193 365C193 186 323 88 486 88C649 88 780 186 780 365C780 542 649 641 486 641Z"],"P":[804,"M86 728H227V454H432C635 454 766 367 766 227C766 88 639 0 437 0H86ZM227 360V95H430C552 95 627 145 627 227C627 309 552 360 430 360Z"],"Q":[973,"M486 740C545 740 600 731 650 716L726 794H870L748 672C856 607 922 499 922 365C922 141 738 -11 486 -11C234 -11 51 141 51 365C51 587 234 740 486 740ZM428 493 566 632C541 638 514 641 486 641C323 641 193 542 193 365C193 186 323 88 486 88C649 88 780 186 780 365C780 468 735 545 665 591L567 493Z"],"R":[830,"M86 728H227V453H437C439 453 441 453 443 453L632 728H790L586 435C704 402 776 329 776 227C776 88 649 0 446 0H86ZM227 360V94H440C562 94 637 145 637 227C637 309 562 360 441 360Z"],"S":[815,"M414 740C628 740 767 654 767 523C767 419 680 356 490 321L388 303C258 279 207 249 207 196C207 130 288 83 402 83C521 83 599 135 606 218H742C736 76 607 -11 404 -11C201 -11 67 73 67 201C67 302 150 363 342 397L445 416C576 440 627 473 627 529C627 600 542 645 414 645C272 645 189 588 189 492H48C48 646 187 740 414 740Z"],"T":[804,"M30 96H332V728H474V96H774V0H30Z"],"U":[915,"M457 740C684 740 833 631 833 479V0H693V470C693 570 603 642 457 642C312 642 222 570 222 470V0H82V479C82 631 230 740 457 740Z"],"V":[872,"M354 728H523L861 0H712L530 411C507 463 479 534 441 629C401 534 372 463 349 411L162 0H10Z"],"W":[1254,"M267 728H430L584 283C600 238 613 191 627 142C640 191 654 238 670 283L825 728H986L1244 0H1097L958 424C938 486 920 548 903 610C886 548 867 486 847 424L705 0H550L407 424C386 486 368 549 350 612C334 549 315 486 296 424L157 0H10Z"],"X":[861,"M13 728H173L331 552C366 514 399 477 431 438C463 477 496 514 529 552L686 728H849L514 352L828 0H670L540 146C503 188 467 229 432 271C397 229 362 188 326 146L199 0H37L352 356Z"],"Y":[856,"M359 728H499V437L846 0H684L506 230C479 264 454 298 430 332C405 298 380 264 353 230L173 0H10L359 437Z"],"Z":[806,"M36 728H771V633H205C240 602 274 570 306 538L766 89V0H54V96H597C566 124 534 153 505 182L36 640Z"],"0":[813,"M407 740C626 740 762 594 762 365C762 134 626 -11 407 -11C188 -11 51 134 51 365C51 594 188 740 407 740ZM407 647C269 647 185 540 185 365C185 188 269 81 407 81C544 81 628 188 628 365C628 540 544 647 407 647Z"],"1":[483,"M397 0H264L29 120V223L260 107H260V728H397Z"],"2":[746,"M53 728H693V636H244V635L482 471C618 377 688 308 688 211C688 79 558 -11 375 -11C180 -11 54 91 54 241H185C185 142 255 81 376 81C486 81 555 133 555 216C555 289 501 333 393 409L53 642Z"],"3":[787,"M397 740C594 740 736 650 736 523C736 437 658 367 533 353V351C639 329 706 269 706 192C706 74 573 -11 392 -11C204 -11 76 82 76 214H211C211 130 280 79 392 79C500 79 572 125 572 201C572 268 495 311 380 311H301V400H380C510 400 597 448 597 520C597 599 515 649 395 649C269 649 195 592 195 496H56C56 637 189 740 397 740Z"],"4":[820,"M34 559H514V728H647V559H785V468H647V0H475L34 472ZM514 468H183V467L512 114H514Z"],"5":[759,"M380 738C577 738 708 634 708 487C708 344 581 240 408 240C322 240 251 262 196 308H194L215 93H654V0H89L58 419H190C217 362 290 331 387 331C498 331 573 396 573 489C573 581 495 647 381 647C272 647 192 590 183 513H46C54 644 192 738 380 738Z"],"6":[774,"M395 740C587 740 722 639 722 494C722 355 594 252 419 252C319 252 230 286 185 342H184C184 188 257 80 411 80C503 80 562 122 578 187H713C696 70 580 -11 408 -11C166 -11 51 148 51 391C51 613 176 740 395 740ZM394 648C288 648 203 580 203 495C203 409 289 341 397 341C505 341 587 408 587 494C587 580 502 648 394 648Z"],"7":[685,"M96 728H242L654 97V0H30V94H512V95Z"],"8":[771,"M385 740C581 740 719 655 719 534C719 437 630 361 510 349C613 334 685 270 685 185C685 71 559 -11 385 -11C211 -11 85 71 85 185C85 271 157 334 261 349C140 361 51 437 51 534C51 655 189 740 385 740ZM385 651C268 651 191 602 191 528C191 452 272 397 385 397C498 397 578 452 578 528C578 603 502 651 385 651ZM385 310C287 310 221 263 221 193C221 124 287 78 385 78C483 78 549 124 549 193C549 263 483 310 385 310Z"],"9":[774,"M364 740C605 740 722 581 722 337C722 116 597 -11 379 -11C187 -11 51 88 51 233C51 372 180 474 355 474C455 474 542 442 586 386H587C587 540 514 649 359 649C268 649 208 607 191 541H56C73 658 192 740 364 740ZM376 384C269 384 187 319 187 233C187 147 272 80 379 80C486 80 570 147 570 232C570 318 484 384 376 384Z"],",":[296,"M34 870H129L223 621H86Z"],".":[296,"M148 736C198 736 237 707 237 668C237 630 198 600 148 600C98 600 60 630 60 668C60 707 98 736 148 736Z"],"-":[564,"M492 389H72V480H492Z"],"&":[807,"M348 738C441 738 533 713 593 670L656 728H811L675 603C729 549 755 478 755 399H632C632 444 616 488 590 525L402 352L467 314C551 267 593 212 593 151C593 59 498 -7 359 -7C216 -7 119 62 119 164C119 218 149 261 227 336C88 415 43 461 43 535C43 654 165 738 348 738ZM515 600C468 631 411 650 353 650C256 650 178 597 178 533C178 493 209 461 277 422L303 407ZM326 282C269 227 247 199 247 166C247 114 296 80 359 80C422 80 467 114 467 156C467 185 444 216 395 244Z"],"'":[338,"M119 257H218L233 0H105Z"],"’":[263,"M49 250H145L239 0H102Z"],":":[296,"M148 368C198 368 237 337 237 299C237 261 198 231 148 231C98 231 60 261 60 299C60 337 98 368 148 368ZM148 736C198 736 237 707 237 668C237 630 198 600 148 600C98 600 60 630 60 668C60 707 98 736 148 736Z"],"/":[439,"M433 -34H312L7 837H128Z"],"·":[296,"M148 451C198 451 237 420 237 382C237 344 198 314 148 314C98 314 60 344 60 382C60 420 98 451 148 451Z"],"!":[297,"M87 526H210L222 0H76ZM149 736C198 736 237 707 237 668C237 630 198 600 149 600C99 600 60 630 60 668C60 707 99 736 149 736Z"],"?":[700,"M267 526H396V485C396 423 428 402 511 358C598 312 644 252 644 181C644 68 523 -11 350 -11C164 -11 41 82 41 218H176C176 131 241 80 349 80C448 80 510 120 510 185C510 226 484 267 415 303C324 350 267 372 267 477ZM332 736C381 736 421 707 421 668C421 630 381 600 332 600C282 600 243 630 243 668C243 707 282 736 332 736Z"],"(":[402,"M88 439C88 592 141 742 240 872H370C271 709 223 576 223 439C223 286 281 105 370 -37H240C150 77 88 271 88 439Z"],")":[402,"M33 872H163C262 742 315 592 315 439C315 271 252 77 163 -37H33C122 105 179 286 179 439C179 576 132 709 33 872Z"],"+":[828,"M353 686H475V492H726V402H475V207H353V402H103V492H353Z"]}}};

/* ---------- extended grotesque text, drawn as SVG paths (CSP blocks webfonts) ---------- */
const wordmarks = [];
function buildXText(el) {
  const raw = el.getAttribute("data-xtext");
  if (!raw || typeof XG === "undefined") return;
  const set = XG[el.getAttribute("data-weight")] || XG.bold, cap = set.cap;
  const track = (parseFloat(el.getAttribute("data-track")) || .04) * 1000;
  const align = el.getAttribute("data-align") || "left";
  const lh = cap * 1.38, space = cap * .5;
  const lines = raw.toUpperCase().split("|");
  const bt = Math.round(set.stem * .52), barY = -(bt + cap * .17);
  let hasMacron = false, hasComma = false, W = 0;
  const glyphs = [], widths = [];
  lines.forEach(function (line, li) {
    let x = 0;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === " ") { x += space + track; continue; }
      const macron = ch === "Ō";
      const g = set.g[macron ? "O" : ch];
      if (!g) continue;
      if (macron) hasMacron = true;
      if (ch === "," || ch === ";") hasComma = true;
      glyphs.push({ line: li, x: x, adv: g[0], d: g[1], macron: macron });
      x += g[0] + track;
    }
    widths[li] = Math.max(0, x - track);
    W = Math.max(W, widths[li]);
  });
  const underline = el.getAttribute("data-underline") === "1";
  const top = hasMacron ? barY - 8 : 0;
  const ulT = Math.round(cap * .12), ulY = cap + cap * .15;
  let bottom = (lines.length - 1) * lh + cap + (hasComma ? cap * .17 : 0);
  if (underline) bottom = Math.max(bottom, ulY + ulT);
  const H = bottom - top;
  const sheen = el.getAttribute("data-weight") === "black" && el.getAttribute("data-sheen") !== "0" && !reduce;
  const svg = sv("svg", { viewBox: "0 " + top.toFixed(0) + " " + W.toFixed(0) + " " + H.toFixed(0), "aria-hidden": "true", focusable: "false" });
  const defs = sv("defs", {}); svg.appendChild(defs);
  const uid = "xt" + (buildXText.n = (buildXText.n || 0) + 1);
  const fill = sheen ? null : "currentColor";
  glyphs.forEach(function (g, i) {
    const ox = align === "right" ? W - widths[g.line] : align === "center" ? (W - widths[g.line]) / 2 : 0;
    g.x += ox;
    const grp = sv("g", { transform: "translate(" + g.x.toFixed(0) + " " + (g.line * lh).toFixed(0) + ")" });
    const path = sv("path", { d: g.d, class: "xg" });
    path.style.setProperty("--i", i);
    if (sheen) {
      const gr = sv("linearGradient", { id: uid + "g" + i, gradientUnits: "userSpaceOnUse", x1: -9999, x2: -9000, y1: 0, y2: 0 });
      [["s0", 0], ["s1", .35], ["s2", .5], ["s1", .65], ["s0", 1]].forEach(function (s) { gr.appendChild(sv("stop", { class: s[0], offset: s[1] })); });
      defs.appendChild(gr); g.grad = gr;
      path.setAttribute("fill", "url(#" + uid + "g" + i + ")");
    } else path.setAttribute("fill", fill);
    grp.appendChild(path);
    if (g.macron) {
      const bw = g.adv * .6;
      const bar = sv("rect", { class: "xbar", x: ((g.adv - bw) / 2).toFixed(0), y: barY, width: bw.toFixed(0), height: bt, rx: 0 });
      bar.style.setProperty("--i", i); bar.setAttribute("fill", sheen ? "url(#" + uid + "g" + i + ")" : fill);
      grp.appendChild(bar);
    }
    svg.appendChild(grp);
    g.path = path; g.lift = new Spring(0, 220, 11);
  });
  if (underline) svg.appendChild(sv("rect", { x: 0, y: ulY, width: W.toFixed(0), height: ulT, fill: "currentColor" }));
  el.replaceChildren(svg);
  el.setAttribute("role", "img");
  if (sheen) wordmarks.push({ el: el, W: W, cap: cap, glyphs: glyphs, sx: new Spring(W * .5, 60, 12), phase: wordmarks.length * 1.7 });
}

function wmTick(dt, now) {
  for (let i = wordmarks.length - 1; i >= 0; i--) {
    const w = wordmarks[i];
    if (!w.el.isConnected) { wordmarks.splice(i, 1); continue; }
    const r = w.el.getBoundingClientRect();
    if (!r.width || r.bottom < 0 || r.top > window.innerHeight) continue;
    const near = !pointer.touch && pointer.x > r.left - 90 && pointer.x < r.right + 90 && pointer.y > r.top - 130 && pointer.y < r.bottom + 130;
    const ux = (pointer.x - r.left) / r.width * w.W;
    w.sx.t = near ? ux : (.5 + .5 * Math.sin(now / 2800 + w.phase)) * w.W * 1.3 - w.W * .15;
    w.sx.step(dt);
    const half = w.W * .26;
    for (let k = 0; k < w.glyphs.length; k++) {
      const g = w.glyphs[k];
      if (g.grad) { g.grad.setAttribute("x1", (w.sx.x - g.x - half).toFixed(0)); g.grad.setAttribute("x2", (w.sx.x - g.x + half).toFixed(0)); }
      const d = near ? Math.abs(ux - (g.x + g.adv / 2)) / (w.W * .15) : 9;
      g.lift.t = near ? -Math.exp(-d * d) * w.cap * .09 : 0;
      g.lift.step(dt);
      if (Math.abs(g.lift.x) > .3 || !g.lifted0) { g.path.style.translate = "0 " + g.lift.x.toFixed(1) + "px"; g.lifted0 = Math.abs(g.lift.x) <= .3; }
    }
  }
  return wordmarks.length > 0;
}
function initXText() {
  $$("[data-xtext]").forEach(buildXText);
  if (wordmarks.length && !reduce) wake(wmTick);
}

/* ---------- glass light, magnetic buttons, card tilt ---------- */
const GLASS = ".topbar,.sidebar,.composer,.suggestion-card,.utility-card,.message-bubble,.thinking-popover,.history-suggestion,.onboarding-tip,.key-notice,.video-panel,.chat-action-menu";
let glassEls = [], magEls = [], rectCache = new Map(), rectsDirty = true, collectQueued = false;
const lightState = new Map();   // el -> { prox, rx: Spring, ry: Spring, tx: Spring, ty: Spring }
function collect() {
  collectQueued = false;
  glassEls = $$(GLASS); magEls = $$(".magnetic"); rectsDirty = true;
  lightState.forEach(function (_, el) { if (!el.isConnected) lightState.delete(el); });
  wake(uiTick);
}
function queueCollect() { if (!collectQueued) { collectQueued = true; requestAnimationFrame(collect); } }
function stateFor(el) {
  let s = lightState.get(el);
  if (!s) { s = { prox: 0, rx: new Spring(0, 130, 9), ry: new Spring(0, 130, 9), tx: new Spring(0, 200, 12), ty: new Spring(0, 200, 12), mx: -1, my: -1 }; lightState.set(el, s); }
  return s;
}
function uiTick(dt) {
  if (rectsDirty) {
    rectCache.clear();
    glassEls.forEach(function (el) { rectCache.set(el, el.getBoundingClientRect()); });
    magEls.forEach(function (el) { if (!rectCache.has(el)) rectCache.set(el, el.getBoundingClientRect()); });
    rectsDirty = false;
  }
  let busy = false;
  const px = pointer.x, py = pointer.y, can = pointer.inside && !pointer.touch;
  for (let i = 0; i < glassEls.length; i++) {
    const el = glassEls[i], r = rectCache.get(el);
    if (!r || !r.width) continue;
    const s = stateFor(el);
    const dx = px < r.left ? r.left - px : px > r.right ? px - r.right : 0;
    const dy = py < r.top ? r.top - py : py > r.bottom ? py - r.bottom : 0;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const target = can ? clamp(1 - dist / 140, 0, 1) : 0;
    const was = s.prox;
    s.prox += (target - s.prox) * Math.min(1, dt * 9);
    if (Math.abs(target - s.prox) < .004) s.prox = target;
    if (s.prox > 0 || was > 0) {
      const mx = clamp(px - r.left, -40, r.width + 40), my = clamp(py - r.top, -40, r.height + 40);
      el.style.setProperty("--mx", mx.toFixed(0) + "px"); el.style.setProperty("--my", my.toFixed(0) + "px");
      el.style.setProperty("--prox", s.prox.toFixed(3));
      if (s.prox !== target) busy = true;
    }
    if (el.classList.contains("suggestion-card")) {
      const inside = can && dist === 0;
      s.rx.t = inside ? -((py - r.top) / r.height - .5) * 9 : 0;
      s.ry.t = inside ? ((px - r.left) / r.width - .5) * 11 : 0;
      s.rx.step(dt); s.ry.step(dt);
      if (!s.rx.settled() || !s.ry.settled()) busy = true;
      el.style.setProperty("--rx", s.rx.x.toFixed(2) + "deg"); el.style.setProperty("--ry", s.ry.x.toFixed(2) + "deg");
    }
  }
  for (let i = 0; i < magEls.length; i++) {
    const el = magEls[i], r = rectCache.get(el) || el.getBoundingClientRect();
    if (!r.width) continue;
    const s = stateFor(el);
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const ddx = px - cx, ddy = py - cy, d = Math.sqrt(ddx * ddx + ddy * ddy), reach = r.width * .5 + 46;
    const pull = can && d < reach ? (1 - d / reach) : 0;
    s.tx.t = clamp(ddx * .34 * pull, -9, 9); s.ty.t = clamp(ddy * .34 * pull, -9, 9);
    s.tx.step(dt); s.ty.step(dt);
    if (!s.tx.settled() || !s.ty.settled()) busy = true;
    el.style.setProperty("--tx", s.tx.x.toFixed(2) + "px"); el.style.setProperty("--ty", s.ty.x.toFixed(2) + "px");
  }
  return busy || can;
}
function initGlassLight() {
  if (reduce) return;
  collect();
  new MutationObserver(queueCollect).observe(document.body, { childList: true, subtree: true });
  window.addEventListener("resize", function () { rectsDirty = true; wake(uiTick); }, { passive: true });
  document.addEventListener("scroll", function () { rectsDirty = true; if (pointer.inside) wake(uiTick); }, { passive: true, capture: true });
}

/* ---------- liquid lens: a glass pill that glides between options with squash & stretch ---------- */
function initLens(box) {
  const lens = document.createElement("span");
  lens.className = "lens";
  box.insertBefore(lens, box.firstChild);
  const sx = new Spring(0, 240, 17), sy = new Spring(0, 240, 17), sw = new Spring(0, 260, 20), sh = new Spring(0, 260, 20);
  let ready = false;
  function measure() {
    const a = box.querySelector(".active");
    if (!a || !a.offsetWidth) return null;
    return { x: a.offsetLeft, y: a.offsetTop, w: a.offsetWidth, h: a.offsetHeight };
  }
  function paint() {
    const vx = Math.abs(sx.v), vy = Math.abs(sy.v);
    const stretch = 1 + Math.min(.3, Math.max(vx, vy) / 2400), squash = 1 - Math.min(.14, Math.max(vx, vy) / 7000);
    const horiz = vx >= vy;
    lens.style.width = Math.max(0, sw.x) + "px"; lens.style.height = Math.max(0, sh.x) + "px";
    lens.style.transform = "translate(" + sx.x.toFixed(2) + "px," + sy.x.toFixed(2) + "px) scale(" + (horiz ? stretch : squash).toFixed(3) + "," + (horiz ? squash : stretch).toFixed(3) + ")";
  }
  function tick(dt) {
    sx.step(dt); sy.step(dt); sw.step(dt); sh.step(dt); paint();
    return !(sx.settled() && sy.settled() && sw.settled() && sh.settled());
  }
  function go(snap) {
    const m = measure();
    if (!m) { ready = false; lens.style.opacity = 0; return; }
    lens.style.opacity = 1;
    sx.t = m.x; sy.t = m.y; sw.t = m.w; sh.t = m.h;
    if (snap || !ready || reduce) { sx.snap(m.x); sy.snap(m.y); sw.snap(m.w); sh.snap(m.h); paint(); ready = true; return; }
    wake(tick);
  }
  new MutationObserver(function () { go(false); }).observe(box, { subtree: true, attributes: true, attributeFilter: ["class"] });
  if (window.ResizeObserver) new ResizeObserver(function () { go(true); }).observe(box);
  const det = box.closest("details");
  if (det) det.addEventListener("toggle", function () { requestAnimationFrame(function () { go(true); }); });
  window.addEventListener("resize", function () { go(true); });
  go(true);
  requestAnimationFrame(function () { go(true); });
}

function initUI() {
  $$("[data-lens]").forEach(initLens);
  const area = $("#composer-area");
  if (area && window.ResizeObserver) new ResizeObserver(function () { root.style.setProperty("--composer-h", Math.round(area.offsetHeight) + "px"); }).observe(area);
  const form = $("#composer-form"), send = $("#send-button");
  if (form && send) form.addEventListener("submit", function () { send.classList.remove("fired"); void send.offsetWidth; send.classList.add("fired"); if (api.pulse) api.pulse(1); setTimeout(function () { send.classList.remove("fired"); }, 800); }, true);
}

/* ---------- WebGL chrome stage: raw WebGL1, procedural studio reflections ---------- */
const ENV_GLSL = [
  "uniform float uTheme;",
  "float panel(vec3 d, vec3 L, float hx, float hy, float soft){",
  "  vec3 T = normalize(cross(vec3(0.0,1.0,0.0), L)); vec3 B = cross(L, T);",
  "  float z = dot(d, L); if (z <= 0.02) return 0.0;",
  "  float x = dot(d, T) / z, y = dot(d, B) / z;",
  "  return smoothstep(hx + soft, hx - soft, abs(x)) * smoothstep(hy + soft, hy - soft, abs(y));",
  "}",
  "vec3 envMap(vec3 d){",
  "  float up = d.y * 0.5 + 0.5;",
  "  vec3 dark = vec3(0.004,0.006,0.010) + vec3(0.015,0.025,0.04) * smoothstep(0.35,1.0,up);",
  "  vec3 lite = vec3(0.50,0.55,0.61) + vec3(0.25,0.27,0.30) * up;",
  "  vec3 c = mix(dark, lite, uTheme); float k = mix(1.0, 0.5, uTheme);",
  "  c += panel(d, normalize(vec3(-0.5,0.7,0.55)), 0.62,0.30,0.22) * vec3(0.92,0.97,1.0) * 3.4 * k;",
  "  c += panel(d, normalize(vec3(0.9,0.2,0.35)), 0.16,0.90,0.12) * vec3(0.70,0.85,1.0) * 2.6 * k;",
  "  c += panel(d, normalize(vec3(0.1,-0.8,0.6)), 0.90,0.20,0.30) * vec3(0.50,0.62,0.80) * 1.0 * k;",
  "  c += panel(d, normalize(vec3(-0.9,-0.1,-0.4)), 0.20,0.70,0.15) * vec3(0.80,0.90,1.0) * 1.8 * k;",
  "  c += panel(d, normalize(vec3(0.2,0.4,-0.9)), 0.80,0.35,0.25) * vec3(0.90,0.95,1.0) * 2.0 * k;",
  "  c += exp(-abs(d.y + 0.05) * 22.0) * vec3(0.5,0.62,0.8) * 0.5 * k;",
  "  return c;",
  "}"
].join("\n");
const FS_HEAD = "#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\n";
const SCULPT_VS = [
  "attribute vec3 aPos; attribute vec3 aNor;",
  "uniform mat4 uMVP; uniform mat4 uModel; uniform mat3 uRot; uniform float uTime; uniform float uWob;",
  "varying vec3 vN; varying vec3 vW;",
  "void main(){",
  "  vec3 f1 = vec3(2.3,1.7,2.9), f2 = vec3(-1.9,2.8,1.3);",
  "  float a = dot(aPos, f1) + uTime * 0.9, b = dot(aPos, f2) + uTime * 0.7;",
  "  vec3 p = aPos + aNor * (sin(a) * 0.5 + sin(b) * 0.5) * uWob;",
  "  vec3 g = (cos(a) * f1 + cos(b) * f2) * 0.5;",
  "  vec3 n = normalize(aNor - uWob * (g - dot(g, aNor) * aNor));",
  "  vW = (uModel * vec4(p, 1.0)).xyz; vN = uRot * n;",
  "  gl_Position = uMVP * vec4(p, 1.0);",
  "}"
].join("\n");
const SCULPT_FS = FS_HEAD + "varying vec3 vN; varying vec3 vW; uniform vec3 uCam; uniform float uEnv; uniform float uPulse; uniform float uDim; uniform float uAlpha;\n" + ENV_GLSL + "\n" + [
  "void main(){",
  "  vec3 N = normalize(vN); vec3 V = normalize(uCam - vW);",
  "  if (dot(N, V) < 0.0) N = -N;",
  "  vec3 R = reflect(-V, N);",
  "  float ca = cos(uEnv), sa = sin(uEnv); R = vec3(ca * R.x + sa * R.z, R.y, -sa * R.x + ca * R.z);",
  "  vec3 col = envMap(R);",
  "  float nv = clamp(dot(N, V), 0.0, 1.0);",
  "  col *= mix(0.78, 1.0, pow(1.0 - nv, 3.0)) * vec3(0.88, 0.94, 1.0);",
  "  col += vec3(0.04, 0.10, 0.20) * pow(1.0 - nv, 3.0) * (1.0 - uTheme * 0.8);",
  "  col *= 1.0 + uPulse * 0.4;",
  "  col = col / (1.0 + col * 0.55); col = pow(col, vec3(0.92)) * uDim;",
  "  gl_FragColor = vec4(col * uAlpha, uAlpha);",
  "}"].join("\n");

/* mat4 helpers (column-major) */
const M4 = {
  id: function () { return new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); },
  mul: function (a, b) { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; },
  persp: function (fov, asp, n, f) { const t = 1 / Math.tan(fov / 2), o = new Float32Array(16); o[0] = t / asp; o[5] = t; o[10] = (f + n) / (n - f); o[11] = -1; o[14] = 2 * f * n / (n - f); return o; },
  trans: function (x, y, z) { const o = M4.id(); o[12] = x; o[13] = y; o[14] = z; return o; },
  scale: function (s) { const o = M4.id(); o[0] = o[5] = o[10] = s; return o; },
  rx: function (a) { const o = M4.id(), c = Math.cos(a), s = Math.sin(a); o[5] = c; o[6] = s; o[9] = -s; o[10] = c; return o; },
  ry: function (a) { const o = M4.id(), c = Math.cos(a), s = Math.sin(a); o[0] = c; o[2] = -s; o[8] = s; o[10] = c; return o; },
  rz: function (a) { const o = M4.id(), c = Math.cos(a), s = Math.sin(a); o[0] = c; o[1] = s; o[4] = -s; o[5] = c; return o; }
};
const v3 = {
  sub: function (a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; },
  cross: function (a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; },
  dot: function (a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; },
  len: function (a) { return Math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]); },
  norm: function (a) { const l = v3.len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
};

/* parametric surface -> interleaved position+normal mesh */
function gridMesh(nu, nv, pos, center, fallback, eps) {
  const e = eps || 1e-3, V = new Float32Array((nu + 1) * (nv + 1) * 6), I = new Uint16Array(nu * nv * 6);
  let o = 0;
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
    const u = i / nu, v = j / nv, p = pos(u, v);
    let n = v3.cross(v3.sub(pos(u + e, v), pos(u - e, v)), v3.sub(pos(u, v + e), pos(u, v - e)));
    if (v3.len(n) < 1e-9) n = fallback(u); else n = v3.norm(n);
    if (v3.dot(n, v3.sub(p, center(u))) < 0 && v3.len(v3.sub(p, center(u))) > 1e-4) n = [-n[0], -n[1], -n[2]];
    V[o++] = p[0]; V[o++] = p[1]; V[o++] = p[2]; V[o++] = n[0]; V[o++] = n[1]; V[o++] = n[2];
  }
  let k = 0;
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
    const a = i * (nv + 1) + j, b = a + nv + 1;
    I[k++] = a; I[k++] = b; I[k++] = a + 1; I[k++] = a + 1; I[k++] = b; I[k++] = b + 1;
  }
  return { V: V, I: I };
}
function ribbonMesh() {
  const a = .38, b = .15, TW = 1.5;
  function C(u) { const t = u * Math.PI * 2, R = 1 + .12 * Math.sin(3 * t + 1); return [R * Math.cos(t), R * Math.sin(t), .3 * Math.sin(2 * t + .5)]; }
  function pos(u, v) {
    const c = C(u), c2 = C(u + 1e-3), c1 = C(u - 1e-3), T = v3.norm(v3.sub(c2, c1));
    const up = [0, 0, 1], d = v3.dot(up, T), Bv = v3.norm([up[0] - d * T[0], up[1] - d * T[1], up[2] - d * T[2]]), Nv = v3.cross(Bv, T);
    const ph = TW * u * Math.PI * 2, s = v * Math.PI * 2, x = a * Math.cos(s), y = b * Math.sin(s);
    const ox = x * Math.cos(ph) - y * Math.sin(ph), oy = x * Math.sin(ph) + y * Math.cos(ph);
    return [c[0] + Nv[0] * ox + Bv[0] * oy, c[1] + Nv[1] * ox + Bv[1] * oy, c[2] + Nv[2] * ox + Bv[2] * oy];
  }
  return gridMesh(240, 56, pos, C, function () { return [0, 0, 1]; });
}
function tubeMesh() {
  const P = [[2.1, -2.7, 0], [1.6, -1.4, .4], [1.0, -.2, .7], [.1, .5, .35], [-.65, .4, -.1], [-1.0, -.2, -.45], [-1.05, -.65, -.5], [-1.0, -1.5, -.4], [-.9, -2.5, -.3], [-.85, -3.6, -.3]];
  function cr(p0, p1, p2, p3, t) { const t2 = t * t, t3 = t2 * t; return [0, 1, 2].map(function (k) { return .5 * ((2 * p1[k]) + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3); }); }
  function S(s) { s = clamp(s, 0, 1); const f = s * (P.length - 1), i = Math.min(P.length - 2, Math.floor(f)), t = f - i; return cr(P[Math.max(0, i - 1)], P[i], P[i + 1], P[Math.min(P.length - 1, i + 2)], t); }
  function R(s) {
    let r = .25 - .06 * Math.sin(Math.PI * s * .95) + .15 * Math.exp(-Math.pow((s - .8) / .06, 2)) + .045 * Math.exp(-Math.pow((s - .42) / .05, 2)) + .03 * Math.exp(-Math.pow((s - .66) / .05, 2));
    if (s > .955) { const q = (s - .955) / .045; r *= Math.sqrt(Math.max(0, 1 - q * q)); }
    return r;
  }
  const N = 1400, fr = [];
  let n0 = [0, 0, 1], prevT = null;
  for (let i = 0; i <= N; i++) {
    const s = i / N, T = v3.norm(v3.sub(S(s + 1e-3), S(s - 1e-3)));
    if (prevT) { const d = v3.dot(n0, T); n0 = v3.norm([n0[0] - d * T[0], n0[1] - d * T[1], n0[2] - d * T[2]]); }
    else { const d = v3.dot(n0, T); n0 = v3.norm([n0[0] - d * T[0], n0[1] - d * T[1], n0[2] - d * T[2]]); }
    prevT = T; fr.push({ c: S(s), n: n0, b: v3.cross(T, n0), r: R(s), t: T });
  }
  function F(u) { const f = clamp(u, 0, 1) * N, i = Math.min(N - 1, Math.floor(f)), t = f - i, A = fr[i], B = fr[i + 1]; return { c: [0, 1, 2].map(function (k) { return lerp(A.c[k], B.c[k], t); }), n: A.n, b: A.b, r: lerp(A.r, B.r, t) }; }
  function pos(u, v) { const f = F(u), a = v * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a); return [f.c[0] + f.r * (ca * f.n[0] + sa * f.b[0]), f.c[1] + f.r * (ca * f.n[1] + sa * f.b[1]), f.c[2] + f.r * (ca * f.n[2] + sa * f.b[2])]; }
  return gridMesh(300, 48, pos, function (u) { return F(u).c; }, function (u) { return fr[Math.round(clamp(u, 0, 1) * N)].t; }, .004);
}

function compileGL(gl, vs, fs) {
  function sh(type, src) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn("[vyoion] shader:", gl.getShaderInfoLog(s)); return null; } return s; }
  const a = sh(gl.VERTEX_SHADER, vs), b = sh(gl.FRAGMENT_SHADER, fs);
  if (!a || !b) return null;
  const p = gl.createProgram(); gl.attachShader(p, a); gl.attachShader(p, b); gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.warn("[vyoion] link:", gl.getProgramInfoLog(p)); return null; }
  return p;
}
function uploadMesh(gl, m) {
  const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, m.V, gl.STATIC_DRAW);
  const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.I, gl.STATIC_DRAW);
  return { vb: vb, ib: ib, n: m.I.length };
}

const stage = (function () {
  const canvas = $("#stage");
  if (!canvas) return null;
  const gl = canvas.getContext("webgl", { antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: "high-performance" }) || canvas.getContext("experimental-webgl");
  const prog = gl ? compileGL(gl, SCULPT_VS, SCULPT_FS) : null;
  if (!prog) { root.classList.add("no-webgl"); return null; }
  const U = {};
  ["uMVP", "uModel", "uRot", "uTime", "uWob", "uCam", "uEnv", "uPulse", "uDim", "uAlpha", "uTheme"].forEach(function (n) { U[n] = gl.getUniformLocation(prog, n); });
  const aPos = gl.getAttribLocation(prog, "aPos"), aNor = gl.getAttribLocation(prog, "aNor");
  const meshes = [uploadMesh(gl, ribbonMesh()), uploadMesh(gl, tubeMesh())];
  const CAM = 9, H = CAM * Math.tan(14 * Math.PI / 180);
  const POSES = {
    home:  [{ x: -.86, y: .8, rx: 1.0, ry: .35, rz: .5, s: 1.0, dim: 1 },   { x: .78, y: -.62, rx: .15, ry: -.45, rz: -.1, s: .8, dim: 1 }],
    chat:  [{ x: -.98, y: .98, rx: .9, ry: .4, rz: .7, s: 1.0, dim: .62 },   { x: .62, y: -.45, rx: .2, ry: -.5, rz: -.2, s: .85, dim: .62 }],
    voice: [{ x: -.95, y: .55, rx: 1.2, ry: .5, rz: 1.0, s: .95, dim: .8 },  { x: .7, y: -.25, rx: .3, ry: -.7, rz: -.3, s: .85, dim: .8 }],
    intro: [{ x: -.32, y: .12, rx: .75, ry: .15, rz: .15, s: 1.55, dim: 1 }, { x: .3, y: -.1, rx: .05, ry: -.3, rz: .1, s: 1.3, dim: 1 }]
  };
  const KEYS = ["x", "y", "rx", "ry", "rz", "s", "dim"];
  const sp = [0, 1].map(function (i) { const o = {}; KEYS.forEach(function (k) { o[k] = new Spring(POSES.intro[i][k], 26, 6.2); }); return o; });
  const pulse = new Spring(0, 150, 7), level = new Spring(0, 90, 12), think = new Spring(0, 40, 9), theme = new Spring(0, 55, 13), alpha = new Spring(0, 30, 10), par = new Spring(0, 30, 8), par2 = new Spring(0, 30, 8);
  let w = 1, h = 1, t = 0, acc = 0, pose = "intro", lastNx = 0, lastNy = 0, activeUntil = 0, ema = .016, slow = 0, dead = false, drawn = false, dpr = 1;
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, root.classList.contains("lite") ? 1 : 1.75);
    w = Math.max(2, Math.round(window.innerWidth * dpr)); h = Math.max(2, Math.round(window.innerHeight * dpr));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    needs = true;
  }
  let needs = true;
  function setPose(name, snap) {
    pose = name;
    const p = POSES[name] || POSES.home;
    sp.forEach(function (o, i) { KEYS.forEach(function (k) { o[k].t = p[i][k]; if (snap || reduce) o[k].snap(p[i][k]); }); });
    needs = true; wake(tick);
  }
  function draw() {
    gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST); gl.useProgram(prog);
    const asp = w / h, Wd = H * asp, narrow = clamp(asp / 1.5, .55, 1), base = Math.sqrt(narrow);
    const vp = M4.mul(M4.persp(28 * Math.PI / 180, asp, 1, 40), M4.trans(0, 0, -CAM));
    const wob = .011 + Math.abs(pulse.x) * .045 + think.x * .014 * (1 + .5 * Math.sin(t * 3)) + level.x * .05;
    gl.uniform3f(U.uCam, 0, 0, CAM); gl.uniform1f(U.uTime, t); gl.uniform1f(U.uWob, wob);
    gl.uniform1f(U.uTheme, clamp(theme.x, 0, 1)); gl.uniform1f(U.uPulse, Math.max(0, pulse.x) + level.x * .6);
    gl.uniform1f(U.uAlpha, clamp(alpha.x, 0, 1)); gl.uniform1f(U.uEnv, t * .05 + pointer.nx * .35);
    meshes.forEach(function (m, i) {
      const s = sp[i], dir = i ? -1 : 1;
      const drift = Math.sin(t * .23 + i * 2) * .05;
      const R = M4.mul(M4.rz(s.rz.x + drift), M4.mul(M4.ry(s.ry.x + par.x * .16 * dir + Math.sin(t * .17 + i) * .04), M4.rx(s.rx.x + par2.x * .1 * dir)));
      const sc = s.s.x * base * (1 + pulse.x * .035 + level.x * .06);
      const model = M4.mul(M4.trans(s.x.x * Wd, s.y.x * H, 0), M4.mul(R, M4.scale(sc)));
      gl.uniformMatrix4fv(U.uMVP, false, M4.mul(vp, model)); gl.uniformMatrix4fv(U.uModel, false, model);
      gl.uniformMatrix3fv(U.uRot, false, new Float32Array([R[0], R[1], R[2], R[4], R[5], R[6], R[8], R[9], R[10]]));
      gl.uniform1f(U.uDim, clamp(s.dim.x, 0, 1.2));
      gl.bindBuffer(gl.ARRAY_BUFFER, m.vb); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.ib);
      gl.enableVertexAttribArray(aPos); gl.vertexAttribPointer(aPos, 3, gl.FLOAT, false, 24, 0);
      gl.enableVertexAttribArray(aNor); gl.vertexAttribPointer(aNor, 3, gl.FLOAT, false, 24, 12);
      gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0);
    });
    if (!drawn) { drawn = true; canvas.classList.add("live"); }
  }
  function tick(dt, now) {
    if (dead) return false;
    t += dt;
    let moving = false;
    sp.forEach(function (o) { KEYS.forEach(function (k) { o[k].step(dt); if (!o[k].settled()) moving = true; }); });
    [pulse, level, think, theme, alpha, par, par2].forEach(function (s) { s.step(dt); if (!s.settled()) moving = true; });
    par.t = pointer.nx; par2.t = pointer.ny;
    if (Math.abs(pointer.nx - lastNx) + Math.abs(pointer.ny - lastNy) > .002) { activeUntil = now + 1400; lastNx = pointer.nx; lastNy = pointer.ny; }
    const active = moving || now < activeUntil || think.t > .5 || level.x > .01;
    if (reduce) { if (!needs && !moving) return true; }
    else if (!active) { acc += dt; if (acc < .034 && !needs) return true; }
    acc = 0; needs = false;
    draw();
    if (active) { ema += (dt - ema) * .04; if (ema > .034) { if (++slow > 160 && !root.classList.contains("lite")) { root.classList.add("lite"); resize(); } } else slow = Math.max(0, slow - 2); }
    return true;
  }
  canvas.addEventListener("webglcontextlost", function (e) { e.preventDefault(); dead = true; canvas.classList.remove("live"); root.classList.add("no-webgl"); });
  window.addEventListener("resize", resize);
  resize(); alpha.t = 1; if (reduce) alpha.snap(1);
  setPose("intro", true);
  wake(tick);
  return {
    pose: function (n) { if (n !== pose) setPose(n, false); },
    getPose: function () { return pose; },
    theme: function (light) { theme.t = light ? 1 : 0; if (reduce) theme.snap(theme.t); needs = true; wake(tick); },
    pulse: function (a) { pulse.v += 9 * (a || 1); wake(tick); },
    think: function (on) { think.t = on ? 1 : 0; wake(tick); },
    level: function (l) { level.t = clamp(l || 0, 0, .9); wake(tick); }
  };
})();

/* ---------- voice orb: liquid chrome blob, reacts to audio level ---------- */
let orbLevel = 0;
function initOrb(canvas) {
  if (!canvas) return false;
  const gl = canvas.getContext("webgl", { antialias: true, alpha: true, premultipliedAlpha: true });
  const prog = gl ? compileGL(gl, SCULPT_VS, SCULPT_FS) : null;
  if (!prog) return false;
  const U = {};
  ["uMVP", "uModel", "uRot", "uTime", "uWob", "uCam", "uEnv", "uPulse", "uDim", "uAlpha", "uTheme"].forEach(function (n) { U[n] = gl.getUniformLocation(prog, n); });
  const aPos = gl.getAttribLocation(prog, "aPos"), aNor = gl.getAttribLocation(prog, "aNor");
  const mesh = uploadMesh(gl, gridMesh(110, 70, function (u, v) {
    const th = u * Math.PI * 2, ph = clamp(v, 0, 1) * Math.PI;
    return [.82 * Math.sin(ph) * Math.cos(th), .82 * Math.cos(ph), .82 * Math.sin(ph) * Math.sin(th)];
  }, function () { return [0, 0, 0]; }, function () { return [0, 1, 0]; }));
  const lvl = new Spring(0, 55, 13), rotY = new Spring(0, 40, 9), rotX = new Spring(0, 40, 9);
  let t = 0, theme = 0;
  function tick(dt) {
    const ws = $("#workspace");
    if (!canvas.isConnected) return false;
    if (!ws || !ws.classList.contains("mode-voice") || !canvas.clientWidth) return true;
    t += dt; lvl.t = Math.min(Math.max(orbLevel, 0), 1) * .6; lvl.step(dt);
    rotY.t = pointer.nx * .5; rotX.t = pointer.ny * .3; rotY.step(dt); rotX.step(dt);
    theme += ((root.getAttribute("data-theme") === "light" ? 1 : 0) - theme) * Math.min(1, dt * 4);
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75), w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.useProgram(prog);
    const CAMZ = 4.7, R = M4.mul(M4.ry(t * .22 + rotY.x), M4.rx(rotX.x + .25));
    const model = M4.mul(M4.id(), M4.mul(R, M4.scale(1 + lvl.x * .07)));
    const mvp = M4.mul(M4.persp(30 * Math.PI / 180, w / h, 1, 20), M4.mul(M4.trans(0, 0, -CAMZ), model));
    gl.uniformMatrix4fv(U.uMVP, false, mvp); gl.uniformMatrix4fv(U.uModel, false, model);
    gl.uniformMatrix3fv(U.uRot, false, new Float32Array([R[0], R[1], R[2], R[4], R[5], R[6], R[8], R[9], R[10]]));
    gl.uniform3f(U.uCam, 0, 0, CAMZ); gl.uniform1f(U.uTime, t * (1.4 + lvl.x * 2)); gl.uniform1f(U.uWob, .05 + lvl.x * .17);
    gl.uniform1f(U.uTheme, theme); gl.uniform1f(U.uPulse, lvl.x * .5); gl.uniform1f(U.uDim, 1); gl.uniform1f(U.uAlpha, 1); gl.uniform1f(U.uEnv, t * .12 + pointer.nx * .6);
    gl.bindBuffer(gl.ARRAY_BUFFER, mesh.vb); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh.ib);
    gl.enableVertexAttribArray(aPos); gl.vertexAttribPointer(aPos, 3, gl.FLOAT, false, 24, 0);
    gl.enableVertexAttribArray(aNor); gl.vertexAttribPointer(aNor, 3, gl.FLOAT, false, 24, 12);
    gl.drawElements(gl.TRIANGLES, mesh.n, gl.UNSIGNED_SHORT, 0);
    return true;
  }
  wake(tick);
  return true;
}

/* ---------- intro, theme reveal, observers, public API ---------- */
const api = { ready: true };
function syncPose() {
  if (!stage || root.classList.contains("is-intro")) return;
  const ws = $("#workspace");
  if (!ws) return;
  stage.pose(ws.classList.contains("mode-voice") ? "voice" : (ws.classList.contains("has-messages") || ws.classList.contains("mode-video")) ? "chat" : "home");
}
api.pulse = function (a) { if (stage) stage.pulse(a); };
api.level = function (l) { orbLevel = l || 0; if (stage) stage.level(l * .8); };
api.orb = function (canvas) { return initOrb(canvas); };

api.themeSwitch = function (apply, ev, theme) {
  if (!document.startViewTransition || reduce) { apply(); return; }
  let x = window.innerWidth / 2, y = 0;
  const btn = $("#theme-toggle");
  if (ev && ev.detail > 0 && ev.clientX) { x = ev.clientX; y = ev.clientY; }
  else if (btn) { const r = btn.getBoundingClientRect(); x = r.left + r.width / 2; y = r.top + r.height / 2; }
  const rad = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
  let vt;
  try { vt = document.startViewTransition(apply); } catch (_) { apply(); return; }
  vt.ready.then(function () {
    root.animate({ clipPath: ["circle(0px at " + x + "px " + y + "px)", "circle(" + rad + "px at " + x + "px " + y + "px)"] },
      { duration: 1000, easing: "cubic-bezier(.22,1,.36,1)", pseudoElement: "::view-transition-new(root)" });
  }).catch(function () {});
};

api.intro = function (done) {
  const ov = $("#launch-intro"), shell = $(".app-shell");
  let finished = false;
  function end() {
    if (finished) return; finished = true;
    if (ov) ov.remove();
    if (shell) shell.inert = false;
    root.classList.remove("is-intro");
    syncPose();
    if (done) done();
  }
  if (!ov || reduce) { end(); return; }
  if (shell) shell.inert = true;
  setTimeout(function () { ov.classList.add("show-sub"); }, 500);
  let flipped = false;
  function flip() {
    if (flipped) return; flipped = true;
    window.removeEventListener("keydown", flip); ov.removeEventListener("pointerdown", flip);
    const src = $(".launch-wordmark .xtext", ov), dst = $(".welcome-wordmark");
    const sub = $(".launch-wordmark small", ov);
    if (sub) { sub.style.transition = "opacity .4s"; sub.style.opacity = 0; }
    const dst0 = $(".welcome-wordmark");
    if (dst0) { dst0.style.visibility = "hidden"; dst0.classList.add("noanim"); }
    root.classList.remove("is-intro");
    if (stage) stage.pose("home");
    syncPose();
    const a = src && src.getBoundingClientRect(), b = dst && dst.getBoundingClientRect();
    if (!a || !b || !a.width || !b.width || !src.animate) { ov.classList.add("leaving"); setTimeout(end, 700); return; }
    const s = b.width / a.width;
    const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
    src.style.transformOrigin = "50% 50%";
    const an = src.animate([{ transform: "none" }, { transform: "translate(" + dx + "px," + dy + "px) scale(" + s + ")" }], { duration: 1100, easing: "cubic-bezier(.65,0,.2,1)", fill: "forwards" });
    an.onfinish = function () { dst.style.visibility = ""; ov.classList.add("leaving"); setTimeout(end, 120); };
    an.oncancel = end;
  }
  window.addEventListener("keydown", flip); ov.addEventListener("pointerdown", flip);
  setTimeout(flip, 2700);
};

function observe(sel, opts, fn) { const n = $(sel); if (n) new MutationObserver(fn).observe(n, opts); }
function init() {
  initXText(); initGlassLight(); initUI();
  observe("#workspace", { attributes: true, attributeFilter: ["class"] }, syncPose);
  observe("#composer-area", { attributes: true, attributeFilter: ["class"] }, function () { if (stage) stage.think($("#composer-area").classList.contains("is-busy")); });
  const themeSync = function () { if (stage) stage.theme(root.getAttribute("data-theme") === "light"); };
  new MutationObserver(themeSync).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
  observe("#mic-toggle", { attributes: true, attributeFilter: ["class"] }, function () { if (stage) stage.pulse(.8); });
  themeSync();
}
window.VyoionFX = api;
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();


})();
