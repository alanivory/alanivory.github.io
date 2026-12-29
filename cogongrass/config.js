// =============================================================================
// Everything you are likely to change lives here or in theme.css.
//   config.js   names, wording, credits, logos, links, map colours
//   theme.css   page colours and font
// =============================================================================

export default {
  title: 'Cogongrass Biodiversity Scenario Explorer',
  homeLink: { text: 'alanivory.org', url: 'https://alanivory.org' },
  startCover: 90,            // % cogongrass cover shown when the page opens

  // Logos appear in the footer. Add one only after the organization agrees:
  //   { src: 'logos/uf.svg', alt: 'University of Florida', url: 'https://ufl.edu' }
  logos: [],

  // Shown in the credits and on the PDF when it is not empty, for example a
  // disclaimer that USGS asks for.
  agencyNotice: '',

  paperStatus: 'These results come from a manuscript in review and may change.',
  citation: 'Ivory AA II, Wonkka CL, Akpejeluh P, Roberts CP, Brock KM, Silva CA, Weidig NC, Donovan VM. Invader cover predicts plant diversity loss in southeastern United States forests. Manuscript in review.',
  authors: 'Alan A. Ivory II, Carissa L. Wonkka, Paul Akpejeluh, Caleb P. Roberts, Kody M. Brock, Carlos A. Silva, Noah C. Weidig and Victoria M. Donovan',
  funding: 'Funding was provided by a USDA NIFA AFRI grant (2023-67019-39723), USDA National Institute of Food and Agriculture McIntire-Stennis project 7003959, the University of Florida Institute of Food and Agricultural Sciences, the Gulf Research Program of the National Academies of Sciences, Engineering, and Medicine, and the Arkansas Game and Fish Commission through cooperative agreement 1434-04HQRU1567.',
  disclaimer: 'Any use of trade, firm, or product names is for descriptive purposes only and does not imply endorsement by the U.S. Government. The content is solely the responsibility of the authors and does not necessarily represent the official views of the Gulf Research Program of the National Academies of Sciences, Engineering, and Medicine.',

  // Early detection and rapid response message
  actionTitle: 'Low cover is not a safe zone',
  actionText: 'Diversity changes little until cover reaches about 80%, but the mix of plant species shifts as cogongrass spreads, well before diversity drops. Find small patches early and treat them quickly (early detection and rapid response).',
  actionLink: { text: 'UF/IFAS guide to controlling cogongrass in southern forests', url: 'https://ask.ifas.ufl.edu/publication/FR411' },

  // Map classes. "breaks" are the upper limits of loss, from small to large.
  // Values between -even and +even count as little or no change.
  classes: {
    pct: { even: 2,    breaks: [10, 15, 20, 25] },          // % of baseline
    abs: { even: 0.04, breaks: [0.2, 0.35, 0.45, 0.55] },   // Shannon units
  },
  colors: {
    gain: '#2f7fb8',
    even: '#c3c0b8',
    loss: ['#e59a55', '#cf7228', '#ad5210', '#833a08', '#552203'],
  },

  basemap: 'https://tiles.openfreemap.org/styles/positron',
  geocoder: 'https://nominatim.openstreetmap.org/search',
};
