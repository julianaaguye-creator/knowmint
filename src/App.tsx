import { useState, type FormEvent } from 'react'

const categories = [
  { slug: 'scholarships', icon: '✦', title: 'Scholarships', detail: 'Find funding for your next step.', tone: 'mint' },
  { slug: 'education', icon: '▤', title: 'Education', detail: 'Learn smarter, at every level.', tone: 'lavender' },
  { slug: 'technology', icon: '⌘', title: 'Technology', detail: 'Understand the tools shaping tomorrow.', tone: 'blue' },
  { slug: 'productivity', icon: '◷', title: 'Productivity', detail: 'Make your time and energy count.', tone: 'peach' },
  { slug: 'digital-skills', icon: '⌁', title: 'Digital skills', detail: 'Build skills the world needs.', tone: 'yellow' },
  { slug: 'student-finance', icon: '₦', title: 'Student finance', detail: 'Make better money decisions.', tone: 'pink' },
]

const opportunities = [
  { id: 'totalenergies-undergraduate', type: 'Scholarship', title: 'NNPC Limited / TotalEnergies National Merit Scholarship', provider: 'NNPC Limited / TotalEnergies Upstream Nigeria', summary: 'Annual scholarship grant for eligible first-year and second-year full-time Nigerian undergraduates, in any course of study.', level: 'Undergraduate · 100L–200L', deadline: '7 December 2026', deadlineSort: '2026-12-07', status: 'Closing soon', url: 'https://csr-ngscholarship.totalenergies.com/scholarships/nmss', note: 'Eligibility: Nigerian, full-time student at an NUC-accredited university; UTME score of at least 200. 200L applicants need a CGPA of at least 2.5/5.0. 300L+ and current recipients of similar oil-and-gas awards are not eligible. Applications are free. The official portal confirms an annual grant but does not state the ₦250,000 amount.' },
  { id: 'femi-bewaji', type: 'Scholarship', title: 'Femi Bewaji Foundation Undergraduate Scholarship', provider: 'Femi Bewaji Foundation', summary: 'Tuition and compulsory-fee support for eligible Nigerian undergraduates at public universities, with an internship opportunity.', level: 'Undergraduate · Not for fresh students', deadline: '8 January 2027', deadlineSort: '2027-01-08', status: 'Open', url: 'https://www.femibewajifoundation.org/programs/undergraduate', note: 'Applicants must be aged 15–24, have completed at least one academic session, meet the CGPA threshold and demonstrate financial need.' },
  { id: 'totalenergies-international', type: 'Scholarship', title: 'NNPC Limited / TotalEnergies International Scholarship', provider: 'NNPC Limited / TotalEnergies', summary: 'Full-board scholarship opportunity for young Nigerian graduates pursuing a master’s degree in France.', level: 'Postgraduate · Master’s', deadline: '31 January 2027', deadlineSort: '2027-01-31', status: 'Open', url: 'https://csr-ngscholarship.totalenergies.com/scholarships/', note: 'Check the official portal for the full programme requirements and application instructions.' },
]


