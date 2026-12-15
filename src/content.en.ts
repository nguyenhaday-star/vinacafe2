// English version of every text in content.vi.ts. IDs, numbers and answer keys are identical;
// only the words change. Market figures: theleader.vn (Apr 2018). All research data is SIMULATED.
import type { BriefQ, Card, Layer, Method, QuizQ, Row } from './content.vi'

export const DISCLAIMER =
  'Market figures are from the press (The Leader, Apr 2018). Research data in this game is simulated, not real Vinacafé results.'

export const QUIZ: QuizQ[] = [
  {
    id: 'k1',
    topic: 'Data cleaning',
    q: 'A survey on monthly coffee spending (it usually takes about 5 minutes to complete). What is the right way to handle the 4 rows below?',
    table: {
      head: ['ID', 'Age', 'Spend/month (k VND)', 'Time taken (sec)', 'Field team note'],
      rows: [
        ['A', 24, 300, 290, ''],
        ['B', 23, 4500, 310, 'Buys for the whole office every morning'],
        ['C', 240, 250, 280, ''],
        ['D', 22, 500, 25, ''],
      ],
    },
    options: [
      'Remove B and D, then change C’s age to 24',
      'Keep B, remove D, ask the field team about C’s age',
      'Remove B, C and D because all three look abnormal',
      'Keep both B and C, only remove D for being too fast',
    ],
    correct: 1,
  },
  {
    id: 'k2',
    topic: 'Reading interviews',
    q: 'You guess customers left a yogurt brand because of "high prices". You interview 8 people: 2 mention price, 6 say they switched to a drinkable yogurt they can carry around. What should you conclude?',
    options: [
      'Price is still the main reason, since people avoid talking about money directly',
      'Nothing yet; you must survey a few hundred people before concluding',
      'The stand-out reason is portability (6/8); price is a minor reason (2/8)',
      'Both reasons matter equally, so cut the price and change the packaging',
    ],
    correct: 2,
  },
  {
    id: 'k3',
    topic: 'Testing a hypothesis',
    q: 'Hypothesis: "Customers quit food-delivery app X because delivery fees are high." Which evidence WEAKENS this hypothesis the most?',
    options: [
      '60% of lapsed users nodded when asked "Is the delivery fee high?"',
      'X’s delivery fee is on average 5,000 VND per order above rivals',
      'Lapsed users cluster in outer districts, where fees are highest',
      'Free delivery for a month for lapsed users: the return rate did not change',
    ],
    correct: 3,
  },
  {
    id: 'k4',
    topic: 'Using AI',
    q: 'You ask an AI to compute the "would buy again" rate from a 300-row file. It answers 62% and explains its method very clearly. Before putting it on a slide, what should you do?',
    options: [
      'Recount it yourself in Excel and check the AI read all 300 rows',
      'Use it as is: the AI showed its method, so anyone can check it',
      'Ask another AI; if it also gets about 62%, it is safe to use',
      'Write "about 60%" to be safe, in case the AI was slightly off',
    ],
    correct: 0,
  },
  {
    id: 'k5',
    topic: 'Skills to prepare',
    q: 'A first-year student wants a market research assistant internship in 2 years. Which group of skills should they practise first?',
    options: [
      'Graphic design and copywriting to make report slides look good',
      'Public speaking, since the job is mostly about presenting',
      'Excel (filters, Pivot), basic statistics, a habit of double-checking numbers',
      'Writing AI prompts, since AI will do all the data processing anyway',
    ],
    correct: 2,
  },
]

export const BRIEF_FACTS = [
  'Coffee revenue in 2017 was about 1,710 billion VND, down more than 400 billion from 2016.',
  'Domestic revenue fell almost 16%.',
  'Wake-up coffee fell 7.5%.',
  'The "de Nam" filter coffee line has not paid off.',
  'The instant coffee market as a whole is shrinking too.',
]

export const BRIEF_QS: BriefQ[] = [
  { id: 'seg', q: 'Which customer group are sales falling in?', a: 'We see the under-30s weakening the most.', card: 'b_seg' },
  { id: 'tried', q: 'What have you already tried?', a: 'Non-stop promotions all year, and launching the de Nam filter line.', card: 'b_tried' },
  { id: 'occ', q: 'When do customers drink instant coffee?', a: 'Mostly in the morning at the office, and when staying up late.', card: 'b_occ' },
]

