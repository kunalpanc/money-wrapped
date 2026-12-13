/**
 * ALL THE SLIDE TEXT — safe to edit!
 *
 * Each slide has a list of "nice" lines and a list of "savage" lines. We pick one at random.
 * Words in {curly braces} get replaced with your numbers. If a line uses a {placeholder}
 * that a slide doesn't have (e.g. no {comparison}), that line is simply skipped, so every
 * slide needs at least one line that only uses its always-available placeholders.
 *
 * House rules (there's a test that checks some of these):
 *  - Roast the spending habit, never the person.
 *  - No jokes about income, being broke, debt, bodies, health, identity or anything sensitive.
 *  - Funny and a little mean. Never hurtful.
 */

export type Vibe = 'nice' | 'savage'
type Lines = Record<Vibe, string[]>

export const COPY = {
  // Placeholders: none
  intro: {
    nice: [
      'You had a whole year. Let’s see what you did with it.',
      'Every tap, swipe and “just this once.” Let’s go.',
      'Your money had quite the year. Here’s the recap.',
      'Some of this will make you proud. Some of it will make you laugh.',
      'Get comfy. Your 2026 is about to replay.',
      'This is your year, one purchase at a time.',
    ],
    savage: [
      'Your bank statement has been waiting for this moment.',
      'We read every transaction. Every. Single. One.',
      'Your wallet asked us not to show you this. We’re showing you anyway.',
      'Brace yourself. The receipts are in.',
      'You can’t unsee this. We checked.',
      'Let’s relive some decisions.',
    ],
  },

  // Placeholders: {amount} {perDay} and sometimes {comparison}
  total: {
    nice: [
      'That’s {comparison}. Not that anyone’s counting. (We are.)',
      'That’s {comparison}. Every one of them, a memory.',
      'That works out to {perDay} a day. You kept the economy going.',
      'That’s {comparison}. What a year to be alive.',
      'About {perDay} a day, every day. Consistency is a skill.',
      'That’s {comparison}. You lived a little. Okay, a lot.',
    ],
    savage: [
      'That’s {comparison}. Just saying.',
      'That’s {perDay} a day. Your card never got a day off.',
      'That’s {comparison}. Hope it was worth it. It was, right?',
      'That’s {comparison}. Your wallet would like a word.',
      '{perDay} a day. Even on the days you “didn’t buy anything.”',
      'That’s {comparison}. Bold of you.',
      'Your card did more cardio than you did this year.',
    ],
  },

  // Placeholders: {category} {share} {amount}
  topCategory: {
    nice: [
      '{share} of your money went to {category}. You know what you like.',
      '{category} took the crown with {amount}.',
      'When in doubt, you chose {category}. {share} of the time, in fact.',
      '{amount} on {category}. A clear favorite.',
      '{category} was your love language this year.',
      'Out of everything, {category} won your heart (and {share} of your spending).',
    ],
    savage: [
      '{share} on {category}. That’s not a category, that’s a personality.',
      '{amount} on {category}. We’re not judging. Okay, a little.',
      '{category} called. It wants to thank you personally.',
      '{share} of your money went to {category}. The rest just watched.',
      'If {category} had a loyalty program, you’d run it.',
      '{amount} on {category}. You didn’t have a budget, you had a theme.',
    ],
  },

  // Placeholders: {merchant} {amount} {visits} ("121 visits") {times} ("121 times") {avg}
  topMerchant: {
    nice: [
      'You and {merchant}: {visits}. That’s a relationship.',
      '{merchant} saw you {times} this year. They probably miss you already.',
      '{amount} at {merchant}. They should name something after you.',
      '{visits}, about {avg} each. A loyal regular.',
      '{merchant} was your go-to, {times} over.',
      'Your favorite place to spend: {merchant}. A classic.',
    ],
    savage: [
      '{visits} at {merchant}. Do you… live there?',
      '{merchant} made {amount} off you. You’re basically an investor. Without the returns.',
      '{amount} at {merchant}. They should send you a holiday card.',
      '{visits}. {merchant} doesn’t need marketing, they have you.',
      'About {avg} a visit, {times} over. The math is mathing, sadly.',
      '{merchant}’s next earnings call should thank you by name.',
    ],
  },

  // Placeholders: {merchant} (your #1)
  top5: {
    nice: [
      'Your top five. A well-rounded lineup.',
      'The places that got you through 2026.',
      'Five favorites, one great year.',
      '{merchant} led the pack, but everyone did their part.',
      'Your all-stars of 2026.',
      'Your 2026 starting lineup.',
    ],
    savage: [
      'Five companies that are very happy you exist.',
      'The top five that ate your budget.',
      '{merchant} at number one. Shocking to no one.',
      'These five should be paying you rent.',
      'Your financial advisors, apparently.',
      'If these five had a group chat, you’d be the topic.',
    ],
  },

  // Placeholders: {amount} {orders} ("137 orders") {merchant} {avg} and sometimes {comparison}
  delivery: {
    nice: [
      '{orders}. Why go out when the food comes to you?',
      'That’s {comparison}. Convenience is worth something, right?',
      '{amount} on delivery. Your front door has seen some things.',
      '{orders}, about {avg} each. Dinner was always handled.',
      'Your delivery drivers know your porch by heart.',
      '{merchant} brought you {orders}. Teamwork.',
    ],
    savage: [
      'That’s {comparison}. On delivery. Let that sink in.',
      '{orders}. Your kitchen is decorative at this point.',
      '{amount} on delivery. Your stove filed a missing person report.',
      'Your {merchant} driver could find your door blindfolded.',
      '{orders}, and every time you said “I’ll cook tomorrow.”',
      '{avg} a meal. Plus the fee. Plus the tip. Plus the lukewarm fries.',
    ],
  },

  // Placeholders: {merchant} {visits} {every} {amount}
  coffee: {
    nice: [
      'That’s once {every}. A ritual is a ritual.',
      '{visits} coffees. Every one of them, deserved.',
      'Once {every}. Your barista’s favorite regular.',
      '{amount} on coffee. Fuel for a big year.',
      '{merchant}, once {every}. Some things are sacred.',
      '{visits} cups of motivation.',
    ],
    savage: [
      'Once {every}. That’s not a habit, that’s a lifestyle.',
      '{amount} on coffee. You could’ve bought the machine. Several machines.',
      'Your blood type is {merchant} now.',
      'Once {every}. Your barista starts your order when you park.',
      '{visits} coffees and you’re still tired.',
      '{amount} on coffee. Bean there, overspent that.',
    ],
  },

  // Used when there's no coffee slide but there IS fast food. Placeholders: {merchant} {visits} {every} {amount}
  fastFood: {
    nice: [
      'That’s once {every}. Quick, easy, delicious.',
      '{visits} fast food runs. Sometimes you just need fries.',
      '{merchant}, a dependable classic.',
      '{amount} on fast food. Efficient eating.',
      'Once {every}. The drive-thru is always open for you.',
      '{visits} quick bites to power through 2026.',
    ],
    savage: [
      'Once {every}. The drive-thru speaker knows your voice.',
      '{merchant} should give you a reserved parking spot.',
      '{amount} on fast food. Fast for them, not for your wallet.',
      '{visits} runs. “Just fries,” you said. Every time.',
      'Once {every}. That’s basically a standing reservation.',
      '{merchant} has a booth with your name on it.',
    ],
  },

  // Placeholders: {subs} ("7 subscriptions") {monthly} {yearly}
  subscriptions: {
    nice: [
      '{subs}, {yearly} this year. Worth a quick review?',
      'You’re paying {monthly} a month. Still using all of them?',
      '{yearly} a year on subscriptions. Consider this your friendly reminder.',
      '{subs} keeping your life running.',
      'Here’s every recurring charge we found. Keep the ones you love.',
      '{monthly} a month, on autopilot. Good to know where it goes.',
    ],
    savage: [
      '{subs}. When’s the last time you opened half of these?',
      '{yearly} a year on things you forgot you signed up for.',
      '{monthly} a month, gone before you even wake up.',
      '{subs}. Free trials are not free, apparently.',
      'Your bank account is a subscription box now.',
      '{yearly} this year. That “cancel anytime” button is lonely.',
    ],
  },

  // Placeholders: {merchant} {amount} {date}
  biggest: {
    nice: [
      '{amount} at {merchant} on {date}. A big moment.',
      'Your biggest purchase of the year. Hope you love it.',
      'On {date}, you went big at {merchant}.',
      '{amount} in one go. Treat yourself, right?',
      '{date} was a big day for {merchant}.',
      'Your single biggest splurge: {merchant}.',
    ],
    savage: [
      '{date}. {merchant}. {amount}. Do you remember where you were?',
      '{amount} in one tap. Your card felt that one.',
      '{merchant} on {date}. Was it on sale? Tell us it was on sale.',
      'One purchase. {amount}. Zero hesitation.',
      '{date}: the day your card needed a nap.',
      '{amount} at {merchant}. Hope it came with a good warranty.',
    ],
  },

  // Placeholders: {month} {amount} {day}
  month: {
    nice: [
      '{month} was your biggest month at {amount}. Must’ve been a good one.',
      'And your favorite day to spend? {day}s.',
      '{month} went all out. {day}s did too.',
      '{amount} in {month}. Memories were made.',
      '{day}s were your day. Clearly.',
      '{month} was a whole vibe: {amount} of it.',
    ],
    savage: [
      '{month}: {amount}. What happened? Actually, don’t tell us.',
      '{day}s are dangerous for you.',
      '{month} was a financial plot twist.',
      '{amount} in {month}. Your card still thinks about it.',
      'Every {day}, your wallet braces itself.',
      '{month}: {amount}. Your card is still recovering.',
    ],
  },

  // Placeholders: {personality}
  personality: {
    nice: [
      'Wear it proudly.',
      'Every great year needs a theme. This was yours.',
      'Honestly? It suits you.',
      'Your spending, summed up in one title.',
      'Screenshot this. It’s you.',
      'Certified. Official. Yours.',
    ],
    savage: [
      'We don’t make the rules. Your bank statement does.',
      'The data has spoken. No appeals.',
      'Put it in your bio. You earned it.',
      'Tell your friends before your bank does.',
      'You can’t argue with receipts.',
      'This one’s going on your permanent record.',
    ],
  },

  // Placeholders: {amount} {grown} {base}
  invest: {
    nice: [
      'Invest that {base} money every year instead, and in 10 years it could be {grown}.',
      'Small habits, big numbers. {amount} a year could become {grown}.',
      'Future you says hi. And would like {grown}.',
      'Just something to think about: {grown} in 10 years.',
      '{amount} a year at 8% for 10 years. That’s {grown}. Food for thought.',
      'Not saying stop. Just saying {grown}.',
    ],
    savage: [
      'Your {base} habit is a {grown} habit in disguise.',
      '{grown}. That’s what it could’ve become. Just saying.',
      'Future you just read this and cried a little.',
      '{amount} a year, invested for 10 years: {grown}. Hope it was worth it.',
      'Plot twist: you could’ve been rich-ish.',
      '{grown}. Sit with that.',
    ],
  },

  // Placeholders: none
  summary: {
    nice: [
      'What a year. Here’s to 2027.',
      'That’s a wrap on 2026.',
      'Thanks for an unforgettable year.',
      'Your year, wrapped up nicely.',
      'Cheers to the next one.',
      'Share it. You earned it.',
    ],
    savage: [
      'That’s a wrap. Your wallet needs a vacation.',
      'Screenshot it before you regret it.',
      'New year, same habits?',
      'Your 2027 budget has entered the chat.',
      'No refunds on this recap.',
      '2026: you spent it well. Mostly.',
    ],
  },
} satisfies Record<string, Lines>