const articles = [
  { id: 'scholarship-ready', category: 'SCHOLARSHIP GUIDE', readTime: '6 MIN READ', title: 'How to get scholarships as a Nigerian undergraduate', excerpt: 'Find suitable awards, check eligibility and prepare a stronger application.', sections: [
    { heading: 'Know what you are eligible for', body: 'Start with your level, course, institution, grades, age and financial circumstances. Some awards are for 100-level students, others require you to have completed a session, and postgraduate scholarships have different rules. Do not assume that every award is open to every undergraduate.' },
    { heading: 'Where to find genuine opportunities', body: 'Check your university’s student affairs office, faculty notices, official government and foundation websites, and scholarship pages of companies and international organisations. Search the provider’s own website before trusting a forwarded message.' },
    { heading: 'Prepare your documents early', body: 'Depending on the award, you may need an admission letter, student ID, academic transcript or result, identification, passport photograph, referee details and proof of financial need. Requirements differ. Only upload what the application requests.' },
    { heading: 'Write a convincing personal statement', body: 'Explain your academic direction, goals, achievements and why the award matters. Use real examples from school, volunteering, leadership, work or personal projects. Be specific and honest. Never copy another applicant’s essay.' },
    { heading: 'Submit carefully and avoid scams', body: 'Read the instructions twice, check your details and submit before the deadline. Keep your confirmation. Be suspicious of anyone promising guaranteed selection for a fee or asking for passwords. Confirm payment instructions directly with the official provider.' }
  ], resources: [{label:'Federal Scholarship Board',url:'https://fsbn.com.ng/'},{label:'Commonwealth Scholarships',url:'https://cscuk.fcdo.gov.uk/scholarships/'}] },
  { id: 'digital-skills-start', category: 'DIGITAL SKILLS', readTime: '7 MIN READ', title: 'Digital skills students can learn and use to earn', excerpt: 'Practical skills to build while in school — from graphic design and spreadsheets to web development and digital marketing.', sections: [
    { heading: '1. Graphic design', body: 'Create flyers, event posters, presentation slides, simple brand kits and social-media graphics. Start with layout, colour, typography and visual hierarchy. Practise by redesigning a campus event poster or creating a small portfolio.' },
    { heading: '2. Spreadsheet and data skills', body: 'Learn Excel or Google Sheets: clean data, use formulas, sort and filter records, build budgets and create charts. Later, explore dashboards and tools such as Power BI. These skills are useful in administration, research, finance and information management.' },
    { heading: '3. Web design and development', body: 'Learn how websites are structured with HTML and CSS, then add JavaScript. Build a personal portfolio, a club website or a simple landing page. Finished projects make your progress visible.' },
    { heading: '4. Video editing', body: 'Learn to trim clips, add captions, balance audio and tell a clear story. Practise by editing short educational videos, event recaps or product demonstrations. A phone is enough to begin.' },
    { heading: '5. Digital marketing and social media management', body: 'Learn content planning, audience research, writing captions, basic search engine optimisation and interpreting analytics. Practise by creating a sample monthly content calendar.' },
    { heading: '6. Writing and virtual assistance', body: 'Build skills in research, proofreading, document formatting, email handling, scheduling and customer communication. Create sample documents and demonstrate accuracy, organisation and reliability.' },
    { heading: '7. AI and workflow automation', body: 'Learn to use AI tools responsibly for brainstorming, summarising and drafting, then verify important outputs. Later, explore simple automations such as sending form responses to a spreadsheet or sorting enquiries. Never upload confidential information without permission.' },
    { heading: 'Which skill should you choose?', body: 'Choose one skill that matches your interest, device and available time. Practise consistently and complete two or three small projects. Do not try to learn everything at once. A useful portfolio is stronger evidence than a long list of unfinished courses.' }
  ], resources: [{label:'Canva Design School',url:'https://www.canva.com/designschool/'},{label:'freeCodeCamp',url:'https://www.freecodecamp.org/learn/'},{label:'Microsoft Learn',url:'https://learn.microsoft.com/training/'}] },
  { id: 'learn-digital-free', category: 'DIGITAL SKILLS', readTime: '5 MIN READ', title: 'How to learn digital skills without paying', excerpt: 'A practical learning plan using free lessons, hands-on projects and a phone or computer you already have.', sections: [
    { heading: 'Choose one skill with a clear outcome', body: 'Avoid starting with a vague goal such as “learn tech”. Choose something measurable: design five graphics, build a one-page website, analyse a sample spreadsheet or edit a one-minute video.' },
    { heading: 'Use free learning materials', body: 'Look for official learning paths, open course materials, tutorials and practice exercises. freeCodeCamp, Khan Academy, Microsoft Learn and Google Skillshop provide free learning content in different areas. Check each course’s terms: free lessons do not always mean a free certificate or exam.' },
    { heading: 'Follow a simple weekly routine', body: 'Spend a few days learning a concept, then practise it and improve a small project. Keep notes of what you learned and questions you still have. Consistency matters more than long study sessions.' },
    { heading: 'Build instead of only watching', body: 'If you are learning design, make designs. If you are learning spreadsheets, build a budget or attendance tracker using fictional data. If you are learning coding, publish a small website. Projects expose gaps in your understanding.' },
    { heading: 'Be careful with “free course” promises', body: 'Some platforms charge for certificates, graded assessments, advanced features or mentorship. Check the price before enrolling. You can develop a real skill without buying a certificate.' }
  ], resources: [{label:'freeCodeCamp',url:'https://www.freecodecamp.org/'},{label:'Khan Academy',url:'https://www.khanacademy.org/'},{label:'Google Skillshop',url:'https://skillshop.withgoogle.com/'},{label:'Microsoft Learn',url:'https://learn.microsoft.com/training/'}] },
  { id: 'free-student-websites', category: 'STUDENT RESOURCES', readTime: '7 MIN READ', title: '10 free websites every university student should know', excerpt: 'Useful places to study, practise digital skills, research topics and organise your learning — with notes on what is actually free.', sections: [
    { heading: '1. Khan Academy — academic foundations', body: 'Use lessons and practice exercises to strengthen mathematics, science, computing and economics. Its core learning content is free.' },
    { heading: '2. freeCodeCamp — coding and web development', body: 'Follow hands-on lessons in responsive web design, JavaScript and data analysis. Its curriculum and certifications are free.' },
    { heading: '3. MIT OpenCourseWare — university course materials', body: 'Explore lecture notes, reading lists, assignments and other materials from MIT courses. Materials are free, but this is not enrolment for MIT credit or a certificate.' },
    { heading: '4. OpenLearn — free short courses', body: 'The Open University’s OpenLearn offers free courses across education, business, health, languages and science. Some courses provide a free statement of participation or digital badge; check each course.' },
    { heading: '5. Microsoft Learn — technology skills', body: 'Study learning paths on Microsoft technologies, cloud, data, security and AI. Learning content is free; some formal certification exams may cost money.' },
    { heading: '6. Google Skillshop — Google tools', body: 'Learn how Google products such as Ads and Analytics work. Training and selected product certifications are available at no cost; check each learning path.' },
    { heading: '7. HubSpot Academy — business and marketing', body: 'Find free lessons and certifications in digital marketing, sales, customer service and content. Check the course page for current certification details.' },
    { heading: '8. Cisco Networking Academy — networking and cybersecurity', body: 'Explore introductory learning in networking, cybersecurity, programming and related technology subjects. Course availability and badges vary by programme.' },
    { heading: '9. IBM SkillsBuild — workplace and technology skills', body: 'Access learning paths in technology and professional skills. Some courses offer digital credentials; check the specific course for requirements.' },
    { heading: '10. Kaggle Learn — data skills', body: 'Practise Python, data visualisation, machine learning and related topics through short, hands-on lessons.' },
    { heading: 'A note about “free”', body: 'These websites provide free learning content or free access to selected training. Certificates, proctored exams, advanced features and some programmes may have separate conditions or costs. Check the individual course before committing.' }
  ], resources: [{label:'Khan Academy',url:'https://www.khanacademy.org/'},{label:'freeCodeCamp',url:'https://www.freecodecamp.org/'},{label:'MIT OpenCourseWare',url:'https://ocw.mit.edu/'},{label:'OpenLearn',url:'https://www.open.edu/openlearn/'},{label:'Microsoft Learn',url:'https://learn.microsoft.com/training/'},{label:'Google Skillshop',url:'https://skillshop.withgoogle.com/'},{label:'HubSpot Academy',url:'https://academy.hubspot.com/'},{label:'Cisco Networking Academy',url:'https://www.netacad.com/'},{label:'IBM SkillsBuild',url:'https://skillsbuild.org/'},{label:'Kaggle Learn',url:'https://www.kaggle.com/learn'}] },
  { id: 'technology-ai-basics', category: 'TECHNOLOGY', readTime: '6 MIN READ', title: 'Artificial intelligence: what students should understand', excerpt: 'A clear introduction to AI, how it is used and how to work with it responsibly.', sections: [
    { heading: 'What AI means', body: 'Artificial intelligence describes computer systems designed to perform tasks that usually require human-like capabilities, such as recognising patterns, generating text, translating language or making predictions. Different systems have different strengths and limits.' },
    { heading: 'Where students encounter it', body: 'AI appears in search tools, translation, recommendation systems, writing assistants, image tools, accessibility features and research software. It can support learning, but it does not replace understanding the subject.' },
    { heading: 'Use it as a learning assistant', body: 'Ask for explanations, examples, practice questions or feedback on your reasoning. Try solving a problem yourself first, then use the tool to identify gaps and compare approaches.' },
    { heading: 'Check every important answer', body: 'AI can produce confident but incorrect information, invented references or outdated details. Verify facts with textbooks, lecturers, official websites and original research. Never cite a source you have not checked.' },
    { heading: 'Protect your information', body: 'Do not upload private student records, passwords, financial details, confidential work or another person\'s personal information without permission. Read the tool’s privacy settings and terms.' }
  ], resources: [{label:'Google AI learning resources',url:'https://ai.google/education/'},{label:'Microsoft Learn AI',url:'https://learn.microsoft.com/training/ai/'},{label:'Elements of AI',url:'https://www.elementsofai.com/'}] },
  { id: 'technology-cybersecurity', category: 'TECHNOLOGY', readTime: '5 MIN READ', title: 'Everyday cybersecurity habits every student needs', excerpt: 'Protect your accounts, devices and personal information with a few practical habits.', sections: [
    { heading: 'Use strong, unique passwords', body: 'Avoid reusing one password across email, school portals and social accounts. Use long passphrases and a reputable password manager where possible.' },
    { heading: 'Turn on multi-factor authentication', body: 'Add a second verification step to important accounts, especially your primary email. Keep recovery options up to date and store backup codes securely.' },
    { heading: 'Recognise phishing', body: 'Be cautious of urgent messages asking you to click a link, pay a fee, reveal a code or download an attachment. Check the sender and visit official websites directly instead of trusting unexpected links.' },
    { heading: 'Keep devices updated', body: 'Install operating-system, browser and app updates from official sources. Updates often fix security weaknesses. Use a screen lock and avoid installing unknown applications.' },
    { heading: 'Use public Wi-Fi carefully', body: 'Avoid accessing sensitive accounts on untrusted networks when possible. Do not ignore browser security warnings, and never share one-time passwords with someone who contacts you.' }
  ], resources: [{label:'Google Safety Center',url:'https://safety.google/'},{label:'Cybersecurity and Infrastructure Security Agency',url:'https://www.cisa.gov/secure-our-world'}] },
  { id: 'productivity-study-system', category: 'PRODUCTIVITY', readTime: '6 MIN READ', title: 'Build a study system you can actually maintain', excerpt: 'Turn a crowded semester into a realistic weekly plan with focused study, revision and rest.', sections: [
    { heading: 'Start with the real timetable', body: 'Write down lectures, practicals, commute time, meals, responsibilities and sleep. Plan around the time that genuinely remains instead of creating an impossible schedule.' },
    { heading: 'Choose three priorities each day', body: 'Select the most important academic tasks and define a finish line for each one. “Read biology” is vague; “review cell structure and answer ten questions” is measurable.' },
    { heading: 'Use focused study blocks', body: 'Work in manageable blocks, such as 25 to 50 minutes, followed by a short break. Put your phone away or silence notifications during the block.' },
    { heading: 'Revise actively', body: 'Close your notes and explain the idea from memory, solve practice questions, use flashcards or teach the concept aloud. Revisit difficult material over several days rather than cramming once.' },
    { heading: 'Review and adjust weekly', body: 'At the end of the week, identify what was completed, what slipped and why. Move unfinished tasks deliberately and reduce the plan if it repeatedly exceeds your available time.' }
  ], resources: [{label:'Learning how to learn — Coursera course information',url:'https://www.coursera.org/learn/learning-how-to-learn'},{label:'Learning Scientists study strategies',url:'https://www.learningscientists.org/'}] },
  { id: 'productivity-notes', category: 'PRODUCTIVITY', readTime: '5 MIN READ', title: 'A simple note-taking method for better revision', excerpt: 'Capture the main ideas in class, turn them into questions and use your notes for active recall.', sections: [
    { heading: 'Listen for structure', body: 'Record the topic, key terms, definitions, examples and questions your lecturer emphasises. Do not try to write every sentence word for word.' },
    { heading: 'Keep notes organised', body: 'Use a consistent format for course, date and topic. Separate the lecturer’s explanation from your own questions and examples so you can find information later.' },
    { heading: 'Rewrite notes as questions', body: 'Turn headings into prompts. For example, change “Functions of the health information department” into “What are the main functions of the health information department?”' },
    { heading: 'Test yourself before rereading', body: 'Cover the answer and try to explain it from memory. Check your notes, correct missing points and repeat later. This makes revision more active than simply highlighting.' },
    { heading: 'Keep the system lightweight', body: 'A notebook, document or simple folder structure is enough. The best note-taking tool is the one you can use consistently and review easily.' }
  ], resources: [{label:'Cornell note-taking system',url:'https://lsc.cornell.edu/how-to-study/taking-notes/cornell-note-taking-system/'}] },
  { id: 'student-finance-scam', category: 'STUDENT FINANCE', readTime: '5 MIN READ', title: 'How students can recognise money and scholarship scams', excerpt: 'Spot common warning signs before sending money, identity documents or account details.', sections: [
    { heading: 'Be suspicious of guaranteed awards', body: 'No agent should promise a scholarship, job or grant in exchange for a secret payment. Confirm every opportunity on the official provider’s website.' },
    { heading: 'Check the payment request', body: 'Unexpected processing fees, personal bank accounts and pressure to pay immediately are warning signs. If a fee is mentioned, verify it independently with the organisation.' },
    { heading: 'Protect verification codes', body: 'Never share one-time passwords, banking PINs, card details or account recovery codes with someone who contacts you. A legitimate support worker should not need your password.' },
    { heading: 'Verify links and identities', body: 'Check the exact website address and contact the organisation through details published on its official website. Be cautious of lookalike social accounts and forwarded messages.' },
    { heading: 'What to do if you are targeted', body: 'Stop communicating, preserve relevant messages and receipts, contact your bank or payment provider quickly if money was sent, and report the incident through appropriate official channels.' }
  ], resources: [{label:'Central Bank of Nigeria consumer protection',url:'https://www.cbn.gov.ng/'},{label:'FCCPC',url:'https://fccpc.gov.ng/'}] },
  { id: 'digital-skills-portfolio', category: 'DIGITAL SKILLS', readTime: '6 MIN READ', title: 'Build a beginner portfolio even before your first client', excerpt: 'Use small, realistic projects to demonstrate your ability and make your learning visible.', sections: [
    { heading: 'Choose one skill area', body: 'Pick a focused service or skill such as spreadsheet reporting, graphic design, writing, web development or video editing. A clear direction makes it easier to choose useful projects.' },
    { heading: 'Create realistic sample projects', body: 'Design a fictional event flyer, build a sample budget dashboard with invented data, write a short research brief or create a simple landing page. Do not present practice work as paid client work.' },
    { heading: 'Explain the problem and your process', body: 'For each project, describe the task, tools used, decisions you made and what the final result demonstrates. Include screenshots or a live link where appropriate.' },
    { heading: 'Make it easy to review', body: 'Put your best three to five projects in a simple website, PDF or organised folder. Use clear titles, readable descriptions and working links.' },
    { heading: 'Improve through feedback', body: 'Ask a lecturer, classmate or experienced practitioner to review your work. Fix unclear explanations, errors and weak presentation before sharing it with potential clients or employers.' }
  ], resources: [{label:'GitHub Pages',url:'https://pages.github.com/'},{label:'Behance',url:'https://www.behance.net/'},{label:'Canva',url:'https://www.canva.com/'}] },
  { id: 'education-study-effectively', category: 'EDUCATION', readTime: '8 MIN READ', title: 'How to study effectively at university: a practical guide', excerpt: 'Plan your learning, understand difficult topics, remember more and prepare for assessments without relying on last-minute cramming.', sections: [
    { heading: 'Understand what each course requires', body: 'At the beginning of a semester, collect the course outline, lecture schedule, assessment dates and recommended materials. Identify the topics, learning outcomes and practical requirements. This gives you a map of what you are expected to learn.' },
    { heading: 'Preview before lectures', body: 'Spend a short time looking over the topic before class. Read the headings, identify unfamiliar terms and write down questions. You do not need to master the material in advance; the goal is to make the lecture easier to follow.' },
    { heading: 'Review soon after class', body: 'Within a day, organise your notes, clarify confusing points and summarise the main ideas in your own words. If something remains unclear, ask a lecturer, classmate or consult a reliable textbook.' },
    { heading: 'Use active recall and spaced practice', body: 'Close your notes and retrieve the information from memory. Answer questions, draw diagrams or explain the topic aloud. Revisit the same material after increasing intervals instead of studying it only once.' },
    { heading: 'Practise the kind of assessment you will face', body: 'For theory exams, practise writing clear explanations and structured answers. For calculations, solve problems without looking at worked examples. For practical courses, rehearse the procedures and terminology.' },
    { heading: 'Protect sleep and manage workload', body: 'A realistic timetable includes sleep, meals, movement and breaks. Divide large assignments into smaller tasks and start early enough to handle unexpected delays.' },
    { heading: 'A weekly review routine', body: 'At the end of each week, list topics covered, topics you can explain confidently, topics that need more work and upcoming deadlines. Use this review to plan the next week.' }
  ], resources: [{label:'The Learning Scientists',url:'https://www.learningscientists.org/'},{label:'Cornell Learning Strategies Center',url:'https://lsc.cornell.edu/how-to-study/'},{label:'Khan Academy',url:'https://www.khanacademy.org/'}] },
  { id: 'education-research-literacy', category: 'EDUCATION', readTime: '7 MIN READ', title: 'How to research an academic topic and evaluate sources', excerpt: 'Find credible information, take useful research notes and avoid weak or misleading sources.', sections: [
    { heading: 'Turn a broad topic into a research question', body: 'A topic such as public health is too broad to investigate efficiently. Narrow it by population, place, period or issue. A focused question helps you decide what information is relevant.' },
    { heading: 'Search with useful keywords', body: 'Identify the main concepts in your question and try synonyms. Use quotation marks for exact phrases and combine terms to narrow results. Search library catalogues, academic databases and official institutional websites where available.' },
    { heading: 'Evaluate the source', body: 'Check who wrote it, the organisation behind it, the date, the evidence provided and the purpose of publication. Prefer peer-reviewed research, textbooks, government statistics and recognised professional bodies for factual claims.' },
    { heading: 'Read beyond the abstract', body: 'For research papers, inspect the methods, sample, results, limitations and references. A headline or abstract alone may not provide enough information to support a conclusion.' },
    { heading: 'Take notes in your own words', body: 'Record the author, title, publication date and link alongside each note. Separate direct quotations from paraphrases and your own interpretation so you do not accidentally present another person’s words as yours.' },
    { heading: 'Cite and reference honestly', body: 'Follow the referencing style required by your department. Cite the original source you actually consulted, and never invent authors, page numbers, journal titles or publication details.' }
  ], resources: [{label:'Google Scholar',url:'https://scholar.google.com/'},{label:'PubMed',url:'https://pubmed.ncbi.nlm.nih.gov/'},{label:'Directory of Open Access Journals',url:'https://doaj.org/'}] },
  { id: 'scholarship-application-documents', category: 'SCHOLARSHIP GUIDE', readTime: '7 MIN READ', title: 'Scholarship application documents: what to prepare and how', excerpt: 'Understand common application documents, how to organise them and how to avoid preventable submission errors.', sections: [
    { heading: 'Academic records', body: 'Some scholarships request a transcript, statement of results or student portal printout. Use the document and format specified by the provider. If results are pending or your institution uses a different grading scale, ask the scholarship administrator how to report this accurately.' },
    { heading: 'Admission and identity documents', body: 'You may be asked for an admission letter, student identification or an accepted identity document. Ensure names and dates are consistent across your application. Do not send identity documents to unofficial contacts.' },
    { heading: 'Personal statement', body: 'Answer the exact question asked. Explain your academic interests, goals, relevant experiences and how the scholarship would support your education. Use specific examples and keep within the word limit.' },
    { heading: 'References and recommendation letters', body: 'Choose a referee who knows your academic work or relevant contribution. Ask early, provide the scholarship criteria and deadline, and never write or submit a recommendation in someone else’s name without their permission.' },
    { heading: 'Proofreading and file preparation', body: 'Use clear filenames, readable scans and the requested file format. Check that every page is visible and that uploaded files open correctly. Follow size limits and avoid adding documents that were not requested.' },
    { heading: 'Final submission checklist', body: 'Review eligibility, answer every required question, confirm contact details, submit before the deadline and save the confirmation message. Keep a copy of the exact application you submitted.' }
  ], resources: [{label:'Federal Scholarship Board',url:'https://fsbn.com.ng/'},{label:'Commonwealth Scholarships',url:'https://cscuk.fcdo.gov.uk/scholarships/'}] },
  { id: 'technology-cloud-basics', category: 'TECHNOLOGY', readTime: '7 MIN READ', title: 'Cloud computing explained: storage, services and everyday uses', excerpt: 'Understand what the cloud is, why organisations use it and what students should know about online storage and services.', sections: [
    { heading: 'What cloud computing means', body: 'Cloud computing provides computing resources—such as storage, databases, software and processing power—over a network, usually the internet. Instead of maintaining every server yourself, you use services operated by a provider.' },
    { heading: 'Common service types', body: 'Software as a Service gives users access to hosted applications. Platform as a Service provides an environment for building and deploying applications. Infrastructure as a Service offers configurable computing, storage and networking resources.' },
    { heading: 'Everyday examples', body: 'Online email, file storage, collaborative documents, video meetings and streaming services commonly rely on cloud infrastructure. Students can use cloud tools to access files across devices and collaborate on group work.' },
    { heading: 'Benefits and trade-offs', body: 'Cloud services can reduce the need to maintain local infrastructure and make collaboration easier. They also create dependence on internet access, provider availability, account security, pricing and data-handling policies.' },
    { heading: 'Protect files and accounts', body: 'Use strong authentication, review sharing permissions, keep backup copies of important work and avoid public links for private documents. Check storage limits and understand what happens if a free plan changes.' },
    { heading: 'Try a small project', body: 'Create a folder for a course, organise documents by topic, share one file with a trusted classmate using view-only access and practise restoring an older version. Do not upload sensitive records for practice.' }
  ], resources: [{label:'Microsoft Azure learning',url:'https://learn.microsoft.com/training/azure/'},{label:'AWS Skill Builder',url:'https://skillbuilder.aws/'},{label:'Google Cloud Skills Boost',url:'https://www.cloudskillsboost.google/'}] },
  { id: 'productivity-time-management', category: 'PRODUCTIVITY', readTime: '7 MIN READ', title: 'Time management for students: plan a week that works', excerpt: 'Use priorities, time blocks and a weekly review to balance lectures, assignments, revision and personal responsibilities.', sections: [
    { heading: 'Collect every commitment', body: 'Write down fixed commitments such as lectures, practicals, work, travel and family responsibilities. Add deadlines and recurring tasks. A plan based on real available time is more useful than an ideal timetable.' },
    { heading: 'Prioritise by importance and urgency', body: 'Identify tasks with close deadlines and tasks that matter for long-term progress. Break large assignments into research, outline, first draft, revision and submission rather than treating them as one task.' },
    { heading: 'Use time blocks', body: 'Reserve specific periods for focused study, administrative tasks and rest. Leave some flexible space for delays. If a task repeatedly takes longer than expected, adjust future estimates.' },
    { heading: 'Reduce distractions', body: 'Choose a clear task before starting, silence unnecessary notifications and keep only relevant materials open. If you study with your phone, place it out of reach during focused blocks.' },
    { heading: 'Avoid overloading the day', body: 'Set a small number of essential outcomes and treat extra tasks as optional. Include meals, sleep and breaks. A schedule that assumes constant concentration is unlikely to last.' },
    { heading: 'Review every week', body: 'Check what was completed, what was delayed and why. Move unfinished tasks to a realistic time, remove tasks that are no longer important and prepare for the next week.' }
  ], resources: [{label:'Todoist productivity methods',url:'https://todoist.com/productivity-methods'},{label:'Google Calendar help',url:'https://support.google.com/calendar/'}] },
  { id: 'student-finance-budget', category: 'STUDENT FINANCE', readTime: '8 MIN READ', title: 'How to create a realistic student budget', excerpt: 'Track money coming in and going out, plan for school costs and build a small financial buffer.', sections: [
    { heading: 'Calculate your available income', body: 'List money you can reasonably expect from allowances, work, business, grants or family support. Separate confirmed income from uncertain money so you do not plan to spend funds that may never arrive.' },
    { heading: 'List essential expenses', body: 'Include transport, food, accommodation, data, course materials, utilities and required fees. Use actual prices where possible and account for expenses that happen once per semester or year.' },
    { heading: 'Set flexible spending limits', body: 'After essentials, decide how much can go to personal spending, social activities and savings. The right amounts depend on your income and obligations; a budget should reflect reality, not a rigid formula.' },
    { heading: 'Track spending for a month', body: 'Record each expense in a notebook or spreadsheet. Review categories weekly to find leaks such as repeated small purchases, unused subscriptions or avoidable transport costs.' },
    { heading: 'Prepare for irregular costs', body: 'Create a separate plan for textbooks, departmental dues, repairs, medical needs and travel home. Dividing a known future cost into smaller weekly or monthly amounts can make it easier to manage.' },
    { heading: 'Build a small emergency buffer', body: 'If possible, set aside a modest amount for unexpected expenses. Keep it separate from everyday spending and choose a safe, accessible place to hold it.' },
    { heading: 'Review without guilt', body: 'A budget is a decision tool, not a punishment. If prices rise or income changes, update the plan. Focus on informed choices and avoid borrowing for non-essential spending when repayment is uncertain.' }
  ], resources: [{label:'SEC Nigeria investor education',url:'https://sec.gov.ng/'},{label:'Central Bank of Nigeria',url:'https://www.cbn.gov.ng/'}] },
  { id: 'digital-skills-data', category: 'DIGITAL SKILLS', readTime: '8 MIN READ', title: 'Excel and spreadsheet skills: a beginner learning roadmap', excerpt: 'Move from entering data to formulas, clean tables, charts and useful reports through practical exercises.', sections: [
    { heading: 'Start with spreadsheet structure', body: 'Learn the difference between a workbook, worksheet, row, column and cell. Enter one type of information per column, give each column a clear heading and keep records in a consistent format.' },
    { heading: 'Learn essential formulas', body: 'Practise SUM, AVERAGE, MIN, MAX and COUNT. Then learn IF and basic text functions. Understand cell references and the difference between relative and absolute references.' },
    { heading: 'Sort, filter and clean data', body: 'Learn to sort records, filter by conditions, remove duplicates carefully and correct inconsistent dates or spelling. Always keep an untouched copy of important source data.' },
    { heading: 'Summarise information', body: 'Use tables, charts and pivot tables to answer questions such as total spending by category or attendance by week. Choose a chart that makes the comparison clear.' },
    { heading: 'Build a portfolio exercise', body: 'Create a fictional student expense tracker or class attendance sheet using invented data. Add formulas, filters, a summary and a chart. Explain what the report shows and what it cannot tell you.' },
    { heading: 'Continue learning', body: 'After the basics, explore data validation, conditional formatting, lookup functions and dashboards. Practise with sample datasets and check your results manually.' }
  ], resources: [{label:'Microsoft Excel training',url:'https://support.microsoft.com/excel'},{label:'Google Sheets training',url:'https://support.google.com/a/users/answer/9282959'},{label:'Kaggle Learn',url:'https://www.kaggle.com/learn'}] },
  { id: 'student-budget', category: 'STUDENT FINANCE', readTime: '4 MIN READ', title: 'A simple way to manage money as a student', excerpt: 'A realistic budgeting routine to help you understand what comes in, what goes out and what needs attention.', sections: [
    { heading: 'Know what money you have', body: 'List the money you expect to receive, such as allowances, income from work or support for school expenses. Do not budget money that has not been confirmed.' },
    { heading: 'Separate needs from wants', body: 'Start with essential costs: food, transport, accommodation, data, school materials and other commitments. Then decide what is available for optional spending. The aim is to make spending intentional.' },
    { heading: 'Track small expenses', body: 'For two weeks, write down every expense, even small purchases. A notes app or spreadsheet is enough. Reviewing the list can reveal patterns that are easy to miss.' },
    { heading: 'Plan for irregular costs', body: 'Some expenses do not happen every week, such as textbooks, project materials, exam fees or travel. Estimate them early and set aside a little at a time when possible.' },
    { heading: 'Build a small buffer', body: 'If your income allows it, keep a modest amount separate for unexpected needs. Start small and avoid borrowing simply to maintain a savings target.' }
  ], resources: [] },
  { id: 'student-cv', category: 'CAREER GUIDE', readTime: '6 MIN READ', title: 'How to build a CV with no work experience', excerpt: 'Show employers what you can do by presenting your education, projects, volunteering and transferable skills clearly.', sections: [
    { heading: 'Start with clear contact details', body: 'Include your name, professional email address, phone number and city. Use an email address you check regularly. You do not need to include sensitive personal details.' },
    { heading: 'Write a short profile', body: 'Use two or three lines to describe what you study, the opportunity you are seeking and a few relevant strengths. Avoid empty claims unless you can support them with examples.' },
    { heading: 'Make your education visible', body: 'List your institution, programme, expected graduation date and relevant coursework where useful. Include academic achievements accurately.' },
    { heading: 'Include projects and practical experience', body: 'Class assignments, research projects, personal websites, student association work, volunteering, event planning and family-business responsibilities can demonstrate useful skills. Describe what you did and the result.' },
    { heading: 'Show skills with evidence', body: 'Group relevant skills such as spreadsheets, writing, design, research, customer service or coding. Mention tools you can actually use and connect them to a project or task.' },
    { heading: 'Keep the document easy to scan', body: 'For an early-career CV, one or two pages is usually enough. Use consistent headings, readable fonts and bullet points. Tailor the CV to each opportunity, proofread it and save a PDF with a professional filename.' }
  ], resources: [{label:'Harvard career resume resources',url:'https://careerservices.fas.harvard.edu/channels/resumes-cover-letters/'},{label:'Europass CV guidance',url:'https://europa.eu/europass/en/create-europass-cv'}] }
]

