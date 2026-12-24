const { getDb } = require('./db');

function getNewSectionPages() {
  return [
    // =========================================================================
    // 3. ESG & SUSTAINABILITY (4 pages)
    // =========================================================================
    {
      section_slug: 'esg-sustainability',
      page_slug: 'esg-overview',
      section_label: 'ESG & Sustainability',
      page_label: 'ESG & Sustainability',
      code: 'A',
      sort_order: 1,
      page_title: 'ESG & Sustainability | BKM Industries Limited',
      main_heading: 'Environmental, Social & Governance (ESG)',
      url_slug: '/esg-sustainability/esg-overview',
      status: 'published',
      seo_title: 'ESG & Sustainability | BKM Industries Limited',
      seo_description: 'Explore BKM Industries Limited Environmental, Social & Governance commitments across Transforming Communities, Planet, Workplace, and Eco-Friendly Metal.',
      featured_image: '/uploads/images/award-green-factory.svg',
      featured_image_alt: 'BKM Industries ESG & Sustainability 5-Star Green Factory Certification',
      content: {
        introduction: '<p>Sustainability is embedded across every manufacturing line, community program, and governance decision at <strong>BKM Industries Limited</strong>. We build resilient industrial value while protecting the planet and empowering our people.</p>',
        pillars: [
          {
            id: 'esg-p1',
            title: 'Transforming Communities',
            description: 'Partnering with local schools, healthcare clinics, and skill-development programs around our Silvassa and Kolkata facilities.',
            metric: '12,000+ Lives Impacted',
            image: '/uploads/images/about-core-values.svg',
            imageAlt: 'Transforming Communities CSR initiative',
            link: '/esg-sustainability/community-initiatives',
          },
          {
            id: 'esg-p2',
            title: 'Transforming The Planet',
            description: 'Driving solar energy adoption, closed-loop solvent recovery, water recycling, and reduced manufacturing emissions.',
            metric: '5-Star Green Factory',
            image: '/uploads/images/award-green-factory.svg',
            imageAlt: 'Transforming The Planet environmental sustainability',
            link: '/esg-sustainability/environmental-policies',
          },
          {
            id: 'esg-p3',
            title: 'Transforming The Workplace',
            description: 'Zero-harm safety culture, ergonomic automated lines, inclusive hiring, and continuous technical upskilling.',
            metric: '99.4% Safety Compliance',
            image: '/uploads/images/about-industrial-impact.svg',
            imageAlt: 'Transforming The Workplace safety & culture',
            link: '/esg-sustainability/workplace-safety',
          },
          {
            id: 'esg-p4',
            title: 'Eco-Friendly Metal',
            description: '100% infinitely recyclable tinplate and aluminium packaging engineered to replace single-use plastics across global supply chains.',
            metric: '100% Recyclable Substrates',
            image: '/uploads/images/biz-tin-cans-detail.svg',
            imageAlt: 'Eco-Friendly Metal sustainable tinplate and aluminium packaging',
            link: '/our-businesses/tin-cans-packaging',
          },
        ],
        ecoFriendlyMetal: {
          heading: 'Eco-Friendly Metal',
          description: '<p>Unlike multilayer plastic packaging that ends up in landfills, metal containers and aluminium closures can be recycled indefinitely without losing structural strength or barrier quality. Over 90% of production scrap across our units is recaptured and returned directly to metallurgical recycling streams.</p>',
          image: '/uploads/images/biz-tin-cans.svg',
          imageAlt: '100% recyclable eco-friendly metal packaging',
        },
        reportPdfUrl: '/uploads/documents/corporate-governance-report-q4.pdf',
        reportDownloadText: 'Download ESG Highlights (PDF)',
        contentBlocks: [],
      },
    },
    {
      section_slug: 'esg-sustainability',
      page_slug: 'community-initiatives',
      section_label: 'ESG & Sustainability',
      page_label: 'Community Initiatives',
      code: 'B',
      sort_order: 2,
      page_title: 'Community Initiatives | ESG & Sustainability | BKM Industries Limited',
      main_heading: 'Transforming Communities',
      url_slug: '/esg-sustainability/community-initiatives',
      status: 'published',
      seo_title: 'Community Initiatives & CSR | Transforming Communities | BKM Industries',
      seo_description: 'BKM Industries Limited CSR programs transforming communities through education, healthcare, rural livelihood, and vocational training.',
      featured_image: '/uploads/images/about-core-values.svg',
      featured_image_alt: 'BKM Industries Transforming Communities CSR programs',
      content: {
        introduction: '<p>Our Corporate Social Responsibility (CSR) strategy focuses on measurable, long-term empowerment in the communities surrounding our manufacturing hubs in Silvassa and West Bengal.</p>',
        bannerImage: '/uploads/images/about-core-values.svg',
        bannerImageAlt: 'Transforming Communities at BKM Industries',
        metrics: [
          { id: 'cm-1', metric: '12,000+', label: 'Beneficiaries Reached' },
          { id: 'cm-2', metric: '18', label: 'Partner Schools Supported' },
          { id: 'cm-3', metric: '2,400+', label: 'Youth Trained in Skills' },
          { id: 'cm-4', metric: '100%', label: 'Annual CSR Budget Utilized' },
        ],
        programs: [
          {
            id: 'prog-1',
            title: 'Education & Digital Literacy Drives',
            focusArea: 'Education',
            location: 'Silvassa & Hooghly',
            description: 'Upgrading classrooms with smart learning kits, science laboratories, scholarships, and sanitation facilities for government schools.',
            image: '/uploads/images/biz-digital.svg',
            imageAlt: 'Education and digital literacy initiative',
          },
          {
            id: 'prog-2',
            title: 'Preventive Healthcare & Clean Water Camps',
            focusArea: 'Healthcare',
            location: 'West Bengal & DNH',
            description: 'Regular mobile health check-ups, eye care clinics, maternal nutrition programs, and community RO drinking water kiosks.',
            image: '/uploads/images/about-precision-engineering.svg',
            imageAlt: 'Preventive healthcare and clean water program',
          },
          {
            id: 'prog-3',
            title: 'Industrial Vocational & Apprenticeship Program',
            focusArea: 'Livelihood',
            location: 'Silvassa Manufacturing Hub',
            description: 'Equipping local youth with certified skills in CNC tooling, packaging quality inspection, electrical maintenance, and machine operation.',
            image: '/uploads/images/about-industrial-impact.svg',
            imageAlt: 'Vocational skills training program',
          },
        ],
        policyPdfUrl: '/uploads/documents/corporate-governance-policy.pdf',
        policyDownloadText: 'Download CSR Policy (PDF)',
        contentBlocks: [],
      },
    },
    {
      section_slug: 'esg-sustainability',
      page_slug: 'environmental-policies',
      section_label: 'ESG & Sustainability',
      page_label: 'Environmental Policies',
      code: 'C',
      sort_order: 3,
      page_title: 'Environmental Policies | ESG & Sustainability | BKM Industries Limited',
      main_heading: 'Transforming The Planet',
      url_slug: '/esg-sustainability/environmental-policies',
      status: 'published',
      seo_title: 'Environmental Policies | Transforming The Planet | BKM Industries',
      seo_description: 'Explore BKM Industries Limited environmental policies, emission reduction goals, circular metal recycling, and green manufacturing standards.',
      featured_image: '/uploads/images/award-green-factory.svg',
      featured_image_alt: '5-Star Green Factory environmental sustainability',
      content: {
        introduction: '<p>Guided by our <strong>5-Star Green Factory Certification</strong>, BKM Industries actively minimizes energy intensity, industrial waste, solvent emissions, and fresh water consumption across every plant.</p>',
        bannerImage: '/uploads/images/award-green-factory.svg',
        bannerImageAlt: 'Transforming The Planet at BKM Industries',
        metrics: [
          { id: 'em-1', metric: '92%', label: 'Metal Scrap Recycled' },
          { id: 'em-2', metric: '34%', label: 'Solar Power Share' },
          { id: 'em-3', metric: '40%', label: 'Process Water Reused' },
          { id: 'em-4', metric: 'Zero', label: 'Untreated Effluent Discharge' },
        ],
        policies: [
          {
            id: 'ep-1',
            title: 'Environmental Management Policy (ISO 14001)',
            category: 'Climate & Energy',
            description: 'Establishes binding operational controls for emission monitoring, thermal oxidizers, solar integration, and continuous energy audits.',
            pdfUrl: '/uploads/documents/corporate-governance-policy.pdf',
            downloadText: 'Download Policy (PDF)',
          },
          {
            id: 'ep-2',
            title: 'Circular Packaging & Scrap Recovery Charter',
            category: 'Waste & Circularity',
            description: 'Commitment to 100% recyclable tinplate & aluminium inputs and closed-loop recycling of trimmings, coils, and pallets.',
            pdfUrl: '/uploads/documents/corporate-governance-report-q4.pdf',
            downloadText: 'Download Charter (PDF)',
          },
        ],
        initiatives: [
          {
            id: 'ei-1',
            title: 'Eco-Friendly Metal Substrate Transition',
            description: 'Partnering with global beverage and FMCG clients to transition rigid packaging to BPA-NI coatings and infinitely recyclable aluminium.',
            image: '/uploads/images/biz-ropp.svg',
            imageAlt: 'Eco-friendly recyclable aluminium closures',
          },
          {
            id: 'ei-2',
            title: 'Closed-Loop Solvent Recovery & Rooftop Solar',
            description: 'High-efficiency lithographic curing ovens and rooftop solar arrays cut plant Scope 2 emissions year over year.',
            image: '/uploads/images/award-green-factory.svg',
            imageAlt: 'Green factory solar and emission recovery',
          },
        ],
        contentBlocks: [],
      },
    },
    {
      section_slug: 'esg-sustainability',
      page_slug: 'workplace-safety',
      section_label: 'ESG & Sustainability',
      page_label: 'Workplace Safety',
      code: 'D',
      sort_order: 4,
      page_title: 'Workplace Safety | ESG & Sustainability | BKM Industries Limited',
      main_heading: 'Transforming The Workplace',
      url_slug: '/esg-sustainability/workplace-safety',
      status: 'published',
      seo_title: 'Workplace Safety & EHS | Transforming The Workplace | BKM Industries',
      seo_description: 'Occupational health, zero-harm safety protocols, employee wellness, and ISO 45001 workplace standards at BKM Industries Limited.',
      featured_image: '/uploads/images/about-industrial-impact.svg',
      featured_image_alt: 'Safe modern automated manufacturing workplace at BKM Industries',
      content: {
        introduction: '<p>Every employee and contractor deserves to return home safely every single day. Our EHS framework combines automated machine guarding, routine safety drills, ergonomic design, and proactive near-miss reporting.</p>',
        bannerImage: '/uploads/images/about-industrial-impact.svg',
        bannerImageAlt: 'Transforming The Workplace safety banner',
        metrics: [
          { id: 'wm-1', metric: '0', label: 'Lost-Time Fatality Target' },
          { id: 'wm-2', metric: '18,500+', label: 'Annual Safety Training Hours' },
          { id: 'wm-3', metric: '100%', label: 'PPE Compliance Audits' },
          { id: 'wm-4', metric: 'Quarterly', label: 'Emergency Mock Drills' },
        ],
        safetyPrograms: [
          {
            id: 'sp-1',
            title: 'ISO 45001 Occupational Health & Safety',
            category: 'Standard',
            description: 'Independent third-party safety audits covering lockout/tagout (LOTO), material handling, fire readiness, and chemical storage.',
            image: '/uploads/images/about-precision-engineering.svg',
            imageAlt: 'Safety audit and compliance inspection',
          },
          {
            id: 'sp-2',
            title: 'Employee Wellness & Diversity Initiatives',
            category: 'People & Culture',
            description: 'Annual preventive health screenings, fair wage practices, anti-harassment POSH committee compliance, and inclusive career pathways.',
            image: '/uploads/images/about-core-values.svg',
            imageAlt: 'Inclusive and healthy workplace culture',
          },
        ],
        policyDocuments: [
          {
            id: 'wpd-1',
            title: 'Environment, Health & Safety (EHS) Policy',
            description: 'Master policy defining workplace safety responsibilities across plant leadership, operators, and contractors.',
            pdfUrl: '/uploads/documents/corporate-governance-policy.pdf',
            downloadText: 'Download EHS Policy (PDF)',
          },
        ],
        contentBlocks: [],
      },
    },

    // =========================================================================
    // 5. CAREERS (2 pages)
    // =========================================================================
    {
      section_slug: 'careers',
      page_slug: 'overview',
      section_label: 'Careers',
      page_label: 'Careers & Culture',
      code: 'A',
      sort_order: 1,
      page_title: 'Careers | BKM Industries Limited',
      main_heading: 'Build Your Career With BKM Industries',
      url_slug: '/careers/overview',
      status: 'published',
      seo_title: 'Careers & Life at BKM Industries Limited | Join Our Team',
      seo_description: 'Explore career opportunities, engineering roles, corporate culture, employee benefits, and growth pathways at BKM Industries Limited.',
      featured_image: '/uploads/images/about-industrial-impact.svg',
      featured_image_alt: 'Careers and workplace culture at BKM Industries Limited',
      content: {
        introduction: '<p>Join a high-growth industrial enterprise spanning precision metal packaging, inland marine logistics, and global digital services. At <strong>BKM Industries Limited</strong>, curious engineers, sharp analysts, and dedicated operators shape products used by millions every day.</p>',
        bannerImage: '/uploads/images/about-industrial-impact.svg',
        bannerImageAlt: 'Life at BKM Industries',
        primaryCtaText: 'View Open Positions',
        primaryCtaUrl: '/careers/open-positions',
        hrEmail: 'careers@bkmindustries.in',
        hrPhone: '+91 33 4012 8800',
        whyJoinHeading: 'Why Build Your Career Here',
        benefits: [
          { id: 'ben-1', title: 'Accelerated Learning & Mentorship', description: 'Work directly with plant heads, design engineers, and executive leaders across diverse industrial verticals.' },
          { id: 'ben-2', title: 'Health, Safety & Family Wellness', description: 'Comprehensive medical insurance, preventive check-ups, and ISO-certified safe working environments.' },
          { id: 'ben-3', title: 'Performance-Driven Growth', description: 'Transparent annual appraisals, cross-functional mobility between Kolkata and Silvassa, and leadership tracks.' },
          { id: 'ben-4', title: 'Purpose & Sustainability', description: 'Contribute to 100% recyclable packaging, low-emission inland waterways, and responsible community programs.' },
        ],
        testimonials: [
          {
            id: 'tm-1',
            name: 'Sanjay Verma',
            role: 'Senior Production Manager · Silvassa Plant',
            quote: 'Over eight years at BKM, I moved from line engineer to leading our high-speed automated packaging assembly line. The ownership you get here is unmatched.',
            image: '/uploads/images/leader-vikram.svg',
            imageAlt: 'Sanjay Verma portrait',
          },
          {
            id: 'tm-2',
            name: 'Ritu Ghosh',
            role: 'Quality & Compliance Lead · Kolkata',
            quote: 'Safety, technical rigor, and ethical reporting are taken seriously every day. Management genuinely backs new automation ideas from the ground up.',
            image: '/uploads/images/leader-meera.svg',
            imageAlt: 'Ritu Ghosh portrait',
          },
        ],
        contentBlocks: [],
      },
    },
    {
      section_slug: 'careers',
      page_slug: 'open-positions',
      section_label: 'Careers',
      page_label: 'Open Positions',
      code: 'B',
      sort_order: 2,
      page_title: 'Open Positions | Careers | BKM Industries Limited',
      main_heading: 'Current Job Openings',
      url_slug: '/careers/open-positions',
      status: 'published',
      seo_title: 'Open Positions & Jobs | BKM Industries Limited Careers',
      seo_description: 'Browse current engineering, packaging operations, finance, marine, and digital services openings at BKM Industries Limited.',
      featured_image: '/uploads/images/about-precision-engineering.svg',
      featured_image_alt: 'Open engineering and corporate roles at BKM Industries',
      content: {
        introduction: '<p>We are actively hiring talented professionals across our Kolkata corporate office, Silvassa manufacturing units, and remote digital services teams. Don’t see an exact fit? Share your CV with our HR team.</p>',
        generalApplyEmail: 'careers@bkmindustries.in',
        jobs: [
          {
            id: 'job-1',
            title: 'Production Engineer — Automated Packaging Line',
            department: 'Manufacturing & Operations',
            location: 'Silvassa, Dadra & Nagar Haveli',
            employmentType: 'Full-Time',
            experience: '3–6 Years',
            compensation: 'Competitive + Annual Bonus',
            status: 'open',
            postedDate: '2026-12-01',
            description: 'Lead shift operations, OEE optimization, and preventive maintenance coordination on high-speed tinplate and ROPP closure lines.',
            requirements: 'B.E./B.Tech in Mechanical or Production Engineering; hands-on exposure to high-speed press/capping lines and ISO 9001 systems.',
            applyUrl: 'mailto:careers@bkmindustries.in?subject=Application%3A%20Production%20Engineer%20-%20Silvassa',
          },
          {
            id: 'job-2',
            title: 'Quality Assurance Specialist (Metal Closures)',
            department: 'Quality Control',
            location: 'Silvassa, Dadra & Nagar Haveli',
            employmentType: 'Full-Time',
            experience: '2–5 Years',
            compensation: 'Competitive',
            status: 'open',
            postedDate: '2026-12-08',
            description: 'Oversee incoming coil testing, torque/pressure retention checks, optical inspection tolerances, and customer audit readiness.',
            requirements: 'Degree in Metallurgy, Mechanical Engineering, or Chemistry; strong SPC and root-cause analysis skills.',
            applyUrl: 'mailto:careers@bkmindustries.in?subject=Application%3A%20QA%20Specialist',
          },
          {
            id: 'job-3',
            title: 'Assistant Company Secretary & Compliance Analyst',
            department: 'Legal & Secretarial',
            location: 'Kolkata, West Bengal',
            employmentType: 'Full-Time',
            experience: '2–4 Years',
            compensation: 'As per industry standards',
            status: 'open',
            postedDate: '2026-12-12',
            description: 'Support BSE/NSE filings, SEBI (LODR) disclosures, Board & AGM minutes, and statutory compliance trackers.',
            requirements: 'Qualified CS with working knowledge of Companies Act 2013 and listed-entity SEBI regulations.',
            applyUrl: 'mailto:careers@bkmindustries.in?subject=Application%3A%20Assistant%20Company%20Secretary',
          },
          {
            id: 'job-4',
            title: 'CAD / Digital Services Project Lead',
            department: 'Digital Services',
            location: 'Kolkata / Hybrid',
            employmentType: 'Full-Time',
            experience: '4–8 Years',
            compensation: 'Competitive + Performance Incentives',
            status: 'open',
            postedDate: '2026-12-15',
            description: 'Deliver enterprise digitisation, automation, and engineering modeling projects for North American clients.',
            requirements: 'Experience managing US/Canada enterprise delivery teams, SLA governance, and digital workflow tooling.',
            applyUrl: 'mailto:careers@bkmindustries.in?subject=Application%3A%20Digital%20Services%20Project%20Lead',
          },
        ],
      },
    },

    // =========================================================================
    // 6. MEDIA (2 pages — matching Screenshot 3 verbatim!)
    // =========================================================================
    {
      section_slug: 'media',
      page_slug: 'press-releases',
      section_label: 'Media',
      page_label: 'Press Releases & Investor Desk',
      code: 'A',
      sort_order: 1,
      page_title: 'Media & Press Releases | BKM Industries Limited',
      main_heading: 'Latest Press Releases',
      url_slug: '/media/press-releases',
      status: 'published',
      seo_title: 'Media, Press Releases & Investor Desk | BKM Industries Limited',
      seo_description: 'Latest press releases, corporate announcements, and Investor Desk financial disclosure PDFs from BKM Industries Limited.',
      featured_image: '/uploads/images/biz-marine-barges.svg',
      featured_image_alt: 'BKM Industries Limited latest press releases and news',
      content: {
        pressSectionHeading: 'Latest Press Releases',
        viewAllNewsText: 'VIEW ALL NEWS',
        viewAllNewsUrl: '/media/newsroom-media-kit',
        pressReleases: [
          {
            id: 'pr-1',
            title: 'BKM Industries Limited Unveils Next-Gen Automated Packaging Assembly Line at Silvassa Plant',
            date: '2025-11-18',
            displayDate: 'NOV 18, 2025',
            category: 'Operations',
            summary: 'Next-generation automated tinplate and ROPP closure line boosts throughput, optical defect detection, and energy efficiency at our Silvassa facility.',
            body: '<p>BKM Industries Limited today commissioned its new high-speed automated packaging assembly line at Silvassa, significantly expanding capacity for precision tin cans and tamper-evident aluminium closures.</p>',
            image: '/uploads/images/biz-tin-cans.svg',
            imageAlt: 'Automated packaging assembly line at Silvassa plant',
            externalUrl: '/our-businesses/tin-cans-packaging',
            pdfUrl: '',
            featured: true,
          },
          {
            id: 'pr-2',
            title: 'Offshore Logistics Deal Sealed: BKM Marine to Construct Six Cargo Barges for Inland Trade',
            date: '2025-10-05',
            displayDate: 'OCT 05, 2025',
            category: 'Marine & Logistics',
            summary: 'Landmark inland waterway shipbuilding contract strengthening coastal and riverine freight capacity across eastern India.',
            body: '<p>BKM Marine has signed an agreement to construct six class-certified steel cargo barges designed for shallow-draft inland waterway trade.</p>',
            image: '/uploads/images/biz-marine-barges.svg',
            imageAlt: 'Six cargo barges for inland trade',
            externalUrl: '/our-businesses/shipbuilding-marine',
            pdfUrl: '/uploads/documents/board-meeting-outcome-q4.pdf',
            featured: true,
          },
          {
            id: 'pr-3',
            title: 'BKM Digitization Services Expands Enterprise Client Base in North America',
            date: '2025-08-12',
            displayDate: 'AUG 12, 2025',
            category: 'Digital Services',
            summary: 'Continued client onboarding across healthcare, insurance, and logistics accelerates North America enterprise revenue growth.',
            body: '<p>Our Digital Services division achieved key growth milestones across the United States and Canada driven by AI-assisted document processing and workflow automation.</p>',
            image: '/uploads/images/biz-digital-na.svg',
            imageAlt: 'North America enterprise client base expansion',
            externalUrl: '/our-businesses/digital-services',
            pdfUrl: '',
            featured: true,
          },
        ],
        investorDeskHeading: 'Investor Desk',
        investorDeskSubheading: 'FINANCIAL DISCLOSURES',
        allReportsText: 'ALL REPORTS',
        allReportsUrl: '/investors/results-reports',
        investorDeskItems: [
          {
            id: 'id-1',
            title: 'Annual Report 2024–25',
            tag: 'INTERACTIVE PDF',
            pdfUrl: '/uploads/documents/annual-report-2024-25.pdf',
            linkUrl: '/uploads/documents/annual-report-2024-25.pdf',
          },
          {
            id: 'id-2',
            title: 'Financial Results 2025–26',
            tag: 'REGULATORY FILING',
            pdfUrl: '/uploads/documents/financial-results-2025-26.pdf',
            linkUrl: '/uploads/documents/financial-results-2025-26.pdf',
          },
          {
            id: 'id-3',
            title: 'Corporate Governance Report',
            tag: 'Q4 FILING',
            pdfUrl: '/uploads/documents/corporate-governance-report-q4.pdf',
            linkUrl: '/uploads/documents/corporate-governance-report-q4.pdf',
          },
          {
            id: 'id-4',
            title: 'Corporate Governance Policy',
            tag: 'BOARD CHARTER',
            pdfUrl: '/uploads/documents/corporate-governance-policy.pdf',
            linkUrl: '/uploads/documents/corporate-governance-policy.pdf',
          },
        ],
      },
    },
    {
      section_slug: 'media',
      page_slug: 'newsroom-media-kit',
      section_label: 'Media',
      page_label: 'Newsroom & Media Kit',
      code: 'B',
      sort_order: 2,
      page_title: 'Newsroom & Media Kit | BKM Industries Limited',
      main_heading: 'Newsroom & Brand Resources',
      url_slug: '/media/newsroom-media-kit',
      status: 'published',
      seo_title: 'Newsroom & Media Kit | Press Contacts | BKM Industries Limited',
      seo_description: 'Download official BKM Industries Limited logos, corporate brochures, leadership bios, and reach our media relations team.',
      featured_image: '/uploads/images/about-industrial-impact.svg',
      featured_image_alt: 'BKM Industries official newsroom and brand resources',
      content: {
        introduction: '<p>Official corporate profile assets, plant photography, approved logos, and direct press enquiries desk for journalists, industry analysts, and event partners.</p>',
        mediaKitItems: [
          {
            id: 'mk-1',
            title: 'BKM Industries Corporate Profile Deck',
            category: 'Company Overview',
            description: 'High-level overview of packaging, shipbuilding, digital services, plant locations, and financial highlights.',
            pdfUrl: '/uploads/documents/annual-report-2024-25.pdf',
            downloadText: 'Download Profile (PDF)',
          },
          {
            id: 'mk-2',
            title: 'Official Brand Guidelines & Visual Kit',
            category: 'Brand Assets',
            description: 'Approved corporate marks, typography guidelines, and color standards for editorial publications.',
            pdfUrl: '/uploads/documents/corporate-governance-policy.pdf',
            downloadText: 'Download Kit (PDF)',
          },
        ],
        mediaGallery: [
          { id: 'mg-1', caption: 'Silvassa Automated Tin Cans Line', image: '/uploads/images/biz-tin-cans.svg', imageAlt: 'Tin Cans packaging facility' },
          { id: 'mg-2', caption: 'Six Inland Cargo Barges', image: '/uploads/images/biz-marine-barges.svg', imageAlt: 'Marine cargo barges' },
          { id: 'mg-3', caption: '5-Star Green Factory Award', image: '/uploads/images/award-green-factory.svg', imageAlt: 'Green Factory award' },
        ],
        mediaContact: {
          name: 'Corporate Communications Desk',
          email: 'media@bkmindustries.in',
          phone: '+91 33 4012 8801',
          address: '2A, Ganesh Chandra Avenue, 2nd Floor, Room No. 11, Kolkata – 700013, West Bengal, India',
        },
        contentBlocks: [],
      },
    },
  ];
}