export type CopyKey = keyof typeof COPY

/** Two descriptions per personality per vibe. Keys match the ids in personalities.ts. */
export const PERSONALITY_COPY: Record<string, Lines> = {
  'doordash-diplomat': {
    nice: ['Why go to the restaurant when the restaurant can come to you?', 'You’ve mastered the art of dinner arriving at your door.'],
    savage: ['You’ve tipped more drivers than you’ve met neighbors.', 'Your front door gets more visitors than your kitchen gets use.'],
  },
  'subscription-hoarder': {
    nice: ['You like having options. Lots of options.', 'Every app, every service. You’re always first to know.'],
    savage: ['You’re paying for at least three things you forgot exist.', 'Free trial? More like free-for-one-week, paid-forever.'],
  },
  'weekend-warrior': {
    nice: ['Weekdays are for work. Weekends are for living.', 'Saturday and Sunday are when your year really happened.'],
    savage: ['Monday to Friday you’re a monk. Saturday you’re a rock star.', 'Your card takes weekdays off to rest up for Saturday.'],
  },
  'caffeine-loyalist': {
    nice: ['Your barista knows your order and your name.', 'Fueled by coffee and good intentions.'],
    savage: ['You don’t drink coffee. Coffee drinks your budget.', 'Your barista could pick you out of a lineup.'],
  },
  'jet-setter': {
    nice: ['Home is wherever the boarding pass says.', 'You collect passport stamps, not regrets.'],
    savage: ['Your suitcase has more miles than your car.', 'You’re never home. Your plants have noticed.'],
  },
  'cart-commander': {
    nice: ['You know a good deal when you see one.', 'Your doorstep is a very busy place.'],
    savage: ['“Add to cart” is basically your cardio.', 'Your delivery guy waves at you like an old friend.'],
  },
  'main-character': {
    nice: ['Dinners, drinks, brunches. You show up.', 'If there’s a table, you’re at it.'],
    savage: ['You’ve never said no to a group dinner. Not once.', 'Your calendar is a restaurant reservation list.'],
  },
  'home-chef': {
    nice: ['The grocery store is your happy place.', 'You cook, you plan, you eat well.'],
    savage: ['You know the grocery store layout better than your own closet.', 'Fancy olive oil is your one weakness. Okay, and cheese.'],
  },
  'quiet-saver': {
    nice: ['No wild habits, no chaos. Your wallet sleeps well at night.', 'Steady, sensible, and in control.'],
    savage: ['We looked for something to roast. You didn’t give us much.', 'Your bank statement is the most boring thing we read all year. Respect.'],
  },
}