function Arrow() {
  return <span aria-hidden="true">↗</span>
}

export default function App() {
  const currentPath = window.location.pathname.replace(/\/$/, '') || '/'
  const [email, setEmail] = useState('')
  const [subscribed, setSubscribed] = useState(false)
  const [subscribing, setSubscribing] = useState(false)
  const [subscribeError, setSubscribeError] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)
  const [globalSearch, setGlobalSearch] = useState('')
  const [opportunitySearch, setOpportunitySearch] = useState('')
  const [opportunityType, setOpportunityType] = useState('All')
  const [selectedOpportunityId, setSelectedOpportunityId] = useState<string | null>(null)
  const selectedOpportunity = opportunities.find(item => item.id === selectedOpportunityId)
  const [selectedArticleId, setSelectedArticleId] = useState<string | null>(null)
  const selectedArticle = articles.find(item => item.id === selectedArticleId)
  const categorySlug = currentPath.startsWith('/category/') ? currentPath.slice('/category/'.length) : ''
  const currentCategory = categories.find(item => item.slug === categorySlug)
  const categoryArticles = currentCategory ? articles.filter(item => {
    const label = item.category.toLowerCase()
    if (currentCategory.slug === 'scholarships') return label.includes('scholarship')
    if (currentCategory.slug === 'education') return label.includes('education') || label.includes('student resources')
    if (currentCategory.slug === 'digital-skills') return label.includes('digital skills')
    if (currentCategory.slug === 'student-finance') return label.includes('student finance')
    return label === currentCategory.title.toLowerCase()
  }) : []
  const searchTerm = globalSearch.trim().toLowerCase()
  const searchResults = searchTerm.length < 2 ? [] : [
    ...opportunities.filter(item => (item.title + ' ' + item.provider + ' ' + item.level + ' ' + item.summary + ' ' + item.note).toLowerCase().includes(searchTerm)).map(item => ({ id: item.id, title: item.title, detail: item.provider + ' · ' + item.level, kind: 'Opportunity' as const })),
    ...articles.filter(item => (item.title + ' ' + item.excerpt + ' ' + item.category + ' ' + item.sections.map(section => section.heading + ' ' + section.body).join(' ')).toLowerCase().includes(searchTerm)).map(item => ({ id: item.id, title: item.title, detail: item.category + ' · ' + item.readTime, kind: 'Article' as const }))
  ].slice(0, 8)

  async function handleSubscribe(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (subscribing) return
    const formData = new FormData(event.currentTarget)
    const normalizedEmail = String(formData.get('email') ?? email).trim()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setSubscribeError('Please enter a valid email address.')
      return
    }

    setSubscribing(true)
    setSubscribeError('')
    try {
      const response = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: normalizedEmail }),
      })
      const result = await response.json() as { ok?: boolean; message?: string }
      if (!response.ok || !result.ok) {
        throw new Error(result.message || 'We could not complete your sign-up. Please try again.')
      }
      setSubscribed(true)
    } catch (error) {
      setSubscribeError(error instanceof Error ? error.message : 'Connection problem. Please try again.')
    } finally {
      setSubscribing(false)
    }
  }

  return (
    <div className="site-shell">
      <div className="announcement"><span className="announcement-dot" /> A clearer path to what’s next. <a href="#explore">Explore Knowmint <Arrow /></a></div>
      <header className="header">
        <a className="brand" href="#" aria-label="Knowmint home">
          <span className="brand-mark"><span>K</span><i>✦</i></span>
          <span className="brand-name">knowmint<span>.</span></span>
        </a>
        <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle navigation">{menuOpen ? '✕' : '☰'}</button>
        <nav className={menuOpen ? 'nav nav-open' : 'nav'}>
          <a href="/#explore" onClick={() => setMenuOpen(false)}>Explore</a>
          <a href="/#opportunities" onClick={() => setMenuOpen(false)}>Opportunities</a>
          <a href="/#knowledge" onClick={() => setMenuOpen(false)}>Knowledge</a>
          <a href="/about" onClick={() => setMenuOpen(false)}>About</a>
        </nav>
        <label className="global-search"><span>⌕</span><input value={globalSearch} onChange={event => setGlobalSearch(event.target.value)} placeholder="Search Knowmint..." aria-label="Search all Knowmint content" /></label>
        <a className="header-cta" href="/contact">Contact us <Arrow /></a>
      </header>

      {globalSearch.trim().length >= 2 && <div className="global-search-panel"><div className="global-search-panel-head"><b>SEARCH RESULTS</b><button onClick={() => setGlobalSearch('')}>Clear ✕</button></div>{searchResults.length ? searchResults.map(result => <button className="global-search-result" key={result.kind + result.id} onClick={() => { if (result.kind === 'Article') { setSelectedArticleId(result.id); setSelectedOpportunityId(null); window.setTimeout(() => document.getElementById('knowledge')?.scrollIntoView({behavior:'smooth'}), 0) } else { setSelectedOpportunityId(result.id); setSelectedArticleId(null); window.setTimeout(() => document.getElementById('opportunities')?.scrollIntoView({behavior:'smooth'}), 0) } setGlobalSearch('') }}><span>{result.kind}</span><b>{result.title}</b><small>{result.detail}</small></button>) : <p className="global-search-empty">No results found. Try a different keyword.</p>}</div>}
      <main>{currentPath === '/' ? <>
        <section className="hero">
          <div className="hero-copy">
            <div className="eyebrow"><span /> YOUR NEXT CHAPTER STARTS HERE</div>
            <h1>Make your curiosity<br />go <span>further.</span></h1>
            <p className="hero-lede">A world of knowledge, opportunities and practical resources — thoughtfully brought together to help you move forward.</p>
            <div className="hero-actions">
              <a className="button button-dark" href="#explore">Explore Knowmint <Arrow /></a>
              <a className="text-link" href="/about">Get to know us <span>→</span></a>
            </div>
            <div className="hero-note"><div className="avatar-stack"><span>✦</span><span>↗</span><span>＋</span></div><p>For curious minds and ambitious students.</p></div>
          </div>
          <div className="hero-art" aria-label="Illustration of a book and growing ideas">
            <div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" />
            <div className="art-spark spark-one">✦</div><div className="art-spark spark-two">✧</div>
            <div className="art-card card-back"><span>IDEAS</span><b>↗</b></div>
            <div className="art-book"><div className="book-page page-left"><span>KNOW</span><i /></div><div className="book-page page-right"><strong>YOUR<br />POTENTIAL</strong><small>is limitless.</small><i /></div></div>
            <div className="art-pill">LEARN <span>·</span> DISCOVER <span>·</span> GROW</div>
            <div className="art-sticker">A little<br />curiosity<br /><b>goes far.</b></div>
          </div>
          <div className="hero-bottom"><span>01 / A SPACE TO GROW</span><span>SCROLL TO DISCOVER ↓</span></div>
        </section>

        <section className="intro-strip" id="about">
          <p>THE WORLD IS FULL OF POSSIBILITIES.</p>
          <h2>Finding your way through them<br /><em>shouldn’t feel overwhelming.</em></h2>
          <span className="intro-spark">✳</span>
        </section>

        <section className="section explore-section" id="explore">
          <div className="section-heading">
            <div><div className="eyebrow"><span /> THE KNOWMINT UNIVERSE</div><h2>Find what moves<br /><em>you forward.</em></h2></div>
            <p>From the classroom to your career and everything in between, start with what interests you.</p>
          </div>
          <div className="category-grid">
            {categories.map((category, index) => <a className="category-card" href={'/category/' + category.slug} key={category.title}>
              <div className={'category-icon ' + category.tone}>{category.icon}</div>
              <span className="category-number">0{index + 1}</span>
              <h3>{category.title}</h3><p>{category.detail}</p><span className="category-arrow">↗</span>
            </a>)}
          </div>
        </section>

        <section className="opportunity-section" id="opportunities">
          <div className="section opportunity-inner">
            <div className="section-heading opportunity-heading">
              <div><div className="eyebrow light"><span /> OPEN A NEW DOOR</div><h2>Good things happen<br />when you <em>look closer.</em></h2></div>
              <p>Ideas, guides and opportunities worth knowing about. Your next discovery might be right here.</p>
            </div>
            <div className="directory-intro">
              <p>Explore opportunities selected for Nigerian students, including international programmes open to Nigerians.</p>
              <span>Listings are checked against the provider’s published information. Always read the official requirements before applying.</span>
            </div>
            {selectedOpportunity ? <div className="opportunity-detail">
              <button className="detail-back" onClick={() => setSelectedOpportunityId(null)}>← Back to all opportunities</button>
              <div className="detail-heading"><span className="directory-type">{selectedOpportunity.type}</span><span className={selectedOpportunity.status === 'Closing soon' ? 'directory-status closing' : 'directory-status'}>{selectedOpportunity.status}</span></div>
              <h3>{selectedOpportunity.title}</h3><p className="detail-provider">{selectedOpportunity.provider}</p>
              <p className="detail-lede">{selectedOpportunity.summary}</p>
              <div className="detail-facts"><div><b>STUDY LEVEL</b>{selectedOpportunity.level}</div><div><b>APPLICATION DEADLINE</b>{selectedOpportunity.deadline}</div><div><b>APPLICATION FEE</b>{selectedOpportunity.id === 'totalenergies-undergraduate' ? 'Free' : 'Check official instructions'}</div></div>
              <div className="detail-content-grid">
                <div className="detail-main">
                  <section><h4>About this opportunity</h4><p>{selectedOpportunity.id === 'totalenergies-undergraduate' ? 'The NNPC Limited / TotalEnergies National Merit Scholarship supports eligible Nigerian undergraduates studying full-time at recognised Nigerian universities. It is intended for qualified students in their first or second year.' : selectedOpportunity.summary}</p></section>
                  <section><h4>Who can apply?</h4>{selectedOpportunity.id === 'totalenergies-undergraduate' ? <ul><li>Must be a Nigerian citizen.</li><li>Must be a full-time undergraduate at an NUC-accredited university.</li><li>Must be in 100 level or 200 level and meet the academic requirements.</li><li>Applicants in 300 level and above are not eligible.</li><li>Current recipients of a similar oil-and-gas industry scholarship are not eligible.</li></ul> : <p>{selectedOpportunity.note}</p>}</section>
                  {selectedOpportunity.id === 'totalenergies-undergraduate' && <section><h4>Academic requirements</h4><ul><li>100-level applicants: UTME score of at least 200.</li><li>200-level applicants: minimum CGPA of 2.5 on a 5.0 scale.</li></ul></section>}
                  <section><h4>Benefits and funding</h4><p>{selectedOpportunity.id === 'totalenergies-undergraduate' ? 'The official portal describes the award as an annual grant. The ₦250,000 amount circulating in some announcements is not confirmed on the official portal, so we are not presenting it as verified.' : 'Please consult the provider’s official programme information for the confirmed award value and coverage.'}</p></section>
                  <section><h4>How to apply</h4><ol><li>Read the eligibility conditions carefully.</li><li>Prepare the information and documents requested by the provider.</li><li>Open the official application portal using the button below.</li><li>Complete the application and submit it according to the provider’s instructions.</li></ol></section>
                </div>
                <aside className="detail-sidebar"><h4>Important information</h4><p><b>Deadline</b><br />{selectedOpportunity.deadline}</p><p><b>Provider</b><br />{selectedOpportunity.provider}</p><p><b>Official source</b><br />{selectedOpportunity.id === 'totalenergies-undergraduate' ? 'NNPC Limited / TotalEnergies scholarship portal' : 'Provider website'}</p><p className="detail-disclaimer">Knowmint summarises opportunity information to help students. Always confirm current requirements and submission instructions on the official website.</p><a className="detail-apply" href={selectedOpportunity.url} target="_blank" rel="noreferrer">Go to official application <Arrow /></a></aside>
              </div>
            </div> : <>
              <div className="directory-controls">
                <label className="directory-search"><span>⌕</span><input value={opportunitySearch} onChange={event => setOpportunitySearch(event.target.value)} placeholder="Search scholarships, providers or study levels…" aria-label="Search opportunities" /></label>
                <div className="directory-filters" aria-label="Filter opportunity type">
                  {['All', 'Scholarship', 'Bursary', 'Internship', 'Grant', 'Competition'].map(type => <button key={type} className={opportunityType === type ? 'filter-chip active' : 'filter-chip'} onClick={() => setOpportunityType(type)}>{type}</button>)}
                </div>
              </div>
              <div className="directory-results">
                {opportunities.filter(item => (opportunityType === 'All' || item.type === opportunityType) && (item.title + ' ' + item.provider + ' ' + item.level + ' ' + item.summary).toLowerCase().includes(opportunitySearch.toLowerCase())).map(item => <article className="directory-card" key={item.id}>
                  <div className="directory-card-top"><span className="directory-type">{item.type}</span><span className={item.status === 'Closing soon' ? 'directory-status closing' : 'directory-status'}>{item.status}</span></div>
                  <h3>{item.title}</h3><p className="directory-provider">{item.provider}</p><p className="directory-summary">{item.summary}</p>
                  <div className="directory-meta"><span><b>LEVEL</b>{item.level}</span><span><b>DEADLINE</b>{item.deadline}</span></div>
                  <p className="directory-note">{item.note}</p>
                  <button className="directory-apply" onClick={() => { setSelectedOpportunityId(item.id); window.scrollTo({ top: document.getElementById('opportunities')?.offsetTop ?? 0, behavior: 'smooth' }) }}>Read full details <Arrow /></button>
                </article>)}
                {opportunities.filter(item => (opportunityType === 'All' || item.type === opportunityType) && (item.title + ' ' + item.provider + ' ' + item.level + ' ' + item.summary).toLowerCase().includes(opportunitySearch.toLowerCase())).length === 0 && <p className="directory-empty">No opportunities match that search. Try another keyword or filter.</p>}
              </div>
            </>}
            <p className="coming-note">Knowmint is growing its directory. More verified opportunities will be added.</p>
          </div>
        </section>


        <section className="section knowledge-section" id="knowledge">
          <div className="section-heading">
            <div><div className="eyebrow"><span /> THE KNOWMINT LIBRARY</div><h2>Knowledge worth<br /><em>taking with you.</em></h2></div>
            <p>Practical guides to help you learn, make informed decisions and take your next step with confidence.</p>
          </div>
          {selectedArticle ? <article className="article-reader">
            <button className="detail-back" onClick={() => setSelectedArticleId(null)}>← Back to all articles</button>
            <div className="article-reader-meta"><span>{selectedArticle.category}</span><span>{selectedArticle.readTime}</span></div>
            <h3>{selectedArticle.title}</h3><p className="article-reader-intro">{selectedArticle.excerpt}</p>
            <div className="article-reader-body">{selectedArticle.sections.map((part,index) => <section key={part.heading}><h4>{part.heading}</h4><p>{part.body}</p></section>)}</div>
            {selectedArticle.resources.length > 0 && <div className="article-resources"><h4>Explore these resources</h4><ul>{selectedArticle.resources.map(resource => <li key={resource.url}><a href={resource.url} target="_blank" rel="noreferrer">{resource.label} ↗</a></li>)}</ul></div>}
            <div className="article-reader-footer">KNOWMINT · LEARN. DISCOVER. GROW.</div>
          </article> : <div className="article-grid">
            {articles.map((article,index) => <article className="article-card" key={article.id}>
              <div className={'article-art article-art-'+(index+1)}><span>{index===0?'✦':index===1?'⌘':index===2?'⌁':index===3?'▤':index===4?'₦':'↗'}</span><b>{index===0?'BE READY':index===1?'BUILD SKILLS':index===2?'LEARN FOR FREE':index===3?'STUDENT TOOLKIT':index===4?'SPEND WISELY':'CAREER READY'}</b><i>KNOWMINT NOTES</i></div>
              <div className="article-card-meta"><span>{article.category}</span><span>{article.readTime}</span></div>
              <h3>{article.title}</h3><p>{article.excerpt}</p>
              <button className="article-read" onClick={() => {setSelectedArticleId(article.id); window.scrollTo({top:document.getElementById('knowledge')?.offsetTop ?? 0,behavior:'smooth'})}}>Read article <Arrow /></button>
            </article>)}
          </div>}
          <p className="knowledge-note">Fresh, practical guides for students and curious minds. More articles will be added as the library grows.</p>
        </section>

        <section className="section resources-section" id="resources">
          <div className="resource-visual"><div className="resource-note note-one">STAY<br />CURIOUS <span>✳</span></div><div className="resource-note note-two">MAKE<br />IT COUNT <span>↗</span></div><div className="resource-circle"><span>KM</span><b>KNOWLEDGE<br />IN MOTION</b></div></div>
          <div className="resource-copy"><div className="eyebrow"><span /> A BETTER WAY TO BEGIN</div><h2>Less searching.<br /><em>More discovering.</em></h2><p>Knowmint is being built to make useful information easier to find and easier to act on. No noise for the sake of noise — just a place to learn something, find an opportunity and take your next step.</p><a className="button button-outline" href="#newsletter">Be part of the journey <Arrow /></a></div>
        </section>

        <section className="newsletter-section" id="newsletter">
          <div className="newsletter-decoration">✳</div>
          <div className="newsletter-content"><div className="eyebrow light"><span /> A NOTE WORTH OPENING</div><h2>Stay curious.<br /><em>Stay in the know.</em></h2><p>Get thoughtful updates on opportunities, useful resources and ideas to help you grow.</p>
            {subscribed ? <div className="success-message">Check your inbox for a confirmation email. Click the link to complete your subscription. ✦</div> : <form className="newsletter-form" onSubmit={handleSubscribe}><label className="sr-only" htmlFor="email">Your email address</label><input id="email" name="email" type="text" placeholder="Enter your email address" value={email} onChange={event => setEmail(event.target.value.replace(/\s/g, ''))} autoComplete="email" inputMode="email" required disabled={subscribing} /><button type="submit" disabled={subscribing}>{subscribing ? 'Sending confirmation…' : <>Keep me posted <Arrow /></>}</button></form>}
            {subscribeError && <p role="alert" className="newsletter-error">{subscribeError}</p>}
            <small>By subscribing, you agree to receive Knowmint email updates. Unsubscribe at any time. See our <a href="/privacy">Privacy Policy</a>.</small>
          </div>
          <div className="newsletter-side"><span>KNOWMINT</span><b>Learn.<br />Discover.<br />Grow.</b><i>✦</i></div>
        </section>
      </> : currentCategory ? <section className="standalone-page category-page">
        <div className="eyebrow"><span /> EXPLORE KNOWMINT</div>
        <h1>{currentCategory.title}<br /><em>resources.</em></h1>
        <p className="standalone-lede">{currentCategory.detail} Explore practical guides and carefully selected resources to help you take your next step.</p>
        <div className="category-page-nav"><a href="/#explore">← All categories</a></div>
        <div className="category-library">
          {selectedArticle ? <article className="article-reader">
            <button className="detail-back" onClick={() => setSelectedArticleId(null)}>← Back to category</button>
            <div className="article-reader-meta"><span>{selectedArticle.category}</span><span>{selectedArticle.readTime}</span></div>
            <h3>{selectedArticle.title}</h3><p className="article-reader-intro">{selectedArticle.excerpt}</p>
            <div className="article-reader-body">{selectedArticle.sections.map(part => <section key={part.heading}><h4>{part.heading}</h4><p>{part.body}</p></section>)}</div>
            {selectedArticle.resources.length > 0 && <div className="article-resources"><h4>Explore these resources</h4><ul>{selectedArticle.resources.map(resource => <li key={resource.url}><a href={resource.url} target="_blank" rel="noreferrer">{resource.label} ↗</a></li>)}</ul></div>}
          </article> : <>
            <h2>Guides and articles</h2>
            {categoryArticles.length ? <div className="article-grid">{categoryArticles.map((article,index) => <article className="article-card" key={article.id}>
              <div className={'article-art article-art-'+((index%6)+1)}><span>✦</span><b>{article.category}</b><i>KNOWMINT NOTES</i></div>
              <div className="article-card-meta"><span>{article.category}</span><span>{article.readTime}</span></div>
              <h3>{article.title}</h3><p>{article.excerpt}</p>
              <button className="article-read" onClick={() => {setSelectedArticleId(article.id); window.scrollTo({top:0,behavior:'smooth'})}}>Read article <Arrow /></button>
            </article>)}</div> : <div className="category-empty"><h3>New guides are on the way.</h3><p>We're preparing practical, well-researched resources for this category. Check back soon.</p></div>}
          </>}
        </div>
        <div className="category-library">
          <h2>Useful places to learn</h2>
          <p>Start with trusted learning platforms and official resources. Check each provider's terms, availability and any certificate or exam fees.</p>
          <div className="category-resource-links">
            {(currentCategory.slug === 'technology' ? [{label:'Microsoft Learn',url:'https://learn.microsoft.com/training/'},{label:'Cisco Networking Academy',url:'https://www.netacad.com/'},{label:'IBM SkillsBuild',url:'https://skillsbuild.org/'},{label:'Google for Developers',url:'https://developers.google.com/'}] :
              currentCategory.slug === 'productivity' ? [{label:'Google Workspace Learning Center',url:'https://support.google.com/a/users/'},{label:'Microsoft 365 training',url:'https://support.microsoft.com/training'},{label:'Notion guides',url:'https://www.notion.com/help/guides'}] :
              currentCategory.slug === 'digital-skills' ? [{label:'freeCodeCamp',url:'https://www.freecodecamp.org/learn/'},{label:'Microsoft Learn',url:'https://learn.microsoft.com/training/'},{label:'Google Skillshop',url:'https://skillshop.withgoogle.com/'},{label:'Cisco Networking Academy',url:'https://www.netacad.com/'}] :
              currentCategory.slug === 'student-finance' ? [{label:'Central Bank of Nigeria',url:'https://www.cbn.gov.ng/'},{label:'SEC Nigeria investor education',url:'https://sec.gov.ng/'},{label:'Consumer protection resources',url:'https://fccpc.gov.ng/'}] :
              currentCategory.slug === 'scholarships' ? [{label:'Federal Scholarship Board',url:'https://fsbn.com.ng/'},{label:'Commonwealth Scholarships',url:'https://cscuk.fcdo.gov.uk/scholarships/'}] :
              [{label:'Khan Academy',url:'https://www.khanacademy.org/'},{label:'MIT OpenCourseWare',url:'https://ocw.mit.edu/'},{label:'OpenLearn',url:'https://www.open.edu/openlearn/'}]
            ).map(resource => <a href={resource.url} target="_blank" rel="noreferrer" key={resource.url}>{resource.label} ↗</a>)}
          </div>
        </div>
        <a className="button button-dark" href="/#explore">Explore another category <Arrow /></a>
      </section> : currentPath === '/about' ? <section className="standalone-page"><div className="eyebrow"><span /> OUR STORY</div><h1>Curiosity deserves<br /><em>a place to grow.</em></h1><p className="standalone-lede">Knowmint brings knowledge, opportunities and practical resources together so students and curious minds can make informed decisions and take meaningful next steps.</p><div className="standalone-panel"><h2>Our mission</h2><p>To make useful information easier to discover, understand and act on — from scholarships and learning resources to digital skills, productivity and student finance.</p><h2>What we believe</h2><p>Good information should be clear, practical and accessible. We aim to publish thoughtful guides, point readers to reliable sources and make opportunities easier to explore.</p><h2>What you can find here</h2><p>Scholarship and opportunity listings, student-focused guides, free learning resources, digital skills pathways and practical ideas for personal growth.</p></div><a className="button button-dark" href="/#explore">Explore Knowmint <Arrow /></a></section> : currentPath === '/contact' ? <section className="standalone-page"><div className="eyebrow"><span /> GET IN TOUCH</div><h1>We’d like to<br /><em>hear from you.</em></h1><p className="standalone-lede">Have a question, spotted an error in a listing, or want to suggest a useful resource? Reach out to the Knowmint team.</p><div className="standalone-panel"><h2>Contact Knowmint</h2><p>For general enquiries, corrections and resource suggestions, email us:</p><a className="contact-email" href="mailto:hello@knowmint.com">hello@knowmint.com ↗</a><p className="contact-note">Please include the page or opportunity you are referring to so we can review your message accurately.</p></div></section> : currentPath === '/privacy' ? <section className="standalone-page"><div className="eyebrow"><span /> YOUR INFORMATION</div><h1>Privacy<br /><em>policy.</em></h1><p className="standalone-lede">This page explains what information Knowmint collects when you use the website and how it is used.</p><div className="standalone-panel"><h2>Information you provide</h2><p>If you contact us, we receive the information you include in your message. If you subscribe to the newsletter, we collect your email address so we can send updates about opportunities, learning resources and related content. Do not send passwords, financial account details or other sensitive information.</p><h2>Newsletter service</h2><p>Newsletter email addresses are stored and managed using Brevo, our email service provider. When you subscribe, Brevo sends a confirmation email. Your address is added to the Knowmint Newsletter Subscribers list only after you click the confirmation link. We use it to send Knowmint updates, not to sell your personal information. Brevo processes the information to provide its email services under its own privacy and security practices.</p><h2>Your choices</h2><p>You can stop receiving newsletter emails by using the unsubscribe instructions included in a newsletter. You may also contact Knowmint to request help with your subscription.</p><h2>Website usage</h2><p>Our hosting provider or future analytics tools may process technical information such as browser type, device information and pages visited. Any analytics or tracking tools should be disclosed here when enabled.</p><h2>External websites</h2><p>Knowmint links to third-party websites and resources. Their privacy practices are governed by their own policies, which you should review before sharing information.</p><h2>Contact</h2><p>Questions about this policy can be sent to hello@knowmint.com.</p></div></section> : currentPath === '/disclaimer' ? <section className="standalone-page"><div className="eyebrow"><span /> IMPORTANT INFORMATION</div><h1>Know before<br /><em>you act.</em></h1><p className="standalone-lede">Knowmint shares educational information, practical guides and summaries of opportunities. Please read this disclaimer before relying on published content.</p><div className="standalone-panel"><h2>Information and accuracy</h2><p>We aim to make content clear and useful, but information can change and errors may occur. Dates, eligibility rules, benefits and application requirements should always be confirmed with the official provider.</p><h2>No guarantee of outcomes</h2><p>Knowmint does not guarantee scholarship awards, admission, employment, income or any other result. Applying is the reader’s responsibility.</p><h2>External links</h2><p>Links to external websites are provided as a convenience. Knowmint does not control or guarantee third-party content, services or policies.</p><h2>Educational content</h2><p>Articles are for general information and learning. They are not a substitute for professional legal, financial, medical or other specialist advice.</p></div></section> : <section className="standalone-page"><div className="eyebrow"><span /> KNOWMINT</div><h1>Page not<br /><em>found.</em></h1><p className="standalone-lede">We couldn’t find the page you were looking for.</p><a className="button button-dark" href="/">Return to homepage <Arrow /></a></section>}</main>

      <footer className="footer">
        <a className="brand footer-brand" href="#"><span className="brand-mark"><span>K</span><i>✦</i></span><span className="brand-name">knowmint<span>.</span></span></a>
        <p>A little knowledge can take you a long way.</p>
        <div className="footer-links"><a href="/#explore">Explore</a><a href="/#opportunities">Opportunities</a><a href="/#knowledge">Knowledge</a><a href="/about">About</a><a href="/contact">Contact</a><a href="/privacy">Privacy</a><a href="/disclaimer">Disclaimer</a></div>
        <div className="footer-bottom"><span>© {new Date().getFullYear()} Knowmint. All rights reserved.</span><span>MADE FOR THE CURIOUS <b>✳</b></span></div>
      </footer>
    </div>
  )
}