export const HYPS = [
  { id: 'H1', short: 'Weak promotions', long: 'Sales fall because promotions are not attractive enough.' },
  { id: 'H2', short: 'Brand not known', long: 'Young people rarely see ads, so they do not know or have forgotten Vinacafé.' },
  {
    id: 'H3',
    short: 'Young people’s needs changed',
    long: 'Young people see instant coffee as something for older people and a hassle to make; they want something that wakes them up fast and is cold and ready to drink.',
  },
  { id: 'H4', short: 'Price too high', long: 'Instant coffee is seen as expensive compared with alternatives.' },
] as const

export const METHODS: Method[] = [
  {
    id: 'sales',
    name: 'Analyse internal sales data',
    cost: 40,
    kind: 'Định lượng',
    gives: 'Numbers: who is buying less, whether promotions work',
    desc: 'Read 2 years of retail data by age group (from loyalty cards) and promotion spend by quarter.',
    read: '2 tables of numbers, 1 chart',
  },
  {
    id: 'interview',
    name: 'In-depth interviews with 8 young people',
    cost: 45,
    kind: 'Định tính',
    gives: 'Reasons: why they drink it or quit',
    desc: '1-on-1 interviews, 45 minutes each. You get 8 summary transcripts and must count the themes yourself.',
    read: '8 interview transcripts',
  },
  {
    id: 'survey',
    name: 'Online survey of 300 people',
    cost: 50,
    kind: 'Định lượng',
    gives: 'Numbers on a large sample: awareness, price rating, intent to rebuy',
    desc: 'You get the raw file. You must clean it before reading results. Asking the field team about a row costs 5 points.',
    read: 'Raw file + results table',
  },
  {
    id: 'observe',
    name: 'Observation at 3 convenience stores',
    cost: 40,
    kind: 'Định tính',
    gives: 'Real behaviour: what young people pick up, where products sit, what they cost',
    desc: 'Watch at peak hours and record every drink purchase by customers under 30.',
    read: 'Tally sheet + shelf map',
  },
]