function ensureNewSectionsSeeded() {
  const db = getDb();
  const now = new Date().toISOString();
  const pages = getNewSectionPages();

  const checkStmt = db.prepare('SELECT id FROM pages WHERE section_slug = ? AND page_slug = ?');
  const insertPage = db.prepare(`
    INSERT INTO pages (
      section_slug, page_slug, section_label, page_label, code, sort_order,
      page_title, main_heading, url_slug, status, seo_title, seo_description,
      featured_image, featured_image_alt, content_json, draft_json,
      published_at, updated_at, updated_by
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, ?, ?, 'Arjun Mehta')
  `);
  const insertRev = db.prepare(`
    INSERT INTO page_revisions (page_id, version_number, action, summary, page_title, main_heading, seo_title, seo_description, content_json, author_name, created_at)
    VALUES (?, 1, 'Initial Publish', 'Added website section to BKM CMS', ?, ?, ?, ?, ?, 'Arjun Mehta', ?)
  `);

  let added = 0;
  for (const p of pages) {
    if (checkStmt.get(p.section_slug, p.page_slug)) continue;
    const res = insertPage.run(
      p.section_slug, p.page_slug, p.section_label, p.page_label, p.code, p.sort_order,
      p.page_title, p.main_heading, p.url_slug, p.status, p.seo_title, p.seo_description,
      p.featured_image, p.featured_image_alt, JSON.stringify(p.content),
      now, now
    );
    insertRev.run(Number(res.lastInsertRowid), p.page_title, p.main_heading, p.seo_title, p.seo_description, JSON.stringify(p.content), now);
    added += 1;
  }

  // Ensure Header Navigation contains all 6 main sections in exact website order
  const ensureNavGroup = (label, url, sectionSlug, sortOrder, children) => {
    let parent = db.prepare("SELECT id FROM navigation WHERE location = 'header' AND parent_id IS NULL AND section_slug = ?").get(sectionSlug);
    if (!parent) {
      const r = db.prepare("INSERT INTO navigation (location, parent_id, label, url, section_slug, page_slug, sort_order, is_visible, open_new_tab) VALUES ('header', NULL, ?, ?, ?, NULL, ?, 1, 0)")
        .run(label, url, sectionSlug, sortOrder);
      parent = { id: Number(r.lastInsertRowid) };
      for (const ch of children) {
        db.prepare("INSERT INTO navigation (location, parent_id, label, url, section_slug, page_slug, sort_order, is_visible, open_new_tab) VALUES ('header', ?, ?, ?, ?, ?, ?, 1, 0)")
          .run(parent.id, ch.label, ch.url, sectionSlug, ch.pageSlug, ch.order);
      }
    } else {
      db.prepare('UPDATE navigation SET sort_order = ? WHERE id = ?').run(sortOrder, parent.id);
    }
  };

  ensureNavGroup('Who We Are', '/who-we-are/about-us', 'who-we-are', 1, []);
  ensureNavGroup('Our Businesses', '/our-businesses/overview', 'our-businesses', 2, []);
  ensureNavGroup('ESG & Sustainability', '/esg-sustainability/esg-overview', 'esg-sustainability', 3, [
    { label: 'ESG & Sustainability', url: '/esg-sustainability/esg-overview', pageSlug: 'esg-overview', order: 1 },
    { label: 'Community Initiatives', url: '/esg-sustainability/community-initiatives', pageSlug: 'community-initiatives', order: 2 },
    { label: 'Environmental Policies', url: '/esg-sustainability/environmental-policies', pageSlug: 'environmental-policies', order: 3 },
    { label: 'Workplace Safety', url: '/esg-sustainability/workplace-safety', pageSlug: 'workplace-safety', order: 4 },
  ]);
  ensureNavGroup('Investors', '/investors/investor-overview', 'investors', 4, []);
  ensureNavGroup('Careers', '/careers/overview', 'careers', 5, [
    { label: 'Careers & Culture', url: '/careers/overview', pageSlug: 'overview', order: 1 },
    { label: 'Open Positions', url: '/careers/open-positions', pageSlug: 'open-positions', order: 2 },
  ]);
  ensureNavGroup('Media', '/media/press-releases', 'media', 6, [
    { label: 'Press Releases & Investor Desk', url: '/media/press-releases', pageSlug: 'press-releases', order: 1 },
    { label: 'Newsroom & Media Kit', url: '/media/newsroom-media-kit', pageSlug: 'newsroom-media-kit', order: 2 },
  ]);

  if (added > 0) {
    console.log(`Seeded ${added} new CMS pages across ESG & Sustainability, Careers, and Media.`);
  }
}

module.exports = { ensureNewSectionsSeeded, getNewSectionPages };
