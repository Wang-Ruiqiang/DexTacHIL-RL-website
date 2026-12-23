/* Everything that is likely to change after the page goes online lives here.
   Empty strings hide the matching element, so nothing has to be removed from index.html. */
window.SITE_CONFIG = {
  authors: [
    { name: "Ruiqiang Wang", url: "https://www.ic.is.tohoku.ac.jp/members/", mark: "1" },
    { name: "Fucai Zhu", url: "https://www.ic.is.tohoku.ac.jp/members/", mark: "1" },
    { name: "Yanhou Lai", url: "https://www.linkedin.com/in/laiyanhou/", mark: "1" },
    { name: "Koichi Hashimoto", url: "https://www.ic.is.tohoku.ac.jp/professor/en/", mark: "1" }
  ],
  affiliations: [
    { mark: "1", name: "Tohoku University" }
  ],

  /* Shown under the authors, e.g. "IEEE Robotics and Automation Letters (RA-L), 2027". Empty hides it. */
  status: "",

  /* Resource buttons. A button is shown only when its link is not empty. */
  links: {
    paper: "https://arxiv.org/abs/2612.05756",
    code: "",             /* put the repository URL here once the code is public */
    video: "#video",      /* the full video further down this page */
    bibtex: "#citation"
  },

  /* While links.code is empty, show a greyed-out "Code · coming soon" button. */
  codeComingSoon: true,

  /* Link in the footer to the repository of this website. */
  websiteSource: "https://github.com/Wang-Ruiqiang/DexTacHIL-RL-website",

  arxivId: "2612.05756",

  bibtex: `@misc{wang2026dextachilrl,
  title = {{DexTacHIL-RL: Task-Constrained Human Intervention for Visuo-Tactile Dexterous Reinforcement Learning}},
  author = {Wang, Ruiqiang and Zhu, Fucai and Lai, Yanhou and Hashimoto, Koichi},
  year = {2026},
  eprint = {2612.05756},
  archivePrefix = {arXiv},
  primaryClass = {cs.RO},
  url = {https://arxiv.org/abs/2612.05756}
}`
};