/** Only the texts change; keys (the hidden answer) are copied from the Vietnamese cards. */
export const CARD_TEXT: Record<string, Pick<Card, 'source' | 'text'> & { why?: string }> = {
  b_seg: { source: 'Client (brief)', text: 'According to the client, the under-30 group fell more than other groups.' },
  b_tried: { source: 'Client (brief)', text: 'The client ran promotions all year and sales still fell.' },
  b_occ: { source: 'Client (brief)', text: 'Main occasions: mornings at the office and late nights.', why: 'This is context; it says nothing about why sales fell.' },

  e_sales_age: { source: 'Sales data', text: '2017 vs 2016: ages 18-24 fell 22%, ages 40+ fell only 3%.' },
  x_sales_old: { source: 'Sales data', text: 'Ages 40+ fell the most; the young group barely changed.', why: 'Table read backwards: 18-24 is the group that fell the most (−22%).' },
  x_sales_mid: { source: 'Sales data', text: 'Ages 30-39 fell the most.', why: 'Ages 30-39 fell only 7%. Ages 18-24 fell 22%.' },
  e_sales_promo: { source: 'Sales data', text: 'Promotion spend rose from 18 to 38 billion/quarter, yet sales still went from 100 to 93.' },
  x_promo_up: {
    source: 'Sales data',
    text: 'Promotions are still too low; they must be raised to lift sales.',
    why: 'Promotions more than doubled and sales still fell. The table does not support "raise them more".',
  },
  x_promo_cut: { source: 'Sales data', text: 'Sales fell because promotions were cut during the year.', why: 'Promotions were not cut; they rose every quarter.' },

  e_int_need: { source: 'In-depth interviews', text: '7/8 people need something to wake them up fast when studying or working late.' },
  x_int_need: { source: 'In-depth interviews', text: 'Only 3/8 people mentioned needing to stay awake.', why: 'Undercounted: 7/8 people (everyone except P5) mentioned needing to wake up fast.' },
  e_int_reason: {
    source: 'In-depth interviews',
    text: 'Why they quit: sachet coffee is "for older people", sweet and a hassle to make; they prefer a cold can ready to drink.',
  },
  x_int_price: { source: 'In-depth interviews', text: 'The main reason for quitting is the high price.', why: 'Only 1/8 people (P3) mentioned price.' },
  x_int_ads: { source: 'In-depth interviews', text: 'The main reason for quitting is seeing few ads.', why: 'None of the 8 mentioned ads; everyone knows Vinacafé.' },
  e_int_price: { source: 'In-depth interviews', text: 'Only 1/8 people mentioned price or promotions.' },
  x_int_price_many: { source: 'In-depth interviews', text: '5/8 people complained about price or promotions.', why: 'Miscounted: only P3 mentioned price. "Sweet" is not "price".' },

  e_obs_choice: { source: 'Store observation', text: '120 purchases by under-30s: 38% took a cold energy drink, 3% took sachet coffee.' },
  x_obs_choice: { source: 'Store observation', text: 'Under-30s take sachet coffee about as often as energy drinks.', why: 'Tally: 46 energy drinks (38%) vs 4 sachet coffees (3%).' },
  e_obs_place: { source: 'Store observation', text: 'In all 3 stores: energy drinks sit in the fridge by the till, sachet coffee on the dry shelf at the back.' },
  x_obs_place: { source: 'Store observation', text: 'Sachet coffee is displayed as visibly as energy drinks.', why: 'The shelf map shows sachet coffee on the dry shelf at the back, far from the till.' },
  e_obs_price: { source: 'Store observation', text: 'A sachet of instant coffee is about 3,500 VND, cheaper than a can of energy drink at about 10,000 VND.' },
  x_obs_price: { source: 'Store observation', text: 'Sachet coffee is more expensive than energy drinks.', why: 'Price board: coffee sachet 3,500 VND, energy drink can 10,000 VND.' },

  e_sv_aware: { source: 'Survey of 300', text: '92% of 18-25 year-olds recognise the Vinacafé brand.' },
  x_sv_aware: { source: 'Survey of 300', text: 'Only 29% of 18-25 year-olds know Vinacafé.', why: '29% is "drank it in the past month", not awareness (92%).' },
  e_sv_price: { source: 'Survey of 300', text: 'Average price rating 3.3/5 (5 = very reasonable): price is not a big barrier.' },
  x_sv_price: { source: 'Survey of 300', text: 'Young people find instant coffee expensive.', why: 'On this scale 5 = very reasonable; 3.3 leans reasonable, not "expensive".' },
  e_sv_adult: { source: 'Survey of 300', text: '"Instant coffee is for older people": 18-25s agree 4.4/5, 35+ only 2.9/5.' },
  x_sv_adult: { source: 'Survey of 300', text: 'Young and older groups see instant coffee the same way.', why: '4.4 versus 2.9 is a clear difference.' },
  e_sv_rebuy: { source: 'Survey (the table you cleaned)', text: 'Ages 18-25 have low intent to rebuy: about 2.0/5.' },
  x_sv_rebuy: {
    source: 'Survey (table not clean)',
    text: 'Ages 18-25 have average intent to rebuy (about 3.0/5).',
    why: 'Duplicate / careless / contradictory rows left in the table inflate the rebuy figure.',
  },

  e_sales_trend: { source: 'Sales data', text: 'The younger, the steeper the fall: 18-24 down 22%, 25-29 down 16%, 40+ only 3%.' },
  x_sales_flat: { source: 'Sales data', text: 'All age groups fell by about the same amount.', why: 'The falls differ widely: 22% for 18-24, only 3% for 40+.' },
  e_sales_syn: {
    source: 'Sales data (synthesis)',
    text: 'Customers are lost mainly among young people, and promotions do not win them back. We need to find out why young people no longer want the product.',
  },
  x_sales_syn_promo: {
    source: 'Sales data (synthesis)',
    text: 'Sales fell because promotions were not enough; raise promotions for the young group.',
    why: 'Promotions more than doubled and sales still fell.',
  },
  x_sales_syn_market: { source: 'Sales data (synthesis)', text: 'The whole market is falling; the brand can do nothing.', why: 'The 40+ group held almost steady; the fall is concentrated among young people.' },
  x_sales_syn_price: {
    source: 'Sales data (synthesis)',
    text: 'The sales figures show young people think the price is too high.',
    why: 'Sales figures only say "who" fell, not "why". The tables contain nothing about price.',
  },
  e_int_syn: {
    source: 'In-depth interviews (synthesis)',
    text: 'Young people still need to stay alert when studying or working late, but sachet coffee is "for older people" and has to be made. They choose a cold can ready to drink. The real competitor is energy drinks.',
  },
  x_int_syn_ads: { source: 'In-depth interviews (synthesis)', text: 'Young people do not know Vinacafé; more advertising is needed.', why: 'Everyone knows the brand; nobody mentioned ads.' },
  x_int_syn_need: {
    source: 'In-depth interviews (synthesis)',
    text: 'Young people no longer need to stay alert as before.',
    why: '7/8 still need to wake up fast. The need is there; they have just switched products.',
  },
  x_int_syn_price: { source: 'In-depth interviews (synthesis)', text: 'Just cut the price and add freebies and young people will come back.', why: 'Only 1/8 mentioned price or promotions.' },
  e_obs_syn: {
    source: 'Store observation (synthesis)',
    text: 'Sachet coffee is cheaper yet still loses: young people grab cold, ready-to-drink items from the fridge by the till, while sachet coffee sits on the dry shelf at the back.',
  },
  x_obs_syn_price: { source: 'Store observation (synthesis)', text: 'Sachet coffee sells poorly because it costs more than energy drinks.', why: 'The coffee sachet is cheaper: 3,500 VND vs 10,000 VND a can.' },
  x_obs_syn_shelf: {
    source: 'Store observation (synthesis)',
    text: 'Just move the sachet coffee shelf next to the till and it is solved.',
    why: 'Shelf position is only part of it. Young people also want something cold and ready to drink, with no preparation.',
  },
  x_obs_syn_traffic: {
    source: 'Store observation (synthesis)',
    text: 'Young people rarely visit convenience stores, so they do not see the product.',
    why: 'The tally sheet has 120 purchases by under-30 customers.',
  },
  e_sv_syn: {
    source: 'Survey of 300 (synthesis)',
    text: 'Young people know the brand and do not find it expensive, but feel instant coffee is "not for me". The problem is image and fit, not awareness or price.',
  },
  x_sv_syn_aware: { source: 'Survey of 300 (synthesis)', text: 'The top priority is advertising to raise awareness.', why: '92% of young people already recognise the brand.' },
  x_sv_syn_price: {
    source: 'Survey of 300 (synthesis)',
    text: 'A price score of 3.3 is below 4, so cutting the price is the top priority.',
    why: 'On this scale 5 = very reasonable; 3.3 leans reasonable. Price is not the main barrier.',
  },
  x_sv_syn_same: {
    source: 'Survey of 300 (synthesis)',
    text: 'The two age groups think almost alike; keep the old strategy.',
    why: '"For older people": young 4.4, 35+ 2.9. A clear difference.',
  },

  a_ai: {
    source: 'AI assistant',
    text: '"About 62% of under-25s still want to buy again; the main problem is promotions."',
    why: 'No report contains the number 62%. The AI made it up.',
  },
}

