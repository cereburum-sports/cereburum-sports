import { faqsById } from '@/data/buyerFaqs';

export const catalogPages = [
  {
    slug: 'cricket-nets',
    filterGroup: 'Cricket',
    title: 'Cricket Nets — Practice, Arena and Rooftop',
    h1: 'Cricket nets — practice, arena and rooftop',
    description: 'Cricket practice, arena and rooftop nets manufactured in Sialkot. Standard panels and custom sizes, supplied and installed across Pakistan.',
    lede: [
      'Cereburum Sports manufactures cricket nets in Sialkot and installs them across Pakistan where it is practical to do so. Standard panels and custom sizes are available.',
    ],
    sections: [
      {
        heading: 'Practice nets, arenas and rooftops',
        paragraphs: [
          'A 100 ft by 10 ft practice panel and a full arena are different jobs. Arena projects already on this site include Nowshera at 90 ft by 60 ft and Mirpur at 100 ft by 65 ft. Rooftop cages are quoted separately.',
        ],
        links: [
          { href: '/works/cricket-arena-nowshera', label: 'Nowshera arena' },
          { href: '/works/cricket-arena-mirpur', label: 'Mirpur arena' },
          { href: '/guides/rooftop-cricket-practice-net', label: 'Rooftop practice nets' },
        ],
      },
    ],
    faqs: faqsById('manufacture', 'cost', 'material'),
    priceRows: [
      { id: 'practicePanel', label: '100×10 practice panel' },
      { id: 'parachute24Panel', label: 'Parachute 24, 100×10 ft, net only' },
      { id: 'parachute36Panel', label: 'Parachute 36, 100×10 ft, net only' },
    ],
  },
  {
    slug: 'football-goal-nets',
    filterGroup: 'Football',
    title: 'Football Goal Net Manufacturer in Pakistan',
    h1: 'Football goal nets manufactured in Sialkot',
    description: 'Football goal nets manufactured in Sialkot. Nylon, parachute and polypropylene grades, standard goals and custom sizes, supplied across Pakistan.',
    lede: [
      'Cereburum Sports manufactures football goal nets in Sialkot. Choose from nylon, parachute and polypropylene grades in standard goal sizes or request a custom size.',
    ],
    sections: [
      {
        heading: 'Standard goals and custom sizes',
        paragraphs: [
          'Each football grade lists its mesh and whether the size can be changed. Nylon 105 is described on its product page as handmade knotted construction with a 3 inch mesh. Installation and delivery are available across Pakistan where it is practical.',
        ],
        links: [{ href: '/products/nylon-105', label: 'Nylon 105' }, { href: '/products/custom', label: 'Custom sizes' }],
      },
    ],
    faqs: faqsById('manufacture', 'range', 'cities'),
    // TODO(owner): standard goal sizes you stock, and a starting pair price if you want one published.
    priceRows: [{ id: 'footballPair', label: 'Football goal net pair' }],
  },
  {
    slug: 'court-nets',
    // TODO(owner): volleyball, tennis — add products only if you sell them.
    filterGroup: 'Badminton',
    title: 'Court and Badminton Nets in Pakistan',
    h1: 'Court and badminton nets',
    description: 'Badminton and court nets manufactured in Sialkot by Cereburum Sports, with custom sizes for multi-sport spaces.',
    lede: [
      'The court nets in this catalog are badminton nets, made in Sialkot. Tell us the court size and whether the space is used for more than one sport.',
    ],
    sections: [
      {
        heading: 'Multi-sport spaces',
        paragraphs: [
          'Custom sizes, colours and mesh are part of the custom net service when a standard badminton net is not the right fit.',
        ],
        links: [{ href: '/products/custom', label: 'Custom sizes' }],
      },
    ],
    faqs: faqsById('range', 'manufacture'),
    priceRows: [],
  },
  {
    slug: 'futsal-nets',
    filterGroup: 'Futsal',
    title: 'Futsal Goal Nets in Pakistan',
    h1: 'Futsal goal nets',
    description: 'Futsal goal nets manufactured in Sialkot. See the nylon futsal grades in the Cereburum Sports catalog.',
    lede: [
      'Cereburum Sports manufactures nylon futsal goal nets in Sialkot and supplies them across Pakistan.',
    ],
    sections: [
      {
        heading: 'Sizes',
        paragraphs: [
          'Check the mesh and dimensions on each grade. Custom sizes are available when the goal is not a standard one.',
        ],
        links: [{ href: '/products/custom', label: 'Custom sizes' }],
      },
    ],
    faqs: faqsById('range', 'cities'),
    priceRows: [],
  },
  {
    slug: 'hockey-nets',
    filterGroup: 'Hockey',
    title: 'Hockey Goal Nets in Pakistan',
    h1: 'Hockey goal nets',
    description: 'Parachute hockey goal nets from Cereburum Sports in Sialkot, Pakistan. View mesh and customization options.',
    lede: [
      'Cereburum Sports supplies hockey goal nets from Sialkot, Pakistan.',
    ],
    sections: [
      {
        heading: 'Mesh and fit',
        paragraphs: [
          'Our Parachute hockey net uses a 1-inch box mesh with reinforced edges for attachment. Check your goal dimensions and ask us about colour or thickness options if you need a different finish.',
        ],
        links: [{ href: '/contact', label: 'Ask about hockey net sizing' }],
      },
    ],
    faqs: faqsById('manufacture', 'cities'),
  },
  {
    slug: 'custom-nets',
    filterGroup: 'Custom',
    title: 'Custom Sports Netting in Pakistan',
    h1: 'Custom sports nets',
    description: 'Made-to-measure sports netting from Cereburum Sports in Sialkot for non-standard grounds, courts and other sites in Pakistan.',
    lede: [
      'Cereburum Sports designs and manufactures made-to-measure nets in Sialkot, with installation available across Pakistan where site conditions allow.',
    ],
    sections: [
      {
        heading: 'Netting made to fit your space',
        paragraphs: [
          'For a non-standard ground, court or rooftop, share the site dimensions and how you use the space. We can help you choose the net shape, mesh size, material and colour.',
        ],
        links: [{ href: '/contact', label: 'Discuss a custom net' }],
      },
    ],
    faqs: faqsById('manufacture', 'material', 'cities'),
  },
];

export function getCatalogPage(slug) {
  return catalogPages.find((page) => page.slug === slug) || null;
}

export function getCatalogPageForGroup(group) {
  return catalogPages.find((page) => page.filterGroup === group) || null;
}
