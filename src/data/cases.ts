/* Every case study on the site. One entry per project; the page template in src/app/work/[slug] renders it. */

export type Media =
  | { t: 'web'; src: string; cap: string }
  | { t: 'phones'; cap: string; img?: string; src?: string[] }
  | { t: 'slot'; cap: string };

export type Section = {
  h: string;
  lead?: string;
  items?: [string, string][];
  note?: string;
  media?: Media[];
};

/* A beat is one short section of a story-style case study: a small label, a heading that reads
   like a sentence, one to three sentences with the key line in **ink**, then something to try. */
export type Beat = {
  label?: string;
  h: string;
  b: string;
  demo?: 'names' | 'compare' | 'contrast' | 'stretch' | 'pipeline' | 'scroll' | 'ship' | 'tree' | 'layers';
  cap?: string;
  media?: Media[];
  done?: [string, string][];
  rows?: [string, string][]; // the same, set as a small table
  foot?: string;             // a quiet closing line
  links?: [string, string][]; // text links that close the section, address then label
};

export type CaseStudy = {
  tag?: string;         // small label above the title
  title?: string;       // the title as a sentence, when it differs from the name
  story?: Beat[];       // story layout; when present it replaces s
  n: string;            // name
  k: string;            // kind, shown under the title in previews
  y: string;            // year
  tint: string;         // panel tint behind screenshots
  one: string;          // the opening paragraph
  open?: boolean;       // story layout: show that paragraph under the facts
  demo?: string;        // the page's own film, when it is not the one its card plays (mp4 + webp still)
  facts: [string, string][];
  s: Section[];
  cover?: string;
  mac?: string;         // cover: the product's web screen in the MacBook frame (public/media/dev, from scripts/devices.py)
  macDark?: string;     // the same, dark theme
  phone?: string;       // cover: a phone screen in the iPhone frame, in front of the MacBook
  vid?: string;         // explainer video as the cover
  poster?: string;
  vidLabel?: string;
  film?: string;        // launch film, opened in a dialog
  link?: [string, string];
};

