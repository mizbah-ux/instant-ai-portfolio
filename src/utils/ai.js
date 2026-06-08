/**
 * AI Portfolio Data Refinement Agent
 */

const PROFESSION_THEMES = {
  'software-engineer': {
    primaryColor: '#8b5cf6', // Indigo/Purple
    secondaryColor: '#3b82f6', // Blue
    accentColor: '#10b981', // Emerald
    bgColor: '#08080c',
    textColor: '#f3f4f6',
    fontFamily: 'Outfit, sans-serif'
  },
  'uiux-designer': {
    primaryColor: '#ec4899', // Pink
    secondaryColor: '#8b5cf6', // Violet
    accentColor: '#f59e0b', // Amber
    bgColor: '#0a050d',
    textColor: '#f9fafb',
    fontFamily: 'Outfit, sans-serif'
  },
  'product-manager': {
    primaryColor: '#3b82f6', // Blue
    secondaryColor: '#06b6d4', // Cyan
    accentColor: '#f43f5e', // Rose
    bgColor: '#060a12',
    textColor: '#f3f4f6',
    fontFamily: 'Outfit, sans-serif'
  },
  'data-scientist': {
    primaryColor: '#06b6d4', // Cyan
    secondaryColor: '#3b82f6', // Blue
    accentColor: '#10b981', // Emerald
    bgColor: '#04080f',
    textColor: '#e2e8f0',
    fontFamily: 'Outfit, sans-serif'
  },
  'growth-marketer': {
    primaryColor: '#f59e0b', // Amber
    secondaryColor: '#e11d48', // Rose
    accentColor: '#8b5cf6', // Purple
    bgColor: '#0b060d',
    textColor: '#f8fafc',
    fontFamily: 'Outfit, sans-serif'
  },
  'content-writer': {
    primaryColor: '#14b8a6', // Teal
    secondaryColor: '#f43f5e', // Rose
    accentColor: '#3b82f6', // Blue
    bgColor: '#060c0e',
    textColor: '#f1f5f9',
    fontFamily: 'Outfit, sans-serif'
  }
};

/**
 * Simulates a high-performance AI copywriter refining raw form inputs.
 * Accepts raw inputs and returns a strictly structured, polished, and validated JSON payload.
 */
