# PiscoCocktail.nl redesign - handover package

Read the handover doc first: https://claude.ai/artifact/NoYf3ZbMmR3qrcd6XnyuJf
Design canvas: https://claude.ai/artifact/8tt3NULeChZHPUC3y8aXtk

- design/      Source of each design board (.dc.html: HTML with inline styles; data in the script's renderVals()).
               `/_blob/<id>` URLs in these files point to the files in assets/ (logo, cloth, chakana tile).
               {{holes}}, <sc-for> and <sc-if> are template syntax of the design tool.
- assets/      logo.png / logo-white.png (from screenshots; replace with original SVG), cloth-strip.jpg,
               cloth-runner.jpg (seamless horizontal tiles), chakana-tile.svg (button pattern),
               peru-outline.svg (hero background), icons.svg (10 custom icons as <symbol>s).
- screenshots/ Full-page renders of the designs (local render; fonts and images as in the design).

Blob id map:
  63f0a14748e488006a1e97081e474162 = assets/logo.png
  4116eb2b239c5d3761c517e45473cacd = assets/logo-white.png
  abd4b61a6c11ddd7f2cd664038f824e8 = assets/cloth-runner.jpg
  41d086e458205c21f96ba38909df72f7 = assets/cloth-strip.jpg
  5ebfbb263f5c00746e8459d08530c6f3 = assets/chakana-tile.svg