export const CASES: Record<string, CaseStudy> = {
'sline-sales':{
 tag:'Case study · Psquare, for Sline Elevator',
 title:'Sline Sales, from the first call to a running lift',
 story:[
  {h:'One deal, six handoffs',b:'Selling an elevator isn\'t one sale. **It\'s a lead, a quote, a contract, a payment plan, a shipment and an installation**, and different people own each step. Before Sline Sales, most of that lived in calls and chats.',demo:'stretch',cap:'Switch between how a deal used to travel and how it moves now'},
  {label:'The problem',h:'Nobody could see the whole deal',b:'Where a lead stood sat in people\'s heads. Payments and shipments were tracked apart, so **a delay on one side could quietly hit the other**. And the CEO couldn\'t see sales and the team\'s workload together.'},
  {label:'The pipeline',h:'Six stages everyone reads the same way',b:'**Every lead moves through the same six stages**, from new lead to job won, so a salesperson and the CEO look at a deal and see the same thing. Drag a lead across.',demo:'pipeline',cap:'The real stages from the product. Drag a card, or focus one and use the arrow keys',
   media:[{t:'web',src:'/media/case/sline_sales_web_02.webp',cap:'The leads board in the product'}]},
  {label:'Key decisions',h:'Dashboards that never scroll away',b:'A leader opens the dashboard to scan, not to read. So **the page itself never scrolls, the cards do**, and the overview never moves out from under you.',demo:'scroll',cap:'Scroll inside the frame in both modes and watch what stays put'},
  {h:'Shipments and payments, side by side',b:'Each order shows where it is between factory, port, customs and site. **A held shipment shows up next to the payment it holds up**, before it turns into a surprise.',demo:'ship',cap:'Drag the shipment along, then hold it at customs',
   media:[{t:'web',src:'/media/case/sline_sales_web_04.webp',cap:'Shipments from factory to site, in the product'}]},
  {h:'Projects, then departments, then tasks',b:'**Work is structured the way the company is.** Each project has departments, and each department\'s tasks move through to do, in progress and overdue.',demo:'tree',cap:'Open a department and tap a task to move it along',
   media:[{t:'web',src:'/media/case/sline_sales_web_06.webp',cap:'Project overview after the sale'}]},
  {label:'Underneath',h:'One design system under almost every screen',b:'I built the system alongside the product. **Almost every screen is made from it**, so a change to one token carries through everywhere it\'s used.',demo:'layers',cap:'Pull the layers apart, then switch the theme and watch one token change the button'},
  {label:'On mobile',h:'The field side, sized for a phone',b:'Sales, team view, shipments, payments and the elevator catalogue. **The same product, for people who aren\'t at a desk.**',
   media:[{t:'phones',img:'/media/case/trio-1.webp',src:['/media/case/sline_sales_mobile_01.webp','/media/case/sline_sales_mobile_05.webp','/media/case/sline_sales_mobile_04.webp'],cap:'Sales home, shipment tracking and payment milestones'}]},
  {label:'Where it stands',h:'In use at Sline Elevator',b:'Sline Sales was built for one company, around how it sells. Its team uses it in their own work. I don\'t have usage numbers, so there are none here.',
   done:[['In use','inside Sline Elevator, by its own team'],['Shown','at industry exhibitions and summits, including Chicago and China'],['Launch film','made by me, for its launch']]}
 ],
 mac:'/media/dev/sline-sales-mac.webp',phone:'/media/dev/sline-sales-iphone.webp',n:'Sline Sales',k:'Elevator sales and delivery',y:'2026',tint:'#DFE5EE',cover:'/media/cover-sales.webp',
 one:'An elevator business runs from a first phone call to a lift running in someone\'s building, months later. Sline Sales holds that whole stretch in one place: leads, quotes, payment milestones, shipments from factory to site and the team doing the work.',
 facts:[['Role','Product and design system designer, 0 to 1'],['Platforms','Web and mobile'],['Year','2026'],['Status','In use at Sline Elevator']],
 film:'/media/sales-film.mp4',
 s:[
  {h:'The problem',lead:'Selling an elevator is not one sale. It is a lead that turns into a quote, a contract, a payment plan, a shipment across borders and an installation, with different people owning each step.',
   items:[['The deal lived in people\'s heads','Where a lead stood, who spoke to them last and what was promised sat in calls and chats, not in a system.'],['Money and logistics ran apart','Payment milestones and shipments were tracked separately, so nobody could see if a delay on one side would hit the other.'],['Leadership had no single view','The CEO could not see sales and the team\'s workload together.']],
   note:'one deal, six handoffs, no shared view'},
  {h:'What I built',lead:'I took it from 0 to 1: research, iterations, the UI and the design system under it. Almost every screen is built on that system. It started from the Impact Realty CRM we had built for real estate, and was reshaped for how elevators are actually sold and delivered.',
   items:[['A six-stage pipeline','Every lead moves through the same stages, from new lead to job won, so the whole team reads a deal the same way.'],['Three dashboards for three moments','A pre-sale view for leads, a post-sale project overview and a main dashboard that ties them together.'],['Shipments as a timeline','Each order shows where it is between factory, port, customs and site, with delays flagged before they turn into surprises.'],['Payments as milestones','Each project carries its payment plan, so a stalled payment is visible next to the work it holds up.']],
   media:[{t:'web',src:'/media/case/sline_sales_web_01.webp',cap:'Main dashboard: revenue, task allocation, team and shipments in one view'},{t:'web',src:'/media/case/sline_sales_web_02.webp',cap:'The six-stage leads pipeline'}]},
  {h:'Decisions',lead:'A few calls shaped most of the product.',
   items:[['No page scroll on dashboards','Cards scroll inside themselves, so the overview never moves out from under you. A leader can scan everything without losing their place.'],['People and performance on one screen','A member\'s profile shows their tasks and their sales together, because that is the question a CEO actually asks.'],['Projects, then departments, then tasks','Work is structured the way the company is: each project has departments, each department has tasks moving through to do, in progress and overdue.']],
   media:[{t:'web',src:'/media/case/sline_sales_web_06.webp',cap:'Project overview after the sale'},{t:'web',src:'/media/case/sline_sales_web_04.webp',cap:'Shipments from factory to site'}]},
  {h:'On mobile',lead:'The field side of the same product: sales, team view, shipments, payments and the elevator catalogue, sized for a phone.',
   media:[{t:'phones',img:'/media/case/trio-1.webp',src:['/media/case/sline_sales_mobile_01.webp','/media/case/sline_sales_mobile_05.webp','/media/case/sline_sales_mobile_04.webp'],cap:'Sales home, shipment tracking and payment milestones'}]},
  {h:'Where it stands',lead:'Sline Sales was built for one company, around how it sells. Sline Elevator\'s team uses it in their own work. I don\'t have usage numbers, so there are none here. The company has shown Sline at industry exhibitions and summits, including in Chicago and China, and the response was good. I also made its launch film.',note:'internal tools are still real products'}
 ]},
'sline-services':{mac:'/media/dev/sline-services-mac-v2.webp',phone:'/media/dev/sline-services-iphone-client-v2.webp',n:'Sline Services',k:'Elevator service platform',y:'2025 to 2026',tint:'#E6E3F1',cover:'/media/cover-services.webp',
 one:'A service platform for an elevator company: a client app for memberships, bookings and SOS requests, a technician app for field work, a master admin for the whole backend and a live operations dashboard. One coherent design language across every role in the business. Screens redesigned in 2026 for this portfolio.',
 facts:[['Role','Product designer, end to end'],['Platforms','Android, iOS and web'],['Industry','Elevators'],['Status','Live']],
 link:['https://slinetech.com','Visit slinetech.com'],
 s:[
  {h:'The problem',lead:'The company designs, installs and maintains lifts and escalators, for residential, commercial and infrastructure projects. Its after-sales service ran the traditional way: phone calls, manual requests and paper trails.',
   items:[['Delayed communication','Breakdowns were reported by call or manual request, which slowed the response.'],['Missed maintenance cycles','Clients did not know when the next service was due.'],['Poor tracking','No record of where technicians were or what had been done.'],['No transparency for clients','Membership cover, history and lift details were out of reach.'],['Slow dispatch','Weak allocation meant delayed technician response.'],['Scattered records','Requests, complaints, callbacks, contracts and asset history were tracked separately.']],
   note:'everything was reactive. someone had to call first'},
  {h:'The goal',lead:'Build a smart, connected service ecosystem that improves uptime, communication and satisfaction. That meant one product for three very different people: the client who owns the lift, the technician who services it and the admin who runs the operation.',
   items:[['Improve service efficiency','Fewer calls and handoffs between a request and a visit.'],['Reduce downtime','Faster response when a lift stops.'],['Increase client satisfaction','Clients see what is happening without having to ask.'],['Improve AMC renewals','Annual maintenance contracts are the recurring side of the business.']],
   note:'three users, one service, one language'},
  {h:'The constraints',lead:'The scope was wide and the audiences had little in common. Every decision had to hold up across all of them.',
   items:[['Three people, three contexts','An operations lead at a desk, a technician on site and a client on a phone.'],['Many modules, one product','Service, installs, assets, parts, workforce, routing, sales and CRM had to share one set of patterns.'],['Dense data, fast decisions','A dispatch screen carries a map, a queue and a roster at the same time.'],['It also had to sell','The marketing site and the product needed to read as one brand.']],
   note:'the hard part was density, not scope'},
  {h:'The decision',lead:'The first structural question was where dispatch should live. It is the moment the whole product exists for, so its placement shaped everything around it.',
   items:[['A: a dedicated dispatch page','Calm and focused, but the operator leaves the map and the queue to assign a job, then comes back.'],['B: assign inside the dashboard (chosen)','Denser, but the request, the map and the technicians stay in one view. The emergency sits beside the map, and under the map every technician has a row: how many minutes away they are, and what their day already holds. Sending someone shows what it moves. Here Rahul is closest, so his 10:45 visit becomes 11:20 and that client is told.']],
   note:'if dispatch needs a second tab, the screen has failed',
   media:[{t:'web',src:'/media/case/sline_service_web_01-v2.webp',cap:'Dashboard: the emergency, the map and each technician\'s day. Sending Rahul moves his next visit from 10:45 to 11:20'},{t:'web',src:'/media/case/sline_service_web_08-v2.webp',cap:'Live tracking'}]},
  {h:'The client app',lead:'For the client, every screen answers a question they used to phone someone to ask.',
   items:[['Lift breakdown','One-tap immediate visit reports a fault instantly.'],['Stuck in a lift','A built-in SOS button connects straight to emergency support.'],['Service awareness','A reminder card shows the next service date, type and time, and can be rescheduled in the app.'],['Membership details','Plan type, validity, covered spare parts and a comparison with other plans.'],['Operation history','Past operations, issues found, work completed and parts replaced, per lift.'],['Elevator details','Model, capacity, installation year, specifications, AMC status and documents for each elevator.'],['Technician tracking','Live location with technician details and ETA.']],
   note:'the SOS button is the one I hope nobody needs',
   media:[{t:'phones',img:'/media/case/trio-2-v2.webp',src:['/media/case/sline_client_app_01.webp','/media/case/sline_client_app_04.webp','/media/case/sline_client_app_02.webp'],cap:'Home, SOS and the technician on the way'},{t:'phones',img:'/media/case/trio-3-v2.webp',src:['/media/case/sline_client_app_06-v2.webp','/media/case/sline_client_app_03-v2.webp','/media/case/sline_client_app_05-v2.webp'],cap:'Membership, callbacks and rating the visit'}]},
  {h:'The technician app',lead:'For the technician, the app replaces the notebook, the group chat and the guesswork about what to carry.',
   items:[['Weekly schedule','Auto-assignment shows service locations, details and timings.'],['Bag service','The spare parts required for each service are listed, so the technician arrives prepared.'],['Petty cash','Expenses are recorded and tracked in one place.'],['Operation history','Past services with full details, visible to technician and admin.'],['In-app chat','A direct channel to the admin and super admin.'],['Attendance and leave','Mark attendance, apply for leave and see the remaining balance.']],
   note:'the bag list saves a second trip',
   media:[{t:'phones',img:'/media/case/trio-4-v2.webp',src:['/media/case/sline_technician_app_01-v2.webp','/media/case/sline_technician_app_03-v2.webp','/media/case/sline_technician_app_04-v2.webp'],cap:'Today\'s jobs, the parts bag and the service checklist'}]},
  {h:'The admin dashboard',lead:'For the admin, the dashboard turns scattered follow-ups into one view of the whole operation.',
   items:[['Smart map view','Real-time location of every technician and their ongoing operation.'],['Attendance view','Who is present or absent, with check-in and check-out history.'],['Operations dashboard','Scheduled services, emergency requests, technician-wise allocation and pending tasks together.'],['Sales and membership','Membership records, month-wise and year-wise purchases, and yearly spare-parts revenue.']],
   note:'one screen instead of five phone calls',
   media:[{t:'web',src:'/media/case/sline_service_web_03-v2.webp',cap:'Operations'},{t:'web',src:'/media/case/sline_service_web_07-v2.webp',cap:'Technician profile with the spare parts bag'}]},
  {h:'The system',lead:'The products share one design system, and almost every screen is built on it, so a client, a technician and an admin are recognisably using the same service.',
   items:[['Lexend Deca','One typeface in five weights, on a scale of 36, 27, 21, 16, 14, 12 and 9.'],['Mobile grid','16px margins and 20px gutters, with a 56px cell for touch targets.'],['Five-step process','Understand, research, define, design, validate.']],
   note:'small rules, used everywhere'},
  {h:'The outcome',lead:'Sline Services is custom software, used inside Sline for its own service work. It grew out of an earlier service product I designed at Psquare. Much of the structure carried over, and the features changed to fit how Sline works. Sline has since been shown at industry exhibitions and summits, including in Chicago and China, with a good response. The marketing site is live at slinetech.com, with the operations dashboard, technician profiles and the client app behind it. I wasn\'t given usage numbers, so there are none here.',
   note:'made for one company, used by its team'},
  {h:'What I would change',lead:'Three things I would do differently if I started this again tomorrow.',
   items:[['Agree on the numbers first','Pick two measures before design starts, such as time to assign and first-visit fix rate, so the next version can be judged against something.'],['Put it in technicians\' hands sooner','The field app is used one-handed and in a hurry. Earlier testing on site would have shaped it more than any review at a desk.'],['Design the bad-signal states early','Field work loses connection. Offline and empty states deserve the same care as the happy path.']],
   note:'next time: numbers before pixels'}
 ]},
'arcgrow':{mac:'/media/dev/arcgrow-mac.webp',phone:'/media/dev/arcgrow-iphone-tasks.webp',n:'ArcGrow',k:'Architecture operations',y:'2026',tint:'#E7E6E3',cover:'/media/cover-arcgrow.webp',
 one:'An operations platform for architecture and design firms, from the team behind Sline. It brings projects, drawings, teams, consultants, approvals and execution workflows into one system. It is now being marketed and it is too early for results, so this page shows its structure and intent.',
 facts:[['Role','Product designer'],['Platforms','Web and mobile'],['Year','2026'],['Status','Now being marketed']],
 s:[
  {h:'The problem',lead:'An architecture project is run by many hands: architects, clients, consultants, PMCs, vendors and site teams. Each tends to work in its own channel, and the project lives in the gaps between them. ArcGrow starts from five places where execution breaks down.',
   items:[['Fragmented communication','Projects rely on scattered WhatsApp groups, emails and disconnected discussions.'],['Drawing revision confusion','Multiple drawing versions across teams cause coordination delays and execution errors.'],['Limited project visibility','Management struggles to see progress, workload and milestones in real time.'],['Coordination gaps between teams','Stakeholders work in disconnected workflows.'],['Unstructured execution','Manual follow-ups and inconsistent workflows reduce accountability and delay delivery.']],
   note:'most of this currently lives in WhatsApp groups'},
  {h:'The approach',lead:'One platform that connects every execution layer, following the order a project actually moves in: planning, coordination, documentation, approvals, execution, delivery. Office teams and site teams use it differently, so desktop and mobile are given different jobs.',
   note:'desktop to oversee, mobile to report',
   media:[{t:'web',src:'/media/case/arcgrow_web_01.webp',cap:'Project overview'},{t:'phones',img:'/media/case/trio-5.webp',src:['/media/case/arcgrow_mobile_02.webp','/media/case/arcgrow_mobile_08.webp','/media/case/arcgrow_mobile_04.webp'],cap:'On site: board, notes and calendar'}]},
  {h:'The modules',lead:'The platform is split into named modules, each owning one part of the work, so a firm can see where a task, a drawing or a conversation belongs.',
   items:[['Arc Projects','Phases, deliverables, milestones and payment stages.'],['Arc Board','Tasks, priorities and deadlines, with status and team workload at a glance.'],['Arc Calendar','Client meetings, site visits, deadlines, design reviews and approval schedules.'],['Arc Chats','Project-specific communication between every stakeholder.'],['Arc Docs','Revision management, drawing repositories and approval tracking.'],['Arc Notes','Meeting and site visit notes, with checklists, voice notes and photos.'],['Arc Members','The people on each project and their roles.'],['Arc Organisation','The firm itself: its company workspace and how it is set up.'],['Arc Portfolio','Completed projects turned into client-ready showcases.']],
   note:'one name per job, so nothing has two homes',
   media:[{t:'web',src:'/media/case/arcgrow_web_03.webp',cap:'Arc Board'},{t:'web',src:'/media/case/arcgrow_web_04.webp',cap:'Arc Docs'},{t:'web',src:'/media/case/arcgrow_web_07.webp',cap:'Arc Portfolio'}]},
  {h:'Where it stands',lead:'ArcGrow is built and now being marketed. It\'s too early for results.',note:'more to show once there is more to tell'}
 ]},
'slinetech':{mac:'/media/dev/slinetech-mac.webp',n:'Sline Tech',k:'Website',y:'2026',tint:'#E3E4F0',cover:'/media/cover-slinetech.webp',
 one:'The website for Sline Technologies, the company behind the Sline aftersales platform. It had to explain a product with a lot of moving parts, service requests, field teams, contracts, inventory and customers, without turning into a feature dump.',
 facts:[['Role','Website design'],['Client','Sline Technologies'],['Year','2026'],['Status','Live']],
 link:['https://slinetech.com','Visit slinetech.com'],
 s:[
  {h:'The brief',lead:'Sline is an aftersales service management platform for businesses that install and maintain things: elevators, HVAC, facility management and industrial equipment. The site needed to say what the platform is in one line, then earn the demo request. The line it landed on: structuring systems for success.',note:'one line, then the proof',
   media:[{t:'web',src:'/media/case/slinetech_web_01.webp',cap:'Hero'}]},
  {h:'Problems first',lead:'Instead of opening with features, the site opens with the problems buyers already know: missed maintenance schedules, slow technician response, scattered service requests, asset history nobody can find. Each one sits next to the real product screen that fixes it, shown on a device in a dark, quiet set.',
   items:[['Missed maintenance','Schedules tracked by hand slip, and breakdowns follow.'],['Delayed response','Without structured dispatch the right technician arrives late.'],['Poor coordination','Requests, complaints, callbacks and contracts live in different channels.'],['Fragmented history','Equipment data, service records and warranties are scattered.']],
   media:[{t:'web',src:'/media/case/slinetech_web_03.webp',cap:'Problems, each paired with the screen that fixes it'},{t:'web',src:'/media/case/slinetech_web_02.webp',cap:'What Sline is, in two sentences'}]},
  {h:'What shipped',lead:'The site is live at slinetech.com, with the platform story, modules, industries, an FAQ and a demo request.'}
 ]},
'psquare-web':{mac:'/media/dev/psquare-web-mac-light.webp',macDark:'/media/dev/psquare-web-mac-dark.webp',n:'Psquare Company website',k:'Website, design and build',y:'2026',tint:'#E8E2EE',
 one:'The new website for Psquare Company, the studio I work at. I was asked to redesign the old site and ended up starting from scratch: structure, copy direction, visual design, both themes, every motion film and the build itself. I did it end to end in about a month and a half. The client side gave feedback.',
 facts:[['Role','Sole designer and builder'],['Tools','Figma and Claude Code'],['Time','About 1.5 months'],['Status','Launching soon']],
 link:['https://psquareweb.vercel.app/','Preview the site'],
 s:[
  {h:'The starting point',lead:'The old site was a dark Framer template. It had a tagline, floating text and animation, but no hierarchy and almost nothing about what Psquare actually builds. Polishing it would have kept the problem, so I started again from the structure.',note:'structure before styling',
   media:[{t:'web',src:'/media/case/psqweb-dark-hero.webp',cap:'The new home page, dark theme'}]},
  {h:'The first version',lead:'My first full version was built and working. It told the story in long scroll chapters, from "your business runs on someone\'s memory" to "from first call to closed", with a lot of text along the way. Looking at it as a first-time visitor, it read like every other company site: generic, slow to get to the point, and a little boring. The client and my boss liked it. I made the case for rebuilding anyway: the first impression was the whole job, the message had to be direct, and the work had to carry it. The version going live is the rebuild.',note:'built, then set aside',
   items:[['Kept','The headline, the purple and the product videos.'],['Cut','The long narrative chapters and most of the copy.'],['Changed','Work moved up to carry the message, and the site got a second theme.']],
   media:[{t:'web',src:'/media/case/psqweb-v1-hero.webp',cap:'Version one: the same line, more text around it'},{t:'web',src:'/media/case/psqweb-v1-story.webp',cap:'Version one: story chapters, one idea per scroll'}]},
  {h:'Lead with the work',lead:'The site says what Psquare does in one line, then shows it. The products the studio built, Sline Sales, ArcGrow, Suryacon and Sline Services, each get their own scene with the real interface, and each has a case page that follows the product into the place it is used.',
   items:[['One line up front','Software, designed around how your business actually works.'],['Real products, real screens','No stock illustrations. Every device shows the actual product.'],['Case pages per product','Problem, objectives and features, written in plain language.']],
   media:[{t:'web',src:'/media/case/psqweb-work-v2.webp',cap:'Selected work, one product per scene'},{t:'web',src:'/media/case/psqweb-case.webp',cap:'Sline Sales case page: the product where it is used'}]},
  {h:'Two themes, designed twice',lead:'The old site had one fixed dark theme. The new one has light and dark, and both were designed as full themes rather than one inverted from the other. Gradients, surfaces, buttons and contrast were tuned for each, so neither feels like the fallback.',note:'switch the toggle, nothing breaks',
   media:[{t:'web',src:'/media/case/psqweb-light-hero.webp',cap:'The same hero in the light theme'},{t:'web',src:'/media/case/psqweb-dark-cap.webp',cap:'Capabilities, dark'},{t:'web',src:'/media/case/psqweb-light-cap.webp',cap:'Capabilities, light'}]},
  {h:'Motion, made in-house',lead:'Every product film on the site is mine. I made them with Figma and Claude Code, so the products could be shown moving instead of as still mockups. This was the hardest part of the project and took a good share of the time.',
   media:[{t:'web',src:'/media/case/psqweb-wall.webp',cap:'The studio wall: product films playing on devices'}]},
  {h:'Where it stands',lead:'The site is built and goes live on the Psquare domain soon. Until then it can be previewed at the link above. I have no traffic or conversion numbers to share yet.',
   media:[{t:'web',src:'/media/case/psqweb-cta.webp',cap:'The closing call to action and footer'}]}
 ]},
'psquare-ds':{n:'Three products, three systems',k:'Design system overhaul',y:'2026',tint:'#E3E6EA',cover:'/media/cover-psds.webp',
 one:'Two live enterprise products and one in development, with no design system, no documented flows and no documentation of any kind. I read all three backwards from the screens that had already shipped, audited every component, type scale and spacing decision, fixed what was broken, and delivered research, user flows, a design system for each product and screens rebuilt against them. All while regular delivery carried on.',
 facts:[['Role','Sole systems designer, one senior reviewer'],['Window','Six months, alongside live product work'],['Not mine','Implementation, owned by engineering'],['Outcome','Three documented systems where there were none']],
 link:['https://design-system-overhaul.vercel.app/','Read the full case study'],
 s:[
  {h:'Three ways of working',lead:'These products were not inconsistent by accident. A salesman working a pipeline needs different things from a service master triaging a queue, and both differ from a prediction interface built for conversation. Forcing them into one shared system would have been the wrong answer. Each needed its own. What none of them had was any system at all.',
   items:[['CRM and leads','For a salesman. Poppins, medium density, pill shapes. Live.'],['Operations','For a service master. Lexend Deca, compact, rectangular. Live.'],['AI platform','For prediction. Gilroy, roomy and dark, pill shapes. Designed, not launched.']],
   note:'one way of deciding, applied three times'},
  {h:'Nobody asked for a system',lead:'There was no design system, no user flow documentation and no written record of a single decision. I argued for a window to build all three, on one condition: shipping could not slow down. So I could not invent a system and ask teams to adopt it. I had to recover the one already implied by the screens, in pieces, across products already in production.',
   items:[['Read backwards','Start from finished screens. Whatever shipped is the real specification.'],['Compare on one wall','Nothing looks inconsistent until it sits next to its alternatives in the same frame.'],['Only durable rules','Write down the structure all three can share. Leave every value to each product.']],
   note:'make the invisible visible. do not stop the machine'},
  {h:'Twelve ways to build one button',lead:'The audit started with the most ordinary component. I pulled every primary action from the three products onto one board: twelve buttons, four labels for the same operation, four radii, two case conventions and heights from 34 to 48px. Every one was a defensible local decision. Nobody had ever seen them side by side.',
   media:[{t:'web',src:'/media/case/psds_audit.webp',cap:'Component audit: twelve primary actions on one board'}]},
  {h:'One pattern, three costumes',lead:'Mapping the core journeys was supposed to show three different products. It showed one sequence built three times: find, filter, open, act, confirm, return. The words on screen changed. The shape of the work did not.',
   media:[{t:'web',src:'/media/case/psds_pattern.webp',cap:'The same six-step journey across all three products'}]},
  {h:'Built the same way',lead:'Each product got its own system, and all three follow the same structure: raw primitives named by value, semantic tokens with one naming grammar shared by all three, the same six collections (colour, typography, spacing, layout, radius, stroke) holding 268 variables per system, components specified with six states, and product screens rebuilt against their own system. Learn one and you can read the other two.',
   items:[['Six states, every variant','Default, hover, pressed, focus, disabled and loading, filled in completely in all three. Before, none had a focus state.'],['Annotated flows as handover','Each step labelled with its trigger, resulting state and component, so a developer can build without opening the file.']]},
  {h:'Contrast, fixed inside the brand',lead:'The audit found three contrast failures on primary actions, the buttons people press most. Every fix used a value that already existed in that product\'s own ramp, so no brand colour changed.',
   items:[['CRM primary','3.85 to 4.61. The label moved to Flame 600, already in its own ramp.'],['AI primary','3.37 to 6.23. A black label on the same magenta.'],['Ops secondary','1.27 to 7.83. Text moved onto a solid surface.']],
   media:[{t:'web',src:'/media/case/psds_contrast.webp',cap:'Three failures, fixed without touching the brand'}]},
  {h:'What changed, honestly',lead:'Before: no system in any of the three products, no documented flows, three improvised spacing scales and no focus states. After: three documented systems built from zero, 268 variables in each, every core journey mapped, one token grammar, a 4px spacing base in each and focus states in all three. I did not capture delivery times before starting, and implementation stayed with engineering, so I have no speed or adoption numbers to claim.',
   note:'no baseline, no percentage'},
  {h:'What I would change',items:[['Put the flows on one wall sooner','The shared pattern was obvious the moment the three journeys sat side by side. That should have been week one.'],['Specify focus first','The state nobody asks for belongs in the first spec, not the last.'],['Measure before you start','Without a baseline I can describe the change but not prove the gain.']]}
 ]},
'era':{n:'ERA',k:'Branded house design system',y:'2026',tint:'#E0EBE8',cover:'/media/cover-era.webp',vid:'/media/era-film.mp4',poster:'/media/era-explainer.webp',vidLabel:'ERA explainer film, 90 seconds',
 one:'A self-directed design system for a branded house: three brands, each with its own typeface, in light and dark, from one source. The same Button markup renders all three. Accent, typeface and corner radius come from tokens.',
 facts:[['Role','Design, tokens, components, docs'],['Timeline','September to October 2026'],['Scope','3 brands, 2 modes, 23 components'],['Contrast','138 of 138 pairs pass AA']],
 link:['https://era-case-study.vercel.app','Read the full ERA case study'],
 s:[
  {h:'The problem',lead:'Four ways a shared library breaks.',
   items:[['The fork','Copying a component instead of tokenising the value that differs.'],['The flag','Brand conditionals inside components, so every new brand means editing every component.'],['The quiet accessibility hole','One accent passes contrast and the next does not, with no check.'],['The documentation lie','Docs show one brand and leave the others guessing.']],
   note:'a component is allowed to know something it should not'},
  {h:'Three token layers',lead:'Primitives hold raw values. Brand re-points primitives per brand. Semantics re-point brand per colour mode, and they are the only layer components may read. No component contains a hex value, a pixel radius or a raw spacing number, so adding a brand is a data change, not a code change.',
   items:[['From Figma, never by hand','762 Figma variables across three collections generate 1,505 CSS custom properties for six brand and mode combinations.'],['The build refuses drift','If any reference does not resolve, the build fails, which keeps Figma and code in sync.']],
   media:[{t:'web',src:'/media/case/era_button_brands.webp',cap:'The same Button in Iris, Cyan and Jade. Only the tokens change.'}]},
  {h:'The audit',lead:'A live audit checks the computed colour of every text and background pair, per brand and mode. The first run failed 10 of 23 pairs, and both causes were in the tokens, not the components. Now all 138 pass AA.',
   note:'verify what the browser draws, not the configuration'},
  {h:'What I would change',items:[['Audit contrast earlier','It was the most valuable work and I built it last.'],['Decide the token set deliberately','About 40 brand role tokens are unused, and unused tokens teach people that tokens are optional.']]}
 ]},
'blast-radius':{n:'Blast Radius',k:'Design system tool',tag:"Case study · Blast Radius, a personal project on Razorpay's Blade",title:'See what will happen before you change it',y:'2026',tint:'#F3E4D8',demo:'/media/case/blast-radius-demo',open:true,
 one:'A small change in a design system can move things nobody meant to touch. Blast Radius shows you which ones, what will look wrong and what to do instead, before you change anything.',
 link:['https://sanyamdesign.github.io/blast-radius/','Try the tool'],
 facts:[['Role','Idea, design and direction'],['Built with','Claude, which wrote the code'],['Year','2026'],['Status','Live, first version']],
 s:[],
 story:[
  {h:'The question I ask every time',b:`I look after the design systems at Psquare. Before I change anything, I ask: **will this change something else too, and will that break a product we've already designed?**

Once or twice, it did. One change broke the whole design and I had to go back to an older version. So now I work out what could break, find two or three ways to do it, and pick the safest one that's practical. **But all of that happens in my head.** I wanted to see it.`},
  {label:'The problem',h:'Same button, very different damage',b:'Say you want rounder buttons in Blade, 12px instead of 8px. You can change the shared 8px value, or only the button. **Both give you the same button. Only one of them quietly changes your tables.**',
   demo:'names',cap:'All 94 components in Blade. Switch between the two and watch what moves'},
  {label:'What I got wrong first',h:'It showed everything it knew',b:`An early version had a big number, a chart made of lines, 24 names and three warnings, all at once. When I opened it, it was too much to read. **I wanted it direct, with no extras.**

So I cut it to one message, one problem you can see, and one safer option. The rest is still there, closed until you need it.`,
   demo:'compare',cap:'Drag to compare. Both are real versions'},
  {label:'Key decision',h:'Impact first, preview second',b:"The first idea was to put the preview at the top. I moved the impact above it. **A preview shows you what you asked for. The impact shows you what you didn't.**"},
  {label:'Something it caught',h:'An orange brand would be hard to read',b:"Blade has a built-in way to change the brand colour. Pick orange, and it puts white text on the button at a contrast of 2.8 to 1. **Normal text needs 4.5 to 1.** The tool shows that next to today's blue and suggests a darker orange that passes.",
   demo:'contrast',cap:'White text on any colour, checked against WCAG AA'},
  {label:'How it works',h:'It only analyses, it never changes the code',b:`It scanned Blade's React code once and saved what uses what. You type "make buttons rounder", and it looks up the answer. **The preview is Blade's real components with a different setting.** To show the full loop, I had one change made for real, as a pull request on my own copy: three words of code, with the impact written next to them.`,
   media:[{t:'web',src:'/media/case/blast-orange.webp',cap:'An orange brand, checked before anyone ships it'}],
   links:[['https://github.com/sanyamdesign/blade/pull/1','See the change on GitHub'],['https://github.com/sanyamdesign/blast-radius','See the code']]},
  {label:'Does it make sense to someone else?',h:'One designer, no explanation',b:"I showed it to a designer without explaining it. He said it shows what will happen if we change something. **That's the whole idea, so his words became the line at the top.** One person isn't proof. Next I want to watch designers do a real task with it."},
  {label:'Where it stands',h:'A first version, with clear limits',b:'I directed it and Claude wrote the code. I decided what a designer sees first, what to remove and when it was still confusing.',
   rows:[['It covers','Corners on buttons, inputs and chips, and the brand colour'],['It counts','Direct uses in the React code, not components further down the chain'],['Not AI yet','It matches what you type with simple rules'],['Next','Real AI for vaguer asks, like "make the form feel friendlier", with the scan still giving the facts']],
   foot:"Blade is Razorpay's open source design system. Razorpay didn't make or review this project."}
 ]}
};
export const ORDER = ['sline-sales','sline-services','arcgrow','slinetech','psquare-web','blast-radius','psquare-ds','era'];
