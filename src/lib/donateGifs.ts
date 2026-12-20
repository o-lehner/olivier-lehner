// Tenor gifs used by the donate modal (downloaded into /public/donate — no hotlinking).
// Animated items are kept as GIF when small, otherwise Tenor's MP4 rendition (looped muted <video>);
// Tenor serves single-frame MP4 previews for some items, those stay GIF so they really animate.

export type DonateGif = {
  src: string;
  kind: "video" | "img";
  w: number;
  h: number;
};

/** Shocked / confused / side-eye reactions floating around the modal while choosing a payment method. */
export const HYPE_GIFS: DonateGif[] = [
  { src: "/donate/hype-confused-cat.gif", kind: "img", w: 498, h: 388 },
  { src: "/donate/hype-shocked.gif", kind: "img", w: 189, h: 189 },
  { src: "/donate/hype-side-eye-whales.gif", kind: "img", w: 116, h: 128 },
  { src: "/donate/hype-zuh-cat.mp4", kind: "video", w: 128, h: 128 },
  { src: "/donate/hype-sad-hamster.mp4", kind: "video", w: 240, h: 238 },
  { src: "/donate/hype-attention-cat.mp4", kind: "video", w: 282, h: 498 },
  { src: "/donate/hype-shocked-baby.mp4", kind: "video", w: 498, h: 498 },
  { src: "/donate/hype-shocked-face.gif", kind: "img", w: 480, h: 360 },
  { src: "/donate/hype-almost-there.mp4", kind: "video", w: 220, h: 152 },
];

/** Left without donating: the page turns grey and these take over the screen. */
export const SAD_GIFS: DonateGif[] = [
  { src: "/donate/sad-bruh-sad-cat.mp4", kind: "video", w: 498, h: 498 },
  { src: "/donate/sad-sad-cat-omg.mp4", kind: "video", w: 302, h: 498 },
  { src: "/donate/sad-sad-bruh-oof.mp4", kind: "video", w: 96, h: 92 },
  { src: "/donate/sad-sad-meme.gif", kind: "img", w: 498, h: 440 },
  { src: "/donate/sad-ronaldo-sad.mp4", kind: "video", w: 496, h: 480 },
  { src: "/donate/sad-sad-cat-2.gif", kind: "img", w: 322, h: 498 },
  { src: "/donate/sad-cat-ok-yes.gif", kind: "img", w: 498, h: 498 },
  { src: "/donate/sad-sad-gatos.gif", kind: "img", w: 498, h: 498 },
];

/** Donated: the thank-you screen celebrates with these. */
export const HAPPY_GIFS: DonateGif[] = [
  { src: "/donate/happy-yes-hell-yeah.mp4", kind: "video", w: 498, h: 464 },
  { src: "/donate/happy-m.mp4", kind: "video", w: 498, h: 226 },
  { src: "/donate/happy-minions.mp4", kind: "video", w: 640, h: 342 },
  { src: "/donate/happy-srgod-dance.mp4", kind: "video", w: 360, h: 480 },
  { src: "/donate/happy-cat-dance.mp4", kind: "video", w: 200, h: 200 },
  { src: "/donate/happy-khoc.mp4", kind: "video", w: 166, h: 162 },
  { src: "/donate/happy-moula.gif", kind: "img", w: 220, h: 275 },
  { src: "/donate/happy-money-bands.gif", kind: "img", w: 340, h: 316 },
  { src: "/donate/happy-rich-pooh.gif", kind: "img", w: 136, h: 126 },
  { src: "/donate/happy-ai-dog-money.mp4", kind: "video", w: 270, h: 480 },
  { src: "/donate/happy-ai-dog-dance.mp4", kind: "video", w: 488, h: 498 },
  { src: "/donate/happy-happy-dance.mp4", kind: "video", w: 408, h: 306 },
];
