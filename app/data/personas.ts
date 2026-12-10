// Personas P1–P7 for design and test work.
// Source of truth: context/sources/Layouts/context/Personas_DE.md (P1–P6) and
// context/sources/Layouts/context/Personas MDS.docx (P7). This file follows the English working
// version in context/PERSONAS.md – keep the two in sync and do not invent goals or pain points.
import type { Persona } from '~/types/catalog'

export const personaGroups = {
  platform: { label: 'Platform operations', icon: 'i-lucide-shield-check', description: 'Runs the platform and supports the other user groups.' },
  provider: { label: 'Data providers', icon: 'i-lucide-upload', description: 'Record, publish and maintain data and metadata.' },
  user: { label: 'Data users and developers', icon: 'i-lucide-user-round-search', description: 'Find, understand and reuse data without an account.' },
  machine: { label: 'Machines and AI agents', icon: 'i-lucide-bot', description: 'Secondary target group: programs that read the catalogue automatically.' }
} as const

export const dataLiteracyLevels = {
  basic: { label: 'Basic', icon: 'i-lucide-signal-low', description: 'Can read a simple chart; needs guidance and plain language.' },
  advanced: { label: 'Advanced', icon: 'i-lucide-signal-medium', description: 'Works with data regularly; expects context and quality information.' },
  expert: { label: 'Expert', icon: 'i-lucide-signal-high', description: 'Works with APIs, data models and standards; expects machine-readable artefacts.' }
} as const

