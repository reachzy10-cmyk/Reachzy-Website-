export type Creator = {
  slug: string;
  name: string;
  tagline: string;
  summary: string;
  image: string;
  niche: string;
  primaryAudience: string;
  audienceNote: string;
  audienceSource?: { label: string; href: string };
  channelStats?: { label: string; value: string }[];
  socials: { label: string; audience?: string; href: string }[];
  topics: string[];
  brandFit: string;
  contentAngles: { title: string; description: string }[];
  examples: { title: string; kind: string; href: string; note: string; thumbnail: string }[];
  campaignHighlights?: { brand: string; result: string; context: string; href: string }[];
  campaignSource?: string;
  campaignNote?: string;
  brandPartners?: { name: string; logo: string; href: string }[];
  experience: string;
  experienceLinks: { label: string; href: string }[];
  rates: { platform: string; format: string; price: string; detail?: string }[];
  rateNote: string;
  collaborationNote?: string;
};

/** Draft profiles. Review public rates, images, and IMPRIO's enquiry role with creators before launch. */
export const creators: Creator[] = [
  {
    slug: 'mehul-mohan',
    name: 'Mehul Mohan',
    tagline: 'AI, software, and emerging technology explained through practical deep dives.',
    summary: 'Mehul is a software engineer and founder of Codedamn and Fermion. He explains AI, web development, security, and system design through technical deep dives and practical tutorials. His videos give software brands room to show how a product works, from a focused integration to a dedicated walkthrough.',
    image: '/creators/mehul-mohan.jpg',
    niche: 'AI · Software · Technology',
    primaryAudience: '474K YouTube subscribers',
    audienceNote: 'YouTube snapshot · 2 December 2026; other counts listed on his website',
    audienceSource: { label: 'Creator website and social links', href: 'https://mehulmohan.com/' },
    channelStats: [{ label: 'YouTube videos', value: '754' }, { label: 'Content focus', value: 'AI & software' }],
    socials: [
      { label: 'YouTube', audience: '474K subscribers', href: 'https://www.youtube.com/@mehulmpt' },
      { label: 'X', audience: '33K followers', href: 'https://x.com/mehulmpt' },
      { label: 'Instagram', audience: '33.7K followers', href: 'https://www.instagram.com/mehulmpt/' },
      { label: 'LinkedIn', audience: '19K followers', href: 'https://www.linkedin.com/in/mehulmpt/' },
    ],
    topics: ['AI and developer tools', 'Web development', 'Security and system design', 'Technical tutorials'],
    brandFit: 'A potential fit for AI platforms, developer software, and other technology products that benefit from a clear demonstration or technical explanation.',
    contentAngles: [
      { title: 'Integrate a useful tool', description: 'Place a 60–180-second explanation inside a relevant upcoming YouTube video, with a description link and pinned comment.' },
      { title: 'Show the full workflow', description: 'Explore a dedicated technical deep dive or tutorial when the product needs more time on screen. This format is subject to brief review.' },
      { title: 'Extend the conversation', description: 'Discuss X posts, YouTube short-form content, or Instagram as part of a custom cross-platform scope.' },
    ],
    examples: [
      { title: 'NEW AI by ChatGPT’s Co-Founder Runs 200x Faster', kind: 'TrustedRouter · Integration', href: 'https://www.youtube.com/watch?v=F2U8KKQD68U&t=254s', thumbnail: '/work/mehul-trustedrouter.jpg', note: 'See how a TrustedRouter brand segment fits inside a technology video. The example starts at 4:14; his team reports 113K+ video views.' },
      { title: 'China Just Built a Full AI School (Open Source)', kind: 'OpenMAIC · Dedicated example', href: 'https://www.youtube.com/watch?v=yakVKHHIAho&t=11s', thumbnail: '/work/mehul-openmaic.jpg', note: 'A longer introduction to the OpenMAIC platform, supplied by his team as a dedicated campaign example with 130K+ video views.' },
    ],
    experience: 'Mehul’s team supplied the TrustedRouter integration and OpenMAIC video as recent examples of brand and product content. The linked videos show his presentation style; the reported view counts came from the team message and are not IMPRIO campaign results.',
    experienceLinks: [
      { label: 'TrustedRouter example', href: 'https://www.youtube.com/watch?v=F2U8KKQD68U&t=254s' },
      { label: 'OpenMAIC example', href: 'https://www.youtube.com/watch?v=yakVKHHIAho&t=11s' },
    ],
    campaignHighlights: [
      { brand: 'TrustedRouter', result: '113K+ video views', context: 'Team-reported views for the video containing the integration. Watch the segment from 4:14.', href: 'https://www.youtube.com/watch?v=F2U8KKQD68U&t=254s' },
      { brand: 'OpenMAIC', result: '130K+ video views', context: 'Team-reported views for the dedicated campaign example.', href: 'https://www.youtube.com/watch?v=yakVKHHIAho&t=11s' },
    ],
    campaignNote: 'Video views reported by Mehul’s team in the supplied campaign examples. These are previous creator collaborations, not campaigns managed by IMPRIO. Individual results vary.',
    rates: [
      { platform: 'YouTube', format: 'One video integration', price: '$1,500', detail: '60–180-second mid-roll segment; custom description, tracking URL, and pinned comment.' },
      { platform: 'YouTube', format: 'Four integrations', price: '$4,000 total', detail: 'Four 60–180-second integrations at $1,000 each. The offer includes a custom description, tracking URL, and pinned comment; confirm placement for each video in the package scope.' },
      { platform: 'YouTube', format: 'Dedicated video', price: '$5,000', detail: '12–15-minute technical deep dive or tutorial, subject to review and acceptance of the brief.' },
      { platform: 'X / Shorts / Instagram', format: 'Cross-platform package', price: 'On request', detail: 'X posts and short-form YouTube or Instagram campaigns can be scoped together.' },
    ],
    rateNote: 'USD prices and formats supplied by Mehul’s team. Final availability, deliverables, usage rights, timing, and commercial terms depend on the brief. The four-video package inclusions should be confirmed.',
  },
  {
    slug: 'prithwiraj-ghosh',
    name: 'Prithwiraj Ghosh',
    tagline: 'Technology and gadgets, through the lens of getting things done.',
    summary: 'Known on YouTube as Prithwiraj | PR75K, Prithwiraj covers productivity, technology, and everyday workflows. From iPad setups and tablet comparisons to software tutorials, he shows how devices and apps fit into work, study, and content creation.',
    image: '/creators/prithwiraj-ghosh.jpg',
    niche: 'Gadgets · iPad · Productivity',
    primaryAudience: '193K YouTube subscribers',
    audienceNote: 'Public YouTube and Instagram snapshot · 2 December 2026',
    audienceSource: { label: 'Visit Prithwiraj | PR75K', href: 'https://www.youtube.com/@PR75K' },
    channelStats: [{ label: 'YouTube videos', value: '687' }, { label: 'Channel', value: 'PR75K' }],
    socials: [
      { label: 'YouTube', audience: '193K subscribers', href: 'https://www.youtube.com/@PR75K' },
      { label: 'Instagram', audience: '3,840 followers', href: 'https://www.instagram.com/pr75k/' },
      { label: 'X', href: 'https://x.com/pr75k_' },
      { label: 'Threads', href: 'https://www.threads.net/@pr75k' },
    ],
    topics: ['iPads and tablet comparisons', 'Productivity apps', 'Desk setups and accessories', 'Software tutorials'],
    brandFit: 'Relevant to gadgets, tablets, accessories, productivity apps, and software that can be demonstrated in a real workflow. His content gives a product a practical setting: a study session, a desk setup, or a walkthrough of everyday work.',
    contentAngles: [
      { title: 'Show the product in use', description: 'Discuss a dedicated video that gives a gadget or software product room for a practical demonstration, with the scope agreed around your brief.' },
      { title: 'Join a regular video', description: 'Explore an integration in content about productivity or technology, with the segment length and placement agreed before booking.' },
      { title: 'Focus on one useful idea', description: 'Use a YouTube Short to introduce a product or feature in his concise presentation style. Concept, length, and call to action are agreed for the campaign.' },
    ],
    examples: [
      { title: 'My Minimalist iPad Setup for Deep Work', kind: 'YouTube · Workflow', href: 'https://www.youtube.com/watch?v=aRRI3jbUzS0', thumbnail: '/work/prithwiraj-ipad.jpg', note: 'An iPad-led desk setup showing apps, accessories, and everyday work together.' },
      { title: '11 Best Productivity Chrome Extensions (You’re Missing These)', kind: 'Recall · Paid promotion', href: 'https://www.youtube.com/watch?v=6XsSUNzR8Ng&t=10s', thumbnail: '/work/prithwiraj-recall.jpg', note: 'The video discloses paid promotion and features Recall with a product link and creator discount code. See the product segment from 0:10.' },
      { title: 'GoHighLevel Tutorial for Beginners 2026 (Step-by-Step Guide)', kind: 'GoHighLevel · Paid promotion', href: 'https://www.youtube.com/watch?v=vZ1nXGRmrlg', thumbnail: '/work/prithwiraj-highlevel.jpg', note: 'A full software walkthrough covering CRM, automation, and account setup. The video discloses paid promotion and links a creator-specific trial.' },
      { title: 'Notability is FINALLY on Android!', kind: 'YouTube Short', href: 'https://www.youtube.com/shorts/bUJTozVdWXY', thumbnail: '/work/prithwiraj-short.jpg', note: 'A concise app update showing his short-form presentation. Included as a style example, not a sponsorship claim.' },
    ],
    experience: 'His Recall and GoHighLevel videos disclose paid promotion and include product links tied to his channel. They show how he introduces productivity software alongside practical demonstrations. These are previous creator examples; IMPRIO does not claim to have managed them.',
    experienceLinks: [
      { label: 'Recall promotion', href: 'https://www.youtube.com/watch?v=6XsSUNzR8Ng&t=10s' },
      { label: 'GoHighLevel walkthrough', href: 'https://www.youtube.com/watch?v=vZ1nXGRmrlg' },
    ],
    rates: [
      { platform: 'YouTube', format: 'Dedicated video', price: '₹2,00,000', detail: 'A dedicated sponsorship video. Length, creative approach, and final deliverables are agreed against the brief.' },
      { platform: 'YouTube', format: 'Brand integration', price: '₹1,20,000', detail: 'A brand integration in a regular video. Segment duration, placement, and supporting links are agreed for the campaign.' },
      { platform: 'YouTube', format: 'Short', price: '₹90,000', detail: 'A YouTube Short with the concept, length, and call to action agreed around the product.' },
    ],
    rateNote: 'INR rates supplied by Prithwiraj Ghosh. Share a brief to discuss fit and availability. Usage rights, revisions, timing, taxes, and final commercial terms are confirmed in the campaign scope.',
  },
  {
    slug: 'punit-chawla',
    name: 'Punit Chawla',
    tagline: 'Design tools, explained for people who make digital products.',
    summary: 'Punit is a UX/UI designer and educator sharing practical ideas about Figma, web design, creative AI, and design workflows. His content speaks to designers and people building better digital experiences.',
    image: '/creators/punit-chawla.jpg',
    niche: 'UX/UI · Design tools · Creative AI',
    primaryAudience: '179K YouTube subscribers',
    audienceNote: 'Public channel snapshot · 26 November 2026',
    socials: [
      { label: 'YouTube', audience: '179K subscribers', href: 'https://www.youtube.com/@PunitChawla' },
      { label: 'Instagram', audience: '55K followers', href: 'https://www.instagram.com/punitchawlaofficial/' },
      { label: 'LinkedIn', audience: '73K followers', href: 'https://www.linkedin.com/in/punitweb/' },
    ],
    topics: ['Figma and UI design', 'Web design workflows', 'Creative AI tools', 'Design careers'],
    brandFit: 'A strong fit for design software, plugins, no-code products, creative AI, and tools that help designers work or learn.',
    contentAngles: [
      { title: 'Show a design workflow', description: 'Explore how a plugin or design tool could help turn an idea into a working interface, using a practical tutorial.' },
      { title: 'Make a feature tangible', description: 'Consider a short demonstration of one useful capability, such as animation, prototyping, or a creative AI workflow.' },
      { title: 'Reach beyond the video', description: 'Discuss a LinkedIn post or article when the product needs a written explanation alongside visual content.' },
    ],
    examples: [
      { title: 'LottieFiles and Figma workflow', kind: 'YouTube tutorial', href: 'https://www.youtube.com/watch?v=9ylE4aabEU4', thumbnail: '/work/design.jpg', note: 'A product shown in a practical design workflow.' },
      { title: 'Useful UX/UI tools', kind: 'YouTube video', href: 'https://www.youtube.com/watch?v=TUPmX7t-lME', thumbnail: '/work/punit-tools.jpg', note: 'An example of how he introduces tools to designers.' },
      { title: 'Webflow and AI', kind: 'YouTube Short', href: 'https://www.youtube.com/shorts/Q8jB7rljogs', thumbnail: '/work/punit-short.jpg', note: 'A concise example of his short-form style.' },
    ],
    experience: 'Punit’s public booking page lists previous partnerships with Framer, ASUS, Logitech, Webflow, LottieFiles, Relume, Figma, Banani, Master’s Union, Skillshare, and UX Pilot AI. The links below show selected work; the wider partner list is creator-reported.',
    experienceLinks: [
      { label: 'ASUS example', href: 'https://www.youtube.com/watch?v=uRIE6QRo7LI' },
      { label: 'LottieFiles example', href: 'https://www.youtube.com/watch?v=9ylE4aabEU4' },
      { label: 'UX Pilot AI example', href: 'https://www.linkedin.com/posts/punitweb_figma-uxpilot-design-ugcPost-7466350456806502400-RxlF/' },
    ],
    rates: [
      { platform: 'YouTube', format: 'Video integration', price: '$1,000', detail: '60–90 seconds inside a video, with a description link and onscreen placement.' },
      { platform: 'YouTube', format: 'Short', price: '$600', detail: 'A YouTube Short featuring the product or service.' },
      { platform: 'Instagram', format: 'Dedicated Reel', price: '$700' },
      { platform: 'Instagram', format: 'Story', price: '$250', detail: 'A sponsored Story visible for 24 hours.' },
      { platform: 'Instagram', format: 'Feed post', price: '$500', detail: 'A permanent sponsored feed post.' },
      { platform: 'LinkedIn', format: 'Sponsored post', price: '$800' },
      { platform: 'Article', format: 'Dedicated article', price: '$600', detail: 'A permanent article; confirm the publication destination in the scope.' },
      { platform: 'YouTube + Instagram', format: 'Short Content Bundle', price: '$1,000 total', detail: 'One sponsored Instagram Reel and one YouTube Short. The offer describes 60–120-second short videos and Instagram link DM automation.' },
      { platform: 'YouTube', format: 'YouTube Promotion Bundle', price: '$2,000 total', detail: 'One 60–90-second integration in a long video and one YouTube Short.' },
      { platform: 'LinkedIn', format: 'LinkedIn Promotion Bundle', price: '$1,200 total', detail: 'Two sponsored LinkedIn posts.' },
    ],
    rateNote: 'USD offers recorded from Punit’s public Passionfroot page on 26 November 2026. Confirm current availability, package inclusions, and final terms before booking.',
  },
  {
    slug: 'techvishal-vsb',
    name: 'TechVishal VSB',
    tagline: 'Everyday technology and smartphones, explained in Hindi.',
    summary: 'TechVishal creates videos about smartphones, device features, software updates, and useful apps. His hands-on approach gives consumer technology a clear place in content people watch to understand their devices.',
    image: '/creators/techvishal-vsb.jpg',
    niche: 'Smartphones · Android · Consumer tech',
    primaryAudience: '192K YouTube subscribers',
    audienceNote: 'Public channel snapshot · 26 November 2026',
    socials: [
      { label: 'YouTube', audience: '192K subscribers', href: 'https://www.youtube.com/@TechvishalVSB' },
      { label: 'Instagram', href: 'https://www.instagram.com/vishalvsbofficial/' },
      { label: 'Facebook', href: 'https://www.facebook.com/TechvishalVSB/' },
      { label: 'X', href: 'https://twitter.com/TechvishalVSB' },
    ],
    topics: ['Smartphone reviews', 'Phone features and updates', 'Android software', 'Consumer apps'],
    brandFit: 'Relevant to phones, accessories, Android software, useful consumer apps, and products that benefit from a hands-on demonstration in Hindi.',
    contentAngles: [
      { title: 'Explain a device in use', description: 'Consider a hands-on video that shows where a phone, accessory, or app fits into everyday life.' },
      { title: 'Focus on a useful feature', description: 'Explore a concise demonstration of a feature or software update, explained in Hindi.' },
      { title: 'Plan content usage', description: 'Discuss whether 30-day usage would support your campaign, with the permitted platforms and uses agreed in the scope.' },
    ],
    examples: [
      { title: 'Vivo software update', kind: 'YouTube video', href: 'https://www.youtube.com/watch?v=WDp2KNzhLuE', thumbnail: '/work/tech-vivo.jpg', note: 'A walkthrough of a phone software update.' },
      { title: 'Samsung phone review', kind: 'YouTube video', href: 'https://www.youtube.com/watch?v=xziK1evqVRo', thumbnail: '/work/tech.jpg', note: 'Device-focused coverage and practical context.' },
      { title: 'Mivi product Short', kind: 'YouTube Short', href: 'https://www.youtube.com/shorts/NAFp8oZ6r7U', thumbnail: '/work/tech-mivi.jpg', note: 'A short-form example in the consumer tech category.' },
    ],
    experience: 'A DomoAI video includes a product link and creator code. This is a visible example of product promotion; the commercial arrangement and results have not been verified.',
    experienceLinks: [{ label: 'View DomoAI video', href: 'https://www.youtube.com/watch?v=w_Y_z8KrHb4' }],
    rates: [
      { platform: 'YouTube', format: 'Dedicated video', price: '₹25,000' },
      { platform: 'Short form', format: 'Shorts / Reel', price: '₹15,000' },
      { platform: 'Usage', format: 'Content usage for 30 days', price: '₹10,000' },
    ],
    rateNote: 'Rates supplied in a creator message. Platform scope for “Shorts / Reel” and whether usage is additional to the content fee require confirmation in a final quote.',
  },
  {
    slug: 'coding-with-sagar',
    name: 'Coding With Sagar',
    tagline: 'Coding, AI, and career skills taught through practical lessons.',
    summary: 'Sagar Chouksey creates Hindi-language content around programming, AI, and developer tools. He demonstrates products by building real projects on camera, helping developers, founders, and tech teams see how a tool fits into their workflow.',
    image: '/creators/coding-with-sagar.jpg',
    niche: 'Coding · AI/ML · Developer education',
    primaryAudience: '517K YouTube subscribers',
    audienceNote: 'Public channel snapshot · 26 November 2026',
    socials: [
      { label: 'YouTube', audience: '517K subscribers', href: 'https://www.youtube.com/@codingwithsagarcw' },
      { label: 'Instagram', audience: '262K followers', href: 'https://www.instagram.com/codingwithsagar/' },
      { label: 'LinkedIn', href: 'https://www.linkedin.com/in/sagarchouksey4840/' },
      { label: 'Telegram', href: 'https://telegram.me/sagar4840' },
    ],
    topics: ['Coding and software development', 'AI and machine learning', 'Developer tools', 'Career preparation'],
    brandFit: 'Relevant to developer tools, AI products, cloud and hosting, coding education, career tools, and technology that can be demonstrated in a lesson.',
    contentAngles: [
      { title: 'Build something with the product', description: 'Explore a project-led video that uses your AI product, developer tool, or hosting platform to solve a practical problem.' },
      { title: 'Fit into an existing lesson', description: 'Consider a product integration where the tool supports a coding or AI workflow the audience already wants to learn.' },
      { title: 'Give viewers a clear next step', description: 'Discuss a focused Short or Reel with a product demonstration and an agreed call to action.' },
    ],
    examples: [
      { title: 'MCP course in Hindi', kind: 'YouTube course', href: 'https://www.youtube.com/watch?v=9hyf4XF25-M', thumbnail: '/work/sagar-mcp.jpg', note: 'A deep-dive teaching format.' },
      { title: 'Data analyst roadmap', kind: 'YouTube video', href: 'https://www.youtube.com/watch?v=C70y6FSDb8A', thumbnail: '/work/sagar-roadmap.jpg', note: 'Career-focused educational content.' },
      { title: 'Python interview tip', kind: 'YouTube Short', href: 'https://www.youtube.com/shorts/6X2rdUi-KSw', thumbnail: '/work/sagar-short.jpg', note: 'A concise short-form example.' },
    ],
    experience: 'Sagar’s media kit features work with NVIDIA, Replit, Hostinger, Wispr Flow, TestSprite, and Mirai. His collaborations put products inside practical builds and real use cases.',
    experienceLinks: [
      { label: 'NVIDIA sponsored video', href: 'https://www.youtube.com/watch?v=S3kXgFUGy4w' },
      { label: 'Replit example', href: 'https://www.youtube.com/watch?v=hibAn6qqVdk' },
      { label: 'Hostinger example', href: 'https://www.youtube.com/watch?v=vELHrws1JrY' },
    ],
    brandPartners: [
      { name: 'NVIDIA', logo: '/brands/nvidia.png', href: 'https://www.youtube.com/watch?v=S3kXgFUGy4w' },
      { name: 'Replit', logo: '/brands/replit.png', href: 'https://www.youtube.com/watch?v=hibAn6qqVdk' },
      { name: 'Hostinger', logo: '/brands/hostinger.png', href: 'https://www.youtube.com/watch?v=vELHrws1JrY' },
      { name: 'Mirai', logo: '/brands/mirai.png', href: 'https://www.youtube.com/watch?v=DWjEqKLDUXQ' },
    ],
    campaignHighlights: [
      { brand: 'Mirai', result: '2,600+ admission enquiries', context: 'A project-led campaign with 300K+ organic views.', href: 'https://www.youtube.com/watch?v=DWjEqKLDUXQ' },
      { brand: 'Replit', result: '300K+ organic views', context: 'Reported within 60 days, with no ad spend.', href: 'https://www.youtube.com/watch?v=hibAn6qqVdk' },
      { brand: 'Hostinger', result: '100K+ organic views', context: 'Reported within 10 days through a VPS product integration.', href: 'https://www.youtube.com/watch?v=vELHrws1JrY' },
    ],
    campaignSource: 'https://www.passionfroot.me/coding-with-sagar',
    rates: [
      { platform: 'YouTube', format: 'Dedicated video', price: '₹3,50,000' },
      { platform: 'YouTube', format: 'Integrated video', price: '₹1,75,000' },
      { platform: 'YouTube', format: 'Short', price: '₹1,20,000' },
      { platform: 'Instagram', format: 'Reel', price: '₹1,00,000' },
      { platform: 'Instagram', format: 'Carousel / static post', price: '₹70,000' },
    ],
    rateNote: 'Rates supplied in a creator message. Final deliverables, usage, timing, and other commercial terms should be confirmed against the brief.',
    collaborationNote: 'Sagar’s media kit describes a process of understanding the goals, proposing a concept, agreeing scope and payment, producing content for review with minor revisions, and publishing on schedule. Review allowances and continued video availability are confirmed for the booking. The prices above use the INR rate card supplied directly; his public media kit lists separate USD offers.',
  },
];

export function getCreator(slug: string) {
  return creators.find((creator) => creator.slug === slug);
}