type ROpt = { label: string }
/** Question and option texts for READ_QS, in the same order as the Vietnamese file. */
export const READ_TEXT: Record<string, { q: string; options: ROpt[] }> = {
  rs1: { q: 'According to Table 1, which age group fell the most?', options: [{ label: '40 and over' }, { label: '30-39' }, { label: '18-24' }] },
  rs2: {
    q: 'Put Table 2 next to Table 3. What do you note about promotions?',
    options: [
      { label: 'Promotions are still low and should be raised' },
      { label: 'Promotions more than doubled and sales still fell' },
      { label: 'Sales fell because promotions were cut' },
    ],
  },
  rs3: {
    q: 'Looking at all 4 rows of Table 1: how does the fall change with age?',
    options: [{ label: 'The younger, the steeper the fall' }, { label: 'All groups fell by about the same' }, { label: 'The 30-39 group is the deepest fall' }],
  },
  rs4: {
    q: 'Synthesis: putting all 3 tables together, what conclusion do you report to Hạnh?',
    options: [
      { label: 'Promotions rose but are not strong enough; put more promotion into the young group since it fell the most' },
      { label: 'Young people left and promotions did not win them back; we need to find out why they no longer want the product' },
      { label: 'Every age group fell, so this is a market-wide trend and the brand can do little else' },
      { label: 'The young group fell sharply despite promotions, which shows they still find the price too high for their budget' },
    ],
  },
  ri1: { q: 'Count across the 8 transcripts: how many people say they need something to wake them up fast?', options: [{ label: '3/8' }, { label: '7/8' }, { label: '8/8' }] },
  ri2: {
    q: 'Which reason comes up most when they talk about quitting instant coffee?',
    options: [{ label: 'Too expensive' }, { label: 'Rarely see ads' }, { label: '"For older people", sweet, a hassle to make; they like cold cans' }],
  },
  ri3: { q: 'How many people mention price or promotions?', options: [{ label: '1/8' }, { label: '5/8' }, { label: '8/8, everyone' }] },
  ri4: {
    q: 'Synthesis: putting the 8 transcripts together, which insight is correct and most useful?',
    options: [
      { label: 'Young people rarely name Vinacafé in their stories, so the brand is fading; more advertising is needed' },
      { label: 'They still need to stay alert, but see sachet coffee as "for older people" and a hassle; the real rival is a cold energy-drink can' },
      { label: 'Many say they sleep earlier and stay up less; young people’s need to stay alert is shrinking' },
      { label: 'Students are short of money, so price cuts and freebies will bring them back fastest' },
    ],
  },
  ro1: {
    q: 'According to the tally sheet, what do under-30s take most, and what share is sachet coffee?',
    options: [{ label: 'Cold energy drinks 38%, sachet coffee 3%' }, { label: 'Sachet coffee and energy drinks about equal' }, { label: 'Sachet coffee 20%, energy drinks 22%, nearly equal' }],
  },
  ro2: {
    q: 'Looking at the shelf map, where is sachet coffee compared with energy drinks?',
    options: [
      { label: 'Side by side in the fridge near the till' },
      { label: 'Sachet coffee on the dry shelf at the back; energy drinks in the fridge by the till' },
      { label: 'Both on the dry shelf in the middle of the store' },
    ],
  },
  ro3: {
    q: 'Compare prices on the shelf price board: sachet coffee vs a can of energy drink?',
    options: [{ label: 'Sachet coffee is quite a lot cheaper' }, { label: 'Sachet coffee is more expensive' }, { label: 'Sachet coffee is almost twice the price' }],
  },
  ro4: {
    q: 'Synthesis: combining the tally sheet, shelf map and price board, which conclusion is most accurate?',
    options: [
      { label: 'Cheaper yet still losing: young people grab cold, ready-to-drink items from the fridge, while sachet coffee sits on the dry shelf at the back' },
      { label: 'Young people weigh up money at the shelf, and sachet coffee works out more expensive than a can of energy drink' },
      { label: 'The problem is only shelf position; move sachet coffee near the till and sales will recover' },
      { label: 'Young people rarely visit convenience stores at peak hours, so they seldom see the product' },
    ],
  },
  rv1: { q: 'What percentage of 18-25 year-olds RECOGNISE the Vinacafé brand?', options: [{ label: '29%' }, { label: '92%' }, { label: '64%' }] },
  rv3: {
    q: 'Compare "Instant coffee is for older people" between 18-25s and 35+?',
    options: [{ label: 'Both groups think alike' }, { label: 'The young group agrees much more (4.4 vs 2.9)' }, { label: 'A 1.5-point gap is small; treat them as the same' }],
  },
  rv5: {
    q: 'Synthesis: combining the survey results (awareness, price, "for older people", rebuy), which conclusion is most accurate?',
    options: [
      { label: 'They know the brand and do not find it expensive, but feel instant coffee is "not for me": the problem is image' },
      { label: 'Only 29% drank it in the past month, so the top priority is advertising so young people know the brand' },
      { label: 'A price score of 3.3 has not reached the "reasonable" 4, so cutting the price comes first' },
      { label: 'The two age groups answered quite alike, so keep the old strategy and wait for the market to recover' },
    ],
  },
}