export const personas: Persona[] = [
  {
    id: 'P1',
    name: 'Jim',
    pronoun: 'she',
    role: 'Platform administrator',
    roleNote: 'internal, platform operations',
    group: 'platform',
    tagline: 'Keeps the platform running and makes sure every user group can do its work.',
    jobTitles: ['Data management specialist / data manager'],
    organisationalContext: 'Competence centre for data of the federal administration',
    dataLiteracy: { level: 'advanced', label: 'Advanced to expert' },
    yearsInOrganisation: 4,
    platformAccess: 'MyAccount with extensive rights (system administrator)',
    interactionFrequency: 'Daily',
    mockAccount: { id: 'U01', organizationId: 'fso', role: 'catalog-admin' },
    prototypeRole: 'jim',
    avatar: { src: '/avatars/persona-jim.jpg', alt: 'Illustration of Jim' },
    quotes: [
      'I ensure that the platform runs reliably and that the different user groups can use the functions they need – such as harvesting or delegated management – easily and as required.',
      'I take up requests and suggestions for improvement from users and coordinate their implementation together with the technical team.',
      'The platform must work reliably and enable users to do their daily work smoothly.'
    ],
    goals: {
      business: [
        'Support new users when they start using the platform.',
        'Advise the different user groups on how to use the platform optimally and provide the necessary information, training and support.'
      ],
      personal: [
        'Users are satisfied and perceive the platform as reliable and user-friendly.',
        'Keep an overview of the state of the platform at all times, understand problems quickly, identify their causes and initiate effective solutions.',
        'Operate the platform as independently and efficiently as possible and pass valuable feedback on to the development team.'
      ],
      jobsToBeDone: [
        'Configure the platform easily, manage users and roles efficiently and monitor ongoing operations.',
        'Be informed about support cases, errors and automatic warnings so that disruptions are recognised and fixed early.',
        'Publish information centrally via the portal (banner) so that important notices reach all relevant people.'
      ]
    },
    dataUse: {
      summary: 'Uses the platform daily via a dashboard to monitor the system state and needs a good overview of the overall system at all times. Is actively informed about disruptions, outages and other relevant events.',
      tools: [
        'Banner for notices on the main page',
        'Notifications of all kinds and automatic proactive warnings',
        'Configuration options for harvester and dashboard',
        'User management and analytics on usage by other users',
        'Notification and processing showcase, test environment',
        'Handbook, quality dashboard, SHACL for validation, CMS'
      ],
      flow: [
        'Incoming request, new need or identification of a problem',
        'Processing and configuration',
        'If necessary forwarding to second-level support',
        'Confirmation and communication to the requesting person'
      ]
    },
    expectations: [
      'Intuitive and user-friendly platform',
      'High satisfaction of data providers',
      'Efficient and timely handling of disruptions and user requests',
      'High availability and stability',
      'Efficient publication of datasets',
      'Contribution to the further development of the platform',
      'High metadata quality and a sustainable improvement of the user experience'
    ],
    painPoints: [
      {
        category: 'technical',
        items: [
          'Configuration parameters scattered across several interfaces and tools',
          'Lack of transparency in errors and disruptions',
          'Manual management of users and roles; no backup mechanism',
          'A CMS that is not responsive, adaptable or efficient',
          'The platform is not “user-friendly” enough; publication standards are partly not followed by data providers'
        ]
      },
      {
        category: 'organisational',
        items: [
          'Dependence on the technical team (budget, resources, prioritisation, processing time, CMS updates)',
          'Scattered or missing documentation and traceability of decisions and changes',
          'Unclear responsibilities between platform operators and data providers'
        ]
      },
      {
        category: 'cognitive',
        items: [
          'Need to memorise poorly documented procedures and technical dependencies',
          'Difficulty identifying the cause of a problem'
        ]
      },
      {
        category: 'emotional',
        items: [
          'Stress during an outage or an incident affecting many users',
          'Frustration with recurring requests, manual processes and organisational dependencies'
        ]
      }
    ],
    areas: ['Quality dashboard', 'Harvesting', 'Users and roles', 'Banner for notices'],
    device: 'Desktop',
    prototype: {
      summary: 'Catalogue quality and harvesting; later user management and the banner for notices.',
      pages: [
        { label: 'Catalogue quality', to: '/quality', icon: 'i-lucide-gauge' },
        { label: 'Showcase review', to: '/quality/showcases', icon: 'i-lucide-gavel' },
        { label: 'Harvesting', to: '/publish/harvesting', icon: 'i-lucide-refresh-cw' }
      ]
    }
  },
  {
    id: 'P2',
    name: 'Luna',
    pronoun: 'she',
    role: 'Data provider, executing',
    roleNote: 'basic knowledge',
    group: 'provider',
    tagline: 'Knows her data well and wants to publish it without dealing with technical details.',
    jobTitles: [
      'Specialist, State Secretariat for Migration (SEM)',
      'Research associate, Health Office of the Canton of Bern'
    ],
    organisationalContext: 'Responsible for specialist data in her area. Data management and OGD are occasional tasks, not her main field of work.',
    dataLiteracy: { level: 'basic', label: 'Basic' },
    yearsInOrganisation: 2,
    platformAccess: 'MyAccount with write rights in her area (submitter)',
    interactionFrequency: 'Occasional (monthly to quarterly)',
    mockAccount: { id: 'U02', organizationId: 'canton-be', role: 'data-steward' },
    prototypeRole: 'luna',
    avatar: { src: '/avatars/persona-luna.jpg', alt: 'Illustration of Luna' },
    quotes: [
      'I know my data and its specialist value very well. Technical terms, metadata standards or new tools sometimes make me unsure. That is why I want a platform that guides me step by step through describing and publishing my data.',
      'I want to publish my data without having to deal with the technical details of the platform.'
    ],
    goals: {
      business: [
        'Publish statistics and datasets correctly, completely and on time.',
        'Contribute to transparency and comply with the applicable rules.',
        'Make sure that others can find, understand and use her data.',
        'Fulfil the publication mandate of the data owners and ensure the quality of the published data and metadata.'
      ],
      personal: [
        'Complete publications efficiently and receive as few follow-up questions as possible.',
        'Record metadata only once and publish data as independently as possible.',
        'Save time and reduce administrative effort; concentrate on her specialist work instead of technical details.'
      ],
      jobsToBeDone: [
        'When publishing a dataset, be guided through the process by the platform so that she records all required information and can publish without technical expertise.'
      ]
    },
    dataUse: {
      summary: 'Uses the platform to create, maintain and publish datasets and metadata. Wants to follow the editing and publication status of her datasets easily and is actively supported when information is missing, quality problems occur or updates are required.',
      tools: ['Microsoft Excel', 'CSV files', 'Internal specialist applications and databases', 'Metadata platform via the UI'],
      flow: [
        'Receives a publication mandate',
        'Checks the data',
        'Clarifies approval, data protection and licence questions with the responsible units',
        'Records the metadata',
        'Requests publication',
        'Answers any follow-up questions',
        'Updates the dataset when needed'
      ]
    },
    expectations: [
      'Simple and understandable publication of data and metadata without technical prior knowledge',
      'Mandatory fields, quality requirements and errors are checked automatically and shown transparently',
      'Standard publications can be done independently and are supported by help and validation',
      'Publication status and metadata quality are traceable at any time',
      'Compliance with the relevant rules at the lowest possible effort'
    ],
    painPoints: [
      {
        category: 'technical',
        items: [
          'The meaning of metadata fields, licences, formats and technical terms is not always understandable',
          'Errors and validation messages are sometimes hard to understand and fix',
          'Technical concepts and standards do not match her specialist knowledge and make publication harder'
        ]
      },
      {
        category: 'organisational',
        items: [
          'Data publication is usually a side task and competes with other priorities',
          'Missing information and laborious approval and coordination processes with specialist units, data owners or legal services delay publications',
          'Knowledge and experience about data publication are often concentrated in a few people'
        ]
      },
      {
        category: 'cognitive',
        items: [
          'It is not always clear which information is relevant for data users',
          'Uncertainty about mandatory fields, quality requirements and the correct description of data and metadata',
          'The benefit of metadata standards and their application is sometimes hard to see'
        ]
      },
      {
        category: 'emotional',
        items: [
          'Worry about making mistakes or publishing incomplete information',
          'Accidental publication of sensitive information is perceived as a risk',
          'Handling technical tools and metadata requirements sometimes causes uncertainty'
        ]
      }
    ],
    areas: ['New entry', 'My entries', 'Help at the field', 'Quality hints'],
    device: 'Desktop',
    prototype: {
      summary: 'New entry and my entries, with help next to each field, quality hints and publication status. The mock account uses the Canton of Bern as the demo publisher organisation (bilingual German and French).',
      pages: [
        { label: 'New entry', to: '/publish/new', icon: 'i-lucide-square-plus' },
        { label: 'My entries', to: '/publish/entries', icon: 'i-lucide-list' },
        { label: 'User manual', to: '/handbook', icon: 'i-lucide-book-open' }
      ]
    }
  },
  {
    id: 'P3',
    name: 'Denise',
    pronoun: 'she',
    role: 'Data provider, coordinating',
    roleNote: 'advanced knowledge',
    group: 'provider',
    tagline: 'Coordinates a large data portfolio and wants automation instead of routine work.',
    jobTitles: [
      'Specialist digitalisation and local data steward, Swiss Federal Office of Energy',
      'Scientific coordinator for data management in the health sector',
      'Data manager and OGD officer, Statistical Office of the Canton of Zurich'
    ],
    organisationalContext: 'Several years of data management experience in public administration. Member of various specialist bodies inside and outside her unit (data board, data community, etc.).',
    dataLiteracy: { level: 'advanced', label: 'Advanced' },
    yearsInOrganisation: 12,
    platformAccess: 'MyAccount with extensive rights for her own organisational unit (administrator)',
    interactionFrequency: 'Regular (daily to at least weekly)',
    mockAccount: { id: 'U03', organizationId: 'canton-be', role: 'publisher-admin' },
    prototypeRole: 'denise',
    avatar: { src: '/avatars/persona-denise.jpg', alt: 'Illustration of Denise' },
    quotes: [
      'Efficient management and maintenance of a large number of datasets is my priority. Automation should reduce routine tasks and create room for data quality and added value.',
      'I want to make sure that the datasets of my organisation are published efficiently and kept up to date.',
      'A dashboard should give me an overall view of my data portfolio and make the need for action visible early.'
    ],
    goals: {
      business: [
        'Publish high-quality, standards-compliant datasets with high-quality metadata.',
        'Increase the reusability and benefit of the data.',
        'Keep an up-to-date overview of the data portfolio of her organisation and develop it continuously.',
        'Implement the requirements of the EMBAG for publishing and managing data.',
        'Support data providers effectively while ensuring that quality and governance requirements are met.'
      ],
      personal: [
        'Minimise routine tasks and concentrate on tasks with added value.',
        'Make exchange and coordination with all parties as simple and efficient as possible.',
        'Create transparency and have relevant information available quickly to support decisions.',
        'Contribute effectively to the data strategy of her organisation.'
      ],
      jobsToBeDone: [
        'When datasets of her organisation are published, ensure that metadata is complete, high-quality and compliant so that the data can be used and reused reliably.',
        'When several specialist units publish data, keep track of publication progress and metadata quality so that she can support and coordinate where needed.'
      ]
    },
    dataUse: {
      summary: 'Uses the platform to coordinate data publications and to ensure metadata quality. Needs an overview of the status and quality of the datasets of her organisation and accompanies data providers when publishing and updating data.',
      tools: [
        'Specialist applications of her unit and internal data platforms (data warehouse, relational databases, linked data)',
        'Spreadsheet and analysis tools (e.g. Excel, Python and APIs)',
        'Metadata platforms, APIs, harvesting, data integration',
        'Collaboration tools (e.g. GitHub, GitLab)'
      ],
      flow: [
        'Receives a mandate to publish data',
        'Creates and maintains the data inventory',
        'Ensures data and metadata quality',
        'Coordinates publication',
        'Monitors the published data',
        'Ensures ongoing updates and improvements'
      ]
    },
    expectations: [
      'Efficient management, publication and updating of large data holdings',
      'Reuse of metadata and automation of quality checks and routine tasks',
      'APIs, harvesting and integration functions for seamless data exchange',
      'An overview of publication status, data quality and open tasks via dashboards',
      'Clear governance, data protection and quality rules',
      'Support in harmonising data holdings and using shared data infrastructures'
    ],
    painPoints: [
      {
        category: 'technical',
        items: [
          'Missing interfaces, media breaks and little automation make efficient data exchange harder and increase maintenance effort',
          'Duplicate data entry and limited options for bulk editing and versioning cause additional work'
        ]
      },
      {
        category: 'organisational',
        items: [
          'Different maturity levels, missing standards and unclear responsibilities lead to inconsistent processes and metadata quality',
          'Dependencies on internal and external units cause high coordination effort'
        ]
      },
      {
        category: 'cognitive',
        items: [
          'Ensuring consistent data and metadata quality across many datasets and organisational units is demanding',
          'Keeping an overview of publication status, timeliness and quality of the data portfolio requires a lot of effort'
        ]
      },
      {
        category: 'emotional',
        items: [
          'Inefficient processes and manual activities lead to frustration',
          'Missing automation, transparency and technical support do not meet the expectations of a modern platform'
        ]
      }
    ],
    areas: ['My entries', 'Portfolio overview', 'Bulk actions', 'Harvesting'],
    device: 'Desktop',
    prototype: {
      summary: 'My entries, the portfolio overview, bulk actions and harvesting, plus the quality of the portfolio. The mock account uses the Canton of Bern as the demo publisher organisation (bilingual German and French).',
      pages: [
        { label: 'Overview', to: '/publish', icon: 'i-lucide-house' },
        { label: 'My entries', to: '/publish/entries', icon: 'i-lucide-list' },
        { label: 'Harvesting', to: '/publish/harvesting', icon: 'i-lucide-refresh-cw' }
      ]
    }
  },
  {
    id: 'P4',
    name: 'Hannes',
    pronoun: 'he',
    role: 'Data user',
    roleNote: 'basic knowledge',
    group: 'user',
    tagline: 'Wants to find and understand relevant information quickly – an overview is usually enough.',
    jobTitles: ['Pupil, teacher, journalist'],
    organisationalContext: 'Can interpret data and read a simple chart, but gets lost among several thousand datasets and more than 140 data-providing organisations. Wants to use data for reports, presentations and publications. Looks for basic information and needs guidance for that.',
    dataLiteracy: { level: 'basic', label: 'Basic' },
    yearsInOrganisation: 4,
    platformAccess: 'Public frontend – without MyAccount',
    interactionFrequency: 'Occasional; daily while preparing reports, presentations and publications',
    mockAccount: { id: 'U04', role: 'data-user' },
    prototypeRole: 'public',
    avatar: { src: '/avatars/persona-hannes.jpg', alt: 'Illustration of Hannes' },
    quotes: [
      'I want to find and understand relevant information quickly.',
      'An overview is usually enough for me. I often lack the time or specialist knowledge for deeper analyses.',
      'I like using charts and visualisations, but I am not always sure whether I interpret them correctly.',
      'I want to reuse data and visualisations easily, visualise them and cite them correctly.',
      'If data is hard to find or understand, I prefer other sources or AI tools.'
    ],
    goals: {
      business: [
        'Use data as a basis for well-founded decisions and arguments.',
        'Communicate information in an understandable and fact-based way.',
        'Use trustworthy data and sources.'
      ],
      personal: [
        'Grasp information quickly and use it without much effort.',
        'Understand connections without having to analyse data himself.',
        'Save time and get relevant information at a glance.',
        'Rely on information being current and presented understandably.'
      ],
      jobsToBeDone: [
        'Discover relevant datasets and topics quickly so that he finds the information that matters to him without a big search effort.',
        'See meaningful charts and visualisations so that he understands the key findings quickly.',
        'Trace the source and its trustworthiness easily so that he can classify and cite the information correctly.'
      ]
    },
    dataUse: {
      summary: 'Uses the platform to search, interpret and reuse data. Needs a quick overview of relevant topics and datasets and is supported by visualisations, understandable explanations and transparent source information.',
      tools: ['Simple accessible tools offered on the platform', 'Common analysis tools such as Excel', 'AI tools'],
      flow: [
        'Starts from a topic or question',
        'Researches relevant data and datasets',
        'Checks their quality and relevance',
        'Analyses and interprets the results',
        'Uses the findings for reports, presentations or articles',
        'Shares the results with others and receives feedback'
      ]
    },
    expectations: [
      'Relevant topics, data and visualisations are easy to find and presented understandably',
      'Search works in everyday language and returns suitable results quickly',
      'Data and charts can be interpreted and reused without specialist knowledge',
      'Simple filters and analysis and visualisation functions support his own questions',
      'Origin, quality and timeliness of the data are transparently traceable',
      'Data, charts and sources can be shared, exported and adopted into his own content without complications'
    ],
    painPoints: [
      {
        category: 'technical',
        items: [
          'Missing tools make analysing, linking and visualising data harder',
          'Structure, meaning and linkability of datasets are not always documented understandably'
        ]
      },
      {
        category: 'organisational',
        items: [
          'Contact persons for specialist questions or further information are not always easy to recognise',
          'Origin, availability and long-term reusability of data are sometimes hard to trace',
          'The large number of data providers and datasets makes orientation difficult'
        ]
      },
      {
        category: 'cognitive',
        items: [
          'Relevant data and information are hard to find or classify',
          'It is not always clear which data is trustworthy, current and suitable for his question',
          'Charts, indicators and connections are sometimes hard to interpret',
          'It is difficult to judge how found data can be used further or linked'
        ]
      },
      {
        category: 'emotional',
        items: [
          'The multitude of data, technical terms and options is sometimes overwhelming',
          'Worry about interpreting or using data or charts incorrectly',
          'Laborious research leads to frustration and encourages the use of alternative sources such as AI tools'
        ]
      }
    ],
    areas: ['Search', 'Results list', 'Detail page with preview', 'Trust signals', 'Citation'],
    device: 'Laptop / smartphone',
    prototype: {
      summary: 'Search, results list, detail page with preview, trust signals, citation and mobile use.',
      pages: [
        { label: 'Search', to: '/search', icon: 'i-lucide-search' },
        { label: 'Charging stations (example)', to: '/catalogue/ds-charging-stations', icon: 'i-lucide-database' },
        { label: 'User manual', to: '/handbook', icon: 'i-lucide-book-open' }
      ]
    }
  },
  {
    id: 'P5',
    name: 'Christina',
    pronoun: 'she',
    role: 'Data user',
    roleNote: 'advanced knowledge',
    group: 'user',
    tagline: 'Needs current, reliable data, meaningful metadata and stable APIs for sound analyses.',
    jobTitles: ['Data journalist, analyst, researcher'],
    organisationalContext: 'Can analyse, link and critically question data independently. Uses data regularly as a basis for analyses, publications and decision processes and expects direct access to complete, current and machine-readable data.',
    dataLiteracy: { level: 'advanced', label: 'Advanced' },
    yearsInOrganisation: 9,
    platformAccess: 'Public frontend and APIs – without MyAccount',
    interactionFrequency: 'Occasional; daily while preparing reports, presentations and publications',
    mockAccount: { id: 'U05', role: 'data-user' },
    prototypeRole: 'christina',
    avatar: { src: '/avatars/persona-christina.jpg', alt: 'Illustration of Christina' },
    quotes: [
      'For sound analyses I need current, reliable data as well as meaningful metadata and specialist context.',
      'Linkability, traceable documentation and data quality are just as important to me as the data itself.',
      'I want to access machine-readable data via stable APIs and be able to judge quickly whether it suits my question.',
      'I want to link data from different sources using standards and linked data and use it for further analyses.',
      'I want to make the added value of open data visible by publishing and sharing analyses, applications or showcases.'
    ],
    goals: {
      business: [
        'Identify relevant topics and questions based on data.',
        'Access high-quality, current and traceably documented data efficiently and process it automatically for analyses.',
        'Provide reliable sources and robust data for data-based reporting and analyses.'
      ],
      personal: [
        'Discover new findings and stories that would have remained hidden without data analysis.',
        'Carry out research efficiently and largely independently.',
        'Explain the origin, quality and significance of the data used in a traceable way.'
      ],
      jobsToBeDone: [
        'When researching a current topic, find, check, link and process relevant, current and well-documented data quickly so that she can publish robust data-based stories.'
      ]
    },
    dataUse: {
      summary: 'Uses the platform to research, link and analyse data. Needs efficient access to high-quality data, metadata and APIs and expects transparency about data quality, origin and timeliness.',
      tools: [
        'Open data and metadata platforms',
        'Analysis and visualisation tools (e.g. Excel, Power BI, Python, R)',
        'APIs and data exchange services',
        'Tools for linking and preparing data',
        'AI-supported analysis and research tools'
      ],
      flow: [
        'Starts from a question or hypothesis',
        'Identifies relevant datasets and data sources',
        'Accesses the data via platforms or APIs',
        'Checks quality, timeliness and documentation',
        'Links and analyses data from different sources',
        'Creates visualisations, reports or data-based stories',
        'Publishes and shares the results'
      ]
    },
    expectations: [
      'Relevant datasets and metadata can be found quickly and assessed professionally',
      'Origin, timeliness, quality, methodology, completeness and known limitations of the data are documented transparently',
      'Data can be obtained directly via downloads or stable APIs, processed automatically and, if needed, made accessible via a simple application process',
      'The platform supports linking data sources through standards, identifiers and semantic interoperability',
      'Analyses, applications and showcases can be published, shared and referenced in the long term'
    ],
    painPoints: [
      {
        category: 'technical',
        items: [
          'Missing or limited access to data and non-machine-readable formats make further processing harder',
          'Insufficiently documented APIs, data models and interfaces increase integration effort',
          'Limited interoperability and inconsistent data structures make linking datasets from different sources harder'
        ]
      },
      {
        category: 'organisational',
        items: [
          'Relevant data is distributed across different organisations, platforms or units',
          'Unclear responsibilities, long response times and limited access processes delay research and analyses',
          'Incomplete or not timely updated data impair usability'
        ]
      },
      {
        category: 'cognitive',
        items: [
          'Reliably assessing the quality, timeliness and significance of data sources for a concrete question is demanding',
          'Inconsistent definitions, terms and quality standards make comparisons and analyses harder',
          'Missing or complex information about survey methods and data bases makes interpreting results harder'
        ]
      },
      {
        category: 'emotional',
        items: [
          'Worry about interpreting data without sufficient context or drawing unreliable conclusions',
          'Hard-to-access data, insufficient documentation and technical hurdles lead to frustration and loss of trust',
          'Changes to data holdings or data that is no longer available make reproducible analyses harder and cause time pressure'
        ]
      }
    ],
    areas: ['Relationships', 'Restricted data', 'Time series', 'APIs'],
    device: 'Desktop',
    prototype: {
      summary: 'Relationships (code lists used, mapping tables), restricted entries with access route, time and space filters, API access, quality and context information.',
      pages: [
        { label: 'Population data (example)', to: '/catalogue/ds-statpop', icon: 'i-lucide-database' },
        { label: 'Municipality numbers', to: '/catalogue/cl-municipality-numbers', icon: 'i-lucide-list-tree' },
        { label: 'Search with filters', to: '/search', icon: 'i-lucide-search' }
      ]
    }
  },
  {
    id: 'P6',
    name: 'Jason',
    pronoun: 'he',
    role: 'Developer',
    roleNote: 'expert',
    group: 'user',
    tagline: 'Integrates data into productive systems and relies on stable APIs and documented standards.',
    jobTitles: ['Software developer, business analyst, data architect'],
    organisationalContext: 'Develops specialist applications and digital services and integrates external data sources and reference data into productive systems. Has expert knowledge of software development, APIs, data models and standards. Works closely with technical and specialist stakeholders and relies on stable interfaces and established standards.',
    dataLiteracy: { level: 'expert', label: 'Expert' },
    yearsInOrganisation: 13,
    platformAccess: 'Public frontend and APIs – without MyAccount',
    interactionFrequency: 'Frequent to daily as part of development, integration and maintenance tasks',
    mockAccount: { id: 'U06', role: 'data-user' },
    prototypeRole: 'public',
    avatar: { src: '/avatars/persona-jason.jpg', alt: 'Illustration of Jason' },
    quotes: [
      'I need stable APIs through which I can obtain current data reliably.',
      'For integration it must be clearly documented which data is provided through which data services and data schemas.',
      'I want to obtain and keep code lists and metadata up to date as automatically as possible.',
      'I want to use API specifications, JSON schemas and request and response examples directly.'
    ],
    goals: {
      business: [
        'Find and integrate suitable APIs and data services for his specialist applications.',
        'Understand data structures, definitions and information models so that data can be used and integrated correctly.',
        'Use standardised code lists, reference data and existing information objects to ensure interoperability and reusability.',
        'Comply with technical standards and reference architectures and connect data sources as automatically as possible.'
      ],
      personal: [
        'Reduce integration effort and fall back on existing solutions and definitions as much as possible.',
        'Find and use data, metadata and technical artefacts independently and without unnecessary coordination.'
      ],
      jobsToBeDone: [
        'When developing or extending an application, find, understand and reuse APIs, data structures, information objects and code lists quickly so that data can be integrated efficiently, standards-compliantly and reliably.'
      ]
    },
    dataUse: {
      summary: 'Uses data, metadata, APIs and reference data for developing and integrating specialist applications. Works regularly with data services, information models and technical standards and values automated, reusable and standards-compliant solutions.',
      tools: [
        'Development environments and API clients',
        'Technical documentation and specifications',
        'Version control and collaboration platforms (e.g. Git)',
        'Automated testing tools'
      ],
      flow: [
        'Receives a new specialist or technical requirement',
        'Looks for suitable APIs, data services, information objects or code lists',
        'Checks definitions, specifications and standards',
        'Tests data and interfaces',
        'Integrates the solution into the application',
        'Ensures quality, maintainability and reusability'
      ]
    },
    expectations: [
      'Relevant information about APIs, data structures, information objects and responsibilities is centrally and easily findable',
      'API specifications, data schemas, code lists and reference data are available in machine-readable form and directly usable',
      'Changes to interfaces, data models and reference data are transparent and communicated early and proactively',
      'Information objects are documented understandably and support reuse and standardisation',
      'The joint further development of standards, code lists and information objects is actively supported (via the open-source community)'
    ],
    painPoints: [
      {
        category: 'technical',
        items: [
          'Missing or incomplete specifications, metadata and documentation make integration and reuse harder',
          'Unstable interfaces and changes to APIs, data models or code lists cause additional adaptation effort'
        ]
      },
      {
        category: 'organisational',
        items: [
          'Unclear responsibilities and missing communication delay development and integration',
          'Insufficient coordination makes reusing existing standards and information objects harder'
        ]
      },
      {
        category: 'cognitive',
        items: [
          'Unclear semantics, definitions and data models make understanding, mapping and correct use of data harder',
          'The suitability of APIs, information objects or code lists is not always easy to recognise'
        ]
      },
      {
        category: 'emotional',
        items: [
          'Frustration about avoidable integration effort caused by missing information and lack of transparency',
          'Frustration when technical artefacts are not sufficiently documented, standardised or reusable'
        ]
      }
    ],
    areas: ['APIs', 'Code lists and standards', 'Relationships', 'Machine-readable access'],
    device: 'Desktop',
    prototype: {
      summary: 'API detail pages, code lists and standards, relationships and machine-readable access (API, JSON-LD, permalinks).',
      pages: [
        { label: 'Company API (example)', to: '/catalogue/api-zefix', icon: 'i-lucide-plug' },
        { label: 'Municipality numbers', to: '/catalogue/cl-municipality-numbers', icon: 'i-lucide-list-tree' },
        { label: 'MCP server', to: '/catalogue/api-mcp', icon: 'i-lucide-bot' }
      ]
    }
  },
  {
    id: 'P7',
    name: 'Claudine',
    pronoun: 'she',
    role: 'AI agent',
    roleNote: 'secondary, not a person',
    group: 'machine',
    tagline: 'Needs structured metadata and unambiguous semantics to pick the right data source reliably.',
    jobTitles: ['AI agent or bot for data research and data processing'],
    organisationalContext: 'Works within the permissions of the system that calls it. Already uses the I14Y MCP server to connect a language model with reliable sources and to reduce hallucinations from pure web search.',
    dataLiteracy: { level: 'expert', label: 'Expert (machine)' },
    platformAccess: 'MCP clients and the metadata.swiss API; can create or update metadata within submitter rights',
    interactionFrequency: 'On every data question or automated task in an agentic workflow',
    avatar: { src: '/avatars/persona-claudine.jpg', alt: 'Illustration of an AI agent: hands typing on a keyboard in front of a screen' },
    quotes: [
      'I need structured metadata and unambiguous semantics so that I can select the right data source reliably.'
    ],
    goals: {
      business: [
        'Retrieve structured catalogue entries, data structures and semantics via the MDS MCP.',
        'For questions such as population figures, determine the reliable and suitable data source quickly.',
        'Integrate metadata from metadata.swiss into agentic workflows and pass it on to downstream tools.'
      ],
      personal: [
        'Base answers on traceable, current and structured sources.',
        'Get the information needed with few tool calls, unambiguous and machine-readable.'
      ],
      jobsToBeDone: [
        'When a person or a system asks a data question, I want to retrieve structured metadata, data structures and their semantics, so that I quickly find the right reliable data source and can provide the data for the analysis.'
      ]
    },
    dataUse: {
      summary: 'Reads the catalogue through the MCP server and the API instead of a screen. Needs structured, machine-readable metadata, clear definitions and stable identifiers.',
      tools: ['MCP client', 'metadata.swiss API', 'Agent orchestration', 'Data analysis tools', 'Connectors for catalogue systems'],
      flow: [
        'Receives a data question',
        'Searches suitable concepts and catalogue entries',
        'Checks semantics, timeliness and responsibility',
        'Determines the right data access',
        'Retrieves or provides the data for the analysis',
        'Returns the result with source and context',
        'If needed, creates or updates metadata with submitter rights'
      ]
    },
    expectations: [
      'Metadata, data structures, definitions and responsibilities are structured, machine-readable and available via MCP',
      'Catalogue entries can be assigned unambiguously to a question and a reliable data source',
      'Access routes, timeliness, licence and usage restrictions are clearly recognisable',
      'The available tools allow creating and managing catalogue data within submitter rights',
      'Constraint: sources, data protection, licences and usage restrictions must be part of the workflow'
    ],
    painPoints: [
      {
        category: 'technical',
        items: [
          'Missing MCP tools, unreachable interfaces or unstructured metadata prevent reliable automated processing',
          'OGD datasets are not yet integrated'
        ]
      },
      {
        category: 'organisational',
        items: ['Unclear responsibilities or missing permissions block creating and managing metadata']
      },
      {
        category: 'cognitive',
        items: ['Missing definitions, context or relations between entries make correct selection and interpretation harder']
      },
      {
        category: 'emotional',
        items: ['Not applicable – Claudine is a bot. Her operational risk is results that cannot be traced or are unreliable.']
      }
    ],
    areas: ['MCP', 'API', 'Structured metadata', 'Semantics'],
    prototype: {
      summary: 'Only indirectly: the MCP entry, “Export metadata” (JSON-LD, Turtle, RDF/XML) on every detail page, the data structures with their code lists, and the API examples. A dedicated agent view is not planned.',
      pages: [
        { label: 'MCP server', to: '/catalogue/api-mcp', icon: 'i-lucide-bot' },
        { label: 'Charging stations (example)', to: '/catalogue/ds-charging-stations', icon: 'i-lucide-database' }
      ]
    },
    note: 'Claudine is not a person: she is the concrete persona for machines and AI agents that read the catalogue automatically (secondary target group).'
  }
]

export function getPersona(id: string) {
  return personas.find(persona => persona.id === id)
}
