# Oscars interface verification

Compared the [Worm reference](https://www.worm.wtf/oscars) and the local `/oscars` route in the in-app browser at 1280 × 760 and 390 × 844 CSS pixels.

- The desktop hero, timeline, and predictions heading align with the reference. The mobile hero is within one CSS pixel in height and the bottom navigation uses the same dimensions.
- The Best Picture rankings, acting cards, nomination cut lines, craft table and historical results use the reference layout. The wordmarks, typography and available contender images are served locally.
- The first comparison found different mobile title line heights, inconsistent thumbnail dimensions and extra spacing around the chart. The final comparison confirmed the corrected title, square thumbnails and chart layout.
- Tested the local search, mobile menu and theme, sign-in preview, AI setup tabs, chart inspection, five history views and FAQ. The desktop interaction check reported no browser errors or horizontal overflow.
- Odds use a local snapshot. Trading and sign-in stay in the live product. The AI setup video links to Worm, and the footer uses its original marks without the live decorative animation.

final result: passed