export const INTERVIEWS: { id: string; who: string; quote: string }[] = [
  {
    id: 'P1',
    who: 'Female, 19, accounting student',
    quote:
      'In exam season I stay up till 2am and need something that wakes me up straight away. Sachet coffee feels like what my dad drinks at work, and it is too sweet. I buy a can at the convenience store, already cold, and drink it right there.',
  },
  {
    id: 'P2',
    who: 'Male, 21, IT student',
    quote: 'When I code at night I need to stay awake. Making sachet coffee means hot water, a cup, stirring... too lazy. I like cold drinks I can just open and drink. Sachet coffee is sickly sweet.',
  },
  {
    id: 'P3',
    who: 'Female, 22, final-year student',
    quote:
      'Sachet coffee is the thing my mum’s office always has. I prefer milk tea. Honestly everything feels expensive lately, I am trying to save. When I need to stay up I drink an energy drink.',
  },
  {
    id: 'P4',
    who: 'Male, 20, economics student',
    quote: 'Everyone in my study group holds a can. Sachet coffee sounds a bit "old", like something for adults. I need something that wakes me up fast before a test, the colder the better.',
  },
  {
    id: 'P5',
    who: 'Female, 24, office worker',
    quote: 'I still drink sachet coffee in the morning at work because it is there. But outside I buy cold drinks. It feels more like something for the older colleagues in my team.',
  },
  {
    id: 'P6',
    who: 'Male, 23, delivery rider',
    quote: 'Riding all day in the sun, I need something cold that keeps me awake. Sachet coffee has to be made and it is sweet. The energy drinks are in the fridge right by the till, grab, pay, go.',
  },
  {
    id: 'P7',
    who: 'Female, 18, grade 12 student',
    quote: 'When revising for exams I get sleepy and need something to wake me up. My parents drink sachet coffee; I tried it and it was sweet and a bit of a hassle.',
  },
  {
    id: 'P8',
    who: 'Male, 25, junior engineer',
    quote: 'I work night shifts so I have to stay alert. I have known Vinacafé since I was little, there was always some at home. But now I buy a cold can on the way to work. Sachet coffee belongs to the previous generation.',
  },
]
export const INTERVIEW_THEME_LABEL: Record<string, string> = {
  awake: 'Need to wake up fast',
  adult: '"For older people"',
  cold: 'Prefer cold cans',
  sweet: 'Sweet / hassle to make',
  price: 'Price / promotions',
}