/** How each category reads in a sentence ("You spent $500 on online shopping"). */
export const CATEGORY_WORDS: Record<string, string> = {
  'Food delivery': 'food delivery',
  'Fast food': 'fast food',
  Restaurants: 'restaurants',
  Coffee: 'coffee',
  'Bars and nightlife': 'bars and nightlife',
  Groceries: 'groceries',
  Rideshare: 'rideshare',
  Gas: 'gas',
  'Shopping (online)': 'online shopping',
  'Shopping (in store)': 'shopping',
  'Subscriptions and streaming': 'subscriptions',
  Travel: 'travel',
  Entertainment: 'entertainment',
  'Health and fitness': 'health and fitness',
  'Bills and utilities': 'bills',
  Other: 'other stuff',
}

/** Emoji shown with each category. */
export const CATEGORY_EMOJI: Record<string, string> = {
  'Food delivery': '🛵', 'Fast food': '🍟', Restaurants: '🍝', Coffee: '☕', 'Bars and nightlife': '🍸', Groceries: '🛒',
  Rideshare: '🚕', Gas: '⛽', 'Shopping (online)': '📦', 'Shopping (in store)': '🛍️', 'Subscriptions and streaming': '📺',
  Travel: '✈️', Entertainment: '🎟️', 'Health and fitness': '💪', 'Bills and utilities': '💡', Other: '✨',
}

/** Emoji for each personality. */
export const PERSONALITY_EMOJI: Record<string, string> = {
  'doordash-diplomat': '🛵', 'subscription-hoarder': '📺', 'weekend-warrior': '🎉', 'caffeine-loyalist': '☕',
  'jet-setter': '✈️', 'cart-commander': '📦', 'main-character': '🥂', 'home-chef': '🧑‍🍳', 'quiet-saver': '🧘',
}

/** Small labels above each slide's big number. */
export const KICKERS = {
  intro: 'Money Wrapped 2026',
  total: 'In 2026, you spent',
  topCategory: 'Your #1 category',
  topMerchant: 'Your #1 spot',
  top5: 'Your top 5',
  delivery: 'Food delivery',
  coffee: 'Coffee runs',
  fastFood: 'Fast food runs',
  subscriptions: 'Subscriptions found',
  biggest: 'Your biggest purchase',
  month: 'Your priciest month',
  personality: 'Your money personality',
  invest: 'If you had invested it',
  summary: 'My 2026, wrapped',
} satisfies Record<CopyKey, string>

/** Small print on the investing slide. */
export const INVEST_DISCLAIMER = 'Illustration only, not financial advice. Assumes 8% a year, invested at the start of each year for 10 years. Real returns vary.'