export async function refinePortfolioData(rawData, profession = 'software-engineer') {
  // Simulate network latency of the LLM call
  await new Promise(resolve => setTimeout(resolve, 2000));

  const theme = PROFESSION_THEMES[profession] || PROFESSION_THEMES['software-engineer'];
  
  // AI bio rewriting templates
  const rawBio = rawData.bio?.aboutMe || '';
  const rawIntro = rawData.bio?.shortIntro || '';
  const fullName = rawData.personal?.fullName || 'John Doe';
  const rawTitle = rawData.personal?.title || 'Professional';

  let aiShortIntro = rawIntro || `Transforming complex requirements into elegant, scalable digital experiences.`;
  let aiAboutMe = rawBio || `I am an ambitious ${rawTitle} with a passion for building robust products. Focused on optimization, user experience, and modern architecture design.`;

  // Apply copywriter extensions
  if (profession === 'software-engineer') {
    aiShortIntro = rawIntro 
      ? `Architecting resilient software systems. ${rawIntro}`
      : `Full-Stack Engineer building high-performance distributed systems, robust APIs, and interactive user interfaces.`;
    aiAboutMe = rawBio
      ? `Senior developer centered on modern web technologies. ${rawBio}`
      : `Passionate engineer focused on clean code, test-driven development, and scalable cloud architectures. Specializing in modern JS frameworks, back-end APIs, and database tuning.`;
  } else if (profession === 'uiux-designer') {
    aiShortIntro = rawIntro
      ? `Designing human-centric digital interfaces. ${rawIntro}`
      : `Creative UI/UX Designer crafting immersive digital journeys, elegant visual languages, and seamless design systems.`;
    aiAboutMe = rawBio
      ? `Visual designer with a background in cognitive design. ${rawBio}`
      : `Detail-oriented designer blending aesthetic elegance with user psychology. Committed to constructing accessible, intuitive interfaces and robust design components across platforms.`;
  } else if (profession === 'product-manager') {
    aiShortIntro = rawIntro
      ? `Driving product strategy from inception to launch. ${rawIntro}`
      : `Product Manager steering complex cross-functional teams to build, scale, and deliver impact-driven client products.`;
    aiAboutMe = rawBio
      ? `Technical PM focused on data-driven metrics. ${rawBio}`
      : `Empathetic product leader combining analytical insights, customer discovery, and engineering blueprints to ship high-impact features and drive business growth.`;
  } else if (profession === 'data-scientist') {
    aiShortIntro = rawIntro
      ? `Extracting actionable intelligence. ${rawIntro}`
      : `Data Scientist specializing in predictive modeling, statistical learning, and distributed analytical pipelines.`;
    aiAboutMe = rawBio
      ? `Data practitioner centered on actionable metrics. ${rawBio}`
      : `Passionate analytics lead focused on building clean data pipelines, deploying robust machine learning models, and translating complex metrics into strategic business insights.`;
  } else if (profession === 'growth-marketer') {
    aiShortIntro = rawIntro
      ? `Driving performance and acquisition. ${rawIntro}`
      : `Growth Marketer building and optimizing multi-channel acquisition funnels, conversion loops, and customer journeys.`;
    aiAboutMe = rawBio
      ? `Performance marketer focused on ROI optimization. ${rawBio}`
      : `Strategic marketer specializing in paid acquisition, search engine optimization, content loops, and conversion rate optimization (CRO) driven by rigorous A/B testing and cohort analysis.`;
  } else if (profession === 'content-writer') {
    aiShortIntro = rawIntro
      ? `Crafting compelling narratives. ${rawIntro}`
      : `Content Writer specializing in technical copywriting, SEO content strategy, and narrative-driven brand stories.`;
    aiAboutMe = rawBio
      ? `Copywriter centered on clear communication. ${rawBio}`
      : `Detail-oriented writer focused on translating complex technological concepts into clear, engaging, and persuasive copy. Committed to SEO research, organic growth, and brand consistency.`;
  }

  // Refine Projects with bullet summaries
  const refinedProjects = (rawData.projects || []).map(proj => {
    let summary = proj.description || 'Developed a high-impact software system using modern technologies.';
    if (proj.description && proj.description.length < 50) {
      summary = `Architected and shipped a responsive application leveraging ${proj.techStack || 'modern stacks'} to resolve ${proj.description.toLowerCase()}.`;
    }
    return {
      title: proj.title || 'Untitled Project',
      techStack: proj.techStack ? proj.techStack.split(',').map(s => s.trim()) : ['Vanilla JS', 'Tailwind'],
      link: proj.link || '#',
      description: summary
    };
  });

  // Refine Work Experience
  const refinedExperience = (rawData.experience || []).map(exp => {
    let summary = exp.description || 'Led critical features and collaborated across engineering teams.';
    if (exp.description && exp.description.length < 50) {
      summary = `Pioneered frontend/backend integration modules, streamlined development lifecycles, and oversaw deployment pipelines. Key impact: ${exp.description}.`;
    }
    return {
      company: exp.company || 'Tech Company',
      role: exp.role || 'Senior Specialist',
      duration: exp.duration || '2023 - Present',
      description: summary
    };
  });

  // Refine Skills and set default proficiencies
  const refinedSkills = (rawData.skills || []).map(skill => {
    let name = typeof skill === 'string' ? skill : (skill.name || '');
    let level = typeof skill === 'object' && skill.level ? parseInt(skill.level) : 85;
    return { name, level };
  });

  // If no skills are entered, inject placeholder skills based on profession
  if (refinedSkills.length === 0) {
    const defaults = {
      'software-engineer': [
        { name: 'JavaScript / Node.js', level: 95 },
        { name: 'TypeScript', level: 90 },
        { name: 'Three.js / WebGL', level: 80 },
        { name: 'PostgreSQL / Supabase', level: 85 },
        { name: 'Tailwind CSS', level: 90 }
      ],
      'uiux-designer': [
        { name: 'Figma / Visual Design', level: 95 },
        { name: 'Design Systems', level: 90 },
        { name: 'Prototyping / Wireframing', level: 92 },
        { name: 'HTML / Tailwind CSS', level: 80 },
        { name: 'User Research', level: 85 }
      ],
      'product-manager': [
        { name: 'Product Strategy', level: 95 },
        { name: 'Agile / Scrum Leadership', level: 90 },
        { name: 'Data Analytics / SQL', level: 85 },
        { name: 'User Journey Mapping', level: 88 },
        { name: 'Roadmapping & Prioritization', level: 92 }
      ],
      'data-scientist': [
        { name: 'Python / R / SQL', level: 95 },
        { name: 'PyTorch / Scikit-Learn', level: 90 },
        { name: 'Predictive Modeling', level: 92 },
        { name: 'Data Pipeline Engineering', level: 85 },
        { name: 'Tableau / BI Viz', level: 88 }
      ],
      'growth-marketer': [
        { name: 'Paid Ads (Google/Meta)', level: 95 },
        { name: 'Google Analytics (GA4)', level: 92 },
        { name: 'SEO & Content Growth', level: 90 },
        { name: 'A/B Testing & CRO', level: 88 },
        { name: 'HubSpot / Email Automation', level: 85 }
      ],
      'content-writer': [
        { name: 'Technical Writing', level: 95 },
        { name: 'SEO Copywriting', level: 92 },
        { name: 'Brand Storytelling', level: 90 },
        { name: 'Content Marketing Strategy', level: 88 },
        { name: 'Research & Editing', level: 94 }
      ]
    };
    refinedSkills.push(...(defaults[profession] || defaults['software-engineer']));
  }

  // Construct structured validated portfolio JSON payload
  return {
    personal: {
      fullName: rawData.personal?.fullName || 'Alex Mercer',
      title: rawData.personal?.title || (profession === 'software-engineer' ? 'Software Architect' : profession === 'uiux-designer' ? 'Lead Visual Designer' : 'Senior Product Manager'),
      email: rawData.personal?.email || 'alex@example.com',
      github: rawData.personal?.github || 'https://github.com',
      linkedin: rawData.personal?.linkedin || 'https://linkedin.com',
      avatarUrl: rawData.personal?.avatarUrl || `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(fullName)}`
    },
    bio: {
      shortIntro: aiShortIntro,
      aboutMe: aiAboutMe
    },
    projects: refinedProjects,
    experience: refinedExperience,
    skills: refinedSkills,
    theme
  };
}