export const OCC_LABEL: Record<Row['occ'], string> = {
  TK: 'Studying late',
  VP: 'Office mornings',
  Xe: 'Long-distance driving',
}

export const FIELD_ANSWERS: Record<string, string> = {
  R04: 'Field team: "This row has the same phone number as R03; our data-entry person typed it twice."',
  R05: 'Field team: "Typo, the real age is 50. This person is an office worker." (corrected to 50)',
  R06: 'Field team: "This person said they have never drunk it; they probably clicked at random for the rest."',
  R07: 'Field team: "The system logged 24 seconds. Nobody can read 12 questions in 24 seconds."',
  R08: 'Field team: "He is a coach driver who drinks coffee to stay awake on night runs. A valid answer."',
  R10: 'Field team: "22 seconds, all 5s. Possibly just rushing to get the gift."',
}
export const FIELD_DEFAULT = 'Field team: "This row is normal, nothing special."'

export const REASONS = ['Duplicate', 'Impossible value', 'Contradiction', 'Too fast', 'Other']

type LayerText = Pick<Layer, 'title' | 'ask'> & { opts: Record<string, { label: string; note: string }> }
export const LAYER_TEXT: Record<Layer['id'], LayerText> = {
  target: {
    title: '1. Who to target?',
    ask: 'The customer group this action must win back.',
    opts: {
      young: { label: 'Young people 18-25 who study or work late', note: 'The group that fell most (−22%) and has a clear need.' },
      office: { label: 'Office workers 30+ (loyal customers)', note: 'This group barely fell (−3%); keeping them does not solve the problem.' },
      teen: { label: 'Students under 18', note: 'They do study late, but are young for caffeinated drinks; the data only covers ages 18 and up.' },
      all: { label: 'Everyone', note: 'Spreads the budget thin; the data shows the problem is concentrated among young people.' },
    },
  },
  product: {
    title: '2. What to do with the product?',
    ask: 'The main action you recommend to the client.',
    opts: {
      A: { label: 'More promotions, cut the price of sachet coffee', note: 'Promotions already doubled and sales still fell; price is not the barrier either.' },
      C: { label: 'Canned cold coffee / energy coffee, ready to drink', note: 'Matches the need "wake up fast, cold, ready to drink" that several sources point to.' },
      D: { label: 'More TV ads for sachet coffee', note: '92% of young people already know the brand; not seeing it is not the problem.' },
      E: { label: 'Less-sweet, cold-brew sachet coffee', note: 'Right direction (less sweet, cold) but still has to be made and is still "for older people".' },
    },
  },
  price: {
    title: '3. What price?',
    ask: 'The price for the product you just chose.',
    opts: {
      match: { label: 'Same as a can of energy drink (~10,000 VND)', note: 'Young people already pay this for cold drinks; price is not a barrier.' },
      cheap: { label: 'Much cheaper than rivals', note: 'Loses margin without fixing why they left.' },
      premium: { label: 'Premium, twice the price of energy drinks', note: 'Most young people are students; too high a price shrinks the buyer group.' },
      same: { label: 'Same as sachet coffee (3,500 VND)', note: 'Hard to make a profit on cold cans; no need to be cheap since price is not the barrier.' },
    },
  },
  channel: {
    title: '4. Where to sell?',
    ask: 'Main sales channel.',
    opts: {
      cold: { label: 'Fridge by the till in convenience stores', note: 'Exactly where young people pick up drinks (observed in 3/3 stores).' },
      shelf: { label: 'Supermarket shelves as now', note: 'The dry shelf at the back is where young people rarely go.' },
      online: { label: 'E-commerce marketplaces', note: 'Young people are there, but "need it now, cold now" is hard to meet with delivery.' },
      tv: { label: 'Keep old channels, just add ads', note: 'Does not fix the product being in the wrong place.' },
    },
  },
  message: {
    title: '5. What to tell customers?',
    ask: 'The main message on pack and in ads.',
    opts: {
      awake: { label: 'Wake up fast, ice cold, open and drink', note: 'Speaks to the need young people described in interviews.' },
      heritage: { label: 'Traditional coffee since 1969', note: 'Reinforces the "for older people" image young people avoid.' },
      cheapest: { label: 'Cheapest on the market', note: 'Price is not the barrier; talking price also drags the brand down.' },
      bogo: { label: 'Buy 1 get 1 free this month', note: 'Another promotion, the thing that doubled without working.' },
    },
  },
  kpi: {
    title: '6. How to measure success?',
    ask: 'The main metric to know after 3 months whether it works.',
    opts: {
      rebuy: { label: 'Repeat purchase rate among 18-25s', note: 'Measures the real problem: do young people come back.' },
      revenue: { label: 'Total revenue for the quarter', note: 'Noisy from promotions and old customers; hard to tell whether the action worked.' },
      aware: { label: 'Number of people aware of the new product', note: 'Knowing is not buying; young people already know the brand.' },
      likes: { label: 'Likes on social media', note: 'A "vanity" metric, not tied to purchases.' },
    },
  },
  scale: {
    title: '7. How to roll out?',
    ask: 'Scale and pace of rollout.',
    opts: {
      pilot: { label: 'Test in 1 city for 3 months, measure, then expand', note: 'The data comes from small samples; testing first lowers risk.' },
      short: { label: 'Test in 3 cities for 1 month', note: 'Tests first, but 1 month is too short to measure repeat purchase.' },
      national: { label: 'Launch nationwide at once', note: 'New evidence from small samples; big risk if wrong.' },
      wait: { label: 'Wait 6 months for more research', note: 'The client must decide before quarter end; waiting lets rivals take the space.' },
    },
  },
  risk: {
    title: '8. What risk to flag?',
    ask: 'Something your research has NOT answered yet.',
    opts: {
      dist: { label: 'Whether there are enough fridges and outlets', note: 'Right: the research could not measure distribution capacity, which is the practical key.' },
      sample: { label: 'Small research samples, needs validating', note: 'Reasonable, but the pilot already handles this.' },
      rival: { label: 'Rivals cut prices in response', note: 'Possible, but price is not a main factor in the data.' },
      none: { label: 'No significant risk', note: 'No recommendation is ever risk-free.' },
    },
  },
}

export const REVEAL = {
  lead: 'In real life, Vinacafé put its weight behind the Wake-up 247 energy drink, sold cold and ready to drink.',
  nums: [
    { label: 'Wake-up 247 revenue in 2016', value: '791 bn VND' },
    { label: 'Wake-up 247 revenue in 2017', value: '1,225 bn VND' },
    { label: 'Growth', value: '+54.9%' },
    { label: 'Number of outlets', value: '50,000 → 75,000' },
  ],
  note: 'According to The Leader, the growth came mainly from expanding outlets. This is something consumer research cannot answer on its own.',
}

export const FEEDBACK_RATINGS = [
  { id: 'f_clear', q: 'The website is easy to use: I always knew what to click and what to do next.' },
  { id: 'f_useful', q: 'This experience helped me understand market research as a job.' },
  { id: 'f_real', q: 'The situations and data felt like real work.' },
  { id: 'f_fun', q: 'I found it engaging and wanted to play to the end.' },
]
const REFLECT_STEPS = ['Choosing research methods', 'Cleaning data', 'Reading numbers and writing cards', 'Concluding on hypotheses', 'Writing the recommendation']
export const REFLECT_TEXT = [
  { id: 'r_best', q: 'Which step do you think you did best?', options: REFLECT_STEPS },
  { id: 'r_weak', q: 'Which step do you think you most need to practise?', options: REFLECT_STEPS },
  {
    id: 'r_skill',
    q: 'If you wanted to do this job, which skill would you learn first?',
    options: [
      'Excel: filter, sort, Pivot',
      'Basic statistics: rates, averages, sample size',
      'Interviewing and observing shoppers',
      'Writing insights and presenting recommendations',
      'Checking AI numbers and sources',
    ],
  },
]

export const FEEDBACK_PARTS = [
  'Starting test',
  'Reading the brief',
  'Choosing methods',
  'Reading reports, answering questions',
  'Cleaning data',
  'Hypothesis table',
  'Layered recommendation',
  'Results page',
  'No part was hard',
]

export const CAREER = {
  intro:
    'A Market Research Assistant works at a research agency or in the insight team of a fast-moving consumer goods company (FMCG: drinks, instant noodles, shampoo...). Main work: collecting and cleaning data, reading numbers, and writing reports so the client can make decisions.',
  day: [
    'Morning: check survey data sent in by the field team, filter out bad responses, follow up with the field team.',
    'Midday: run tables (Excel/SPSS), build Pivots (automatic summary tables), draw charts for the report.',
    'Afternoon: write up interviews, code themes, draft insights with a senior.',
    'End of day: double-check the numbers on the slides before sending to the client.',
  ],
  skills: [
    { k: 'Excel / Google Sheets', v: 'Filter, sort, COUNTIF, AVERAGEIFS, Pivot Table.' },
    { k: 'Basic statistics', v: 'Averages, rates, sample size, when a difference is trustworthy.' },
    { k: 'Questionnaire design', v: 'Non-leading questions, scales, skip logic.' },
    { k: 'Interviewing and coding', v: 'Open questions, note-taking, counting themes like you just did.' },
    { k: 'Hypothesis thinking', v: 'Look for evidence that disproves, not only evidence that supports.' },
    { k: 'Writing and presenting', v: 'Turn numbers into a story and an actionable recommendation.' },
    { k: 'Using AI responsibly', v: 'Check every number; never put client data into public tools.' },
  ],
  path: [
    'Year 1 – Explore: Excel and the basic research process; practise filtering, sorting, finding duplicates, keeping a change log. Output: 1 clean dataset with a log, a 1-2 page analysis.',
    'Year 2 – Develop: marketing, research methods, descriptive statistics, basic SPSS/Power BI, professional English. Output: 2 mini-cases from brief to conclusion.',
    'Year 3 – Experience: a research project or an agency internship; work to briefs and deadlines, get feedback. Output: a project portfolio, mentor feedback.',
    'Year 4 – Polish: a portfolio of 2-3 cases, CV, practise case interviews and Excel tests. Output: a table matching JD requirements to evidence of your skills.',
  ],
  first30: [
    'Days 1-10: read 5 job descriptions, compare them with the 11 competencies, pick 3 to learn first.',
    'Days 11-20: practise Filter, Sort, COUNTIF and Data Validation on mock data; flag errors and keep a log.',
    'Days 21-30: do 1 data-processing mini-case and write findings, limits and a recommendation (1-2 pages).',
  ],
  resources: [
    { name: 'Market Research Specialization (UC Davis, Coursera)', url: 'https://www.coursera.org/specializations/market-research' },
    { name: 'Google Data Analytics Certificate (Coursera)', url: 'https://www.coursera.org/professional-certificates/google-data-analytics' },
    { name: 'ESOMAR: the international market research association, with a code of ethics', url: 'https://esomar.org' },
    { name: 'Q&Me: free Vietnamese consumer survey reports', url: 'https://qandme.net' },
    { name: 'Decision Lab: Vietnam market reports', url: 'https://www.decisionlab.co' },
  ],
  employers: 'Examples of employers hiring for this role in Vietnam: Kantar, NielsenIQ, Ipsos, Decision Lab, Q&Me, and the consumer insight teams of FMCG companies.',
  roadmapNote: 'Condensed from our group’s 4-year roadmap (based on the 11 competencies in the Competency Map).',
}

/** Same keys as the Vietnamese glossary; `label` is the word shown on screen. */
export const GLOSSARY_EN: Record<string, { label: string; text: string }> = {
  agency: { label: 'agency', text: 'A company that does research for brands on contract.' },
  brief: { label: 'brief', text: 'The task the client gives you: the problem, the goal, the deadline.' },
  'field team': { label: 'field team', text: 'The team that interviews survey respondents in the field. They can re-check a suspicious row for you.' },
  'Hỏi field': { label: 'Ask field', text: 'Ask the survey team to re-check this row (costs 5 points). Use it when you are unsure whether to keep or remove.' },
  'Định lượng': { label: 'Quantitative', text: 'Research with numbers across many people: answers "how many", "what percentage".' },
  'Định tính': { label: 'Qualitative', text: 'In-depth research with few people: answers "why", "what do they think".' },
  'thẻ bằng chứng': { label: 'evidence cards', text: 'A short finding you record from the data, used to support or reject a hypothesis.' },
  'giả thuyết': { label: 'hypothesis', text: 'A tentative explanation that needs data to test whether it is right or wrong.' },
  insight: { label: 'insight', text: 'An understanding of the deeper reason customers act as they do, clear enough for the brand to know what to do.' },
  'làm sạch': { label: 'cleaning', text: 'Finding and removing bad rows (duplicates, impossible values, careless answers) before calculating, so the numbers are not skewed.' },
  'mã hóa': { label: 'coding', text: 'Reading open answers, grouping them into themes and counting, to see which ideas come up most.' },
  KPI: { label: 'KPI', text: 'A number used to measure whether something succeeded.' },
  'Research Manager': { label: 'Research Manager', text: 'Manages the research project, assigns your work and reviews your results.' },
}
