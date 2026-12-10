require('dotenv').config();
const { Client, GatewayIntentBits } = require('discord.js');

// ================== SETTINGS (from Variables) ==================
const CHANNEL_ID = process.env.CHAT_CHANNEL_ID; // main chat channel ID
const MIN_MIN = Number(process.env.MIN_MINUTES || 10); // gap between chats (min)
const MAX_MIN = Number(process.env.MAX_MINUTES || 25); // gap between chats (max)
const CHAIN_CHANCE = Number(process.env.CHAIN_CHANCE || 0.3); // chance na susundan agad ng bagong usapan
const MAX_REPLIES_10MIN = Number(process.env.MAX_REPLIES_10MIN || 12); // limit of replies to humans
const REPLY_PING = process.env.REPLY_PING === 'true';
const TZ_NAME = process.env.TZ_NAME || 'Asia/Manila';
const QUIET_HOURS = process.env.QUIET_HOURS; // e.g. "0-6" = no scripted chats 12AM-6AM

// ================== CONVERSATIONS (free, no AI) ==================
// Each line: [speaker position (0,1,2...), "text"]
// {0} {1} {2} = name of the bot in that position
// "when": [startHour, endHour] = only used at those hours (optional)
const CONVOS = [
  {
    lines: [
      [0, "hey guys, how's everyone doing today?"],
      [1, 'pretty good! just a little tired honestly 😅'],
      [0, 'same, i woke up so early for no reason'],
      [1, "the worst, then you're sleepy all day"],
      [0, 'exactly. did you at least have coffee?'],
      [1, 'two cups already hahaha'],
      [0, 'respect. now i kinda want a third one'],
      [1, "don't do it, you'll be vibrating by noon lol"],
      [0, "haha fair. how about you guys, how's your day going?"],
    ],
  },
  {
    lines: [
      [0, "i'm so hungry right now, what should i eat?"],
      [1, 'what do you have at home?'],
      [0, 'uhh eggs, rice, and some leftover chicken'],
      [1, 'fried rice with egg, easy and always good'],
      [0, "omg yes, why didn't i think of that"],
      [1, "add some garlic and it's basically restaurant quality"],
      [0, "okay you've convinced me, cooking now hahaha"],
      [1, 'let me know how it turns out!'],
      [0, "will do. what's everyone else's go-to comfort food?"],
    ],
  },
  {
    lines: [
      [0, 'anyone playing anything good lately? i am so bored'],
      [1, "i've been going back to some old favorites honestly"],
      [0, 'same, nothing new is grabbing me'],
      [1, 'sometimes the old games just hit different'],
      [0, 'true, nostalgia is powerful lol'],
      [1, 'what was your all-time favorite game?'],
      [0, 'hard question... probably something i played as a kid'],
      [1, "that's a solid answer hahaha"],
      [0, 'what about you guys? what are you playing right now?'],
    ],
  },
  {
    lines: [
      [0, 'is there a song you keep replaying lately?'],
      [1, "yes and i'm so embarrassed by how many times i've played it 😭"],
      [0, 'no shame, i did the same thing last week'],
      [1, 'it gets stuck in your head and you just let it happen'],
      [0, 'then suddenly you hate it and never listen again'],
      [1, "that's the cycle hahaha"],
      [0, 'anyone have a new song to recommend? i need a fresh playlist'],
    ],
  },
  {
    lines: [
      [0, "it's so hot today, i'm literally melting"],
      [1, 'right?? and when it rains it pours 😭'],
      [0, 'no in-between with this weather'],
      [1, 'i just want air conditioning in my life'],
      [0, 'we need to move somewhere cold lol'],
      [1, 'then i would complain about being cold hahaha'],
      [0, "you're not wrong. how's the weather where you guys are?"],
    ],
  },
  {
    lines: [
      [0, 'the weekend is almost here, any plans?'],
      [1, 'nothing yet, probably sleeping the whole day hahaha'],
      [0, 'honestly that sounds perfect'],
      [1, "no alarm, no schedule, nothing to think about"],
      [0, 'maybe order food and watch something'],
      [1, 'now that is a plan i can get behind'],
      [0, 'what about you guys, going out or staying in?'],
    ],
  },
  {
    when: [21, 4],
    lines: [
      [0, "why am i still awake right now, it's so late"],
      [1, 'hey {0}, go to sleep hahaha'],
      [2, "i'm the same, scrolling my phone and nothing's even interesting"],
      [0, 'and tomorrow i will be so sleepy again'],
      [1, 'endless cycle, but we survive somehow'],
      [2, "yep. who else is up right now? say something hahaha"],
      [0, 'night owls unite 🦉'],
      [1, 'okay but we really should sleep soon'],
      [2, 'five more minutes... for the next hour lol'],
    ],
  },
  {
    when: [5, 11],
    lines: [
      [0, 'good morning everyone! coffee first ☕'],
      [1, "good morning! i need coffee right now, immediately"],
      [0, "same, i can't function without it"],
      [1, 'weird how i never liked it as a kid'],
      [0, 'adulthood really changes you hahaha'],
      [1, "so true. what's everyone having for breakfast?"],
      [0, 'probably toast and whatever is in the fridge'],
      [1, 'solid choice, simple and good'],
    ],
  },
  {
    when: [11, 14],
    lines: [
      [0, "lunch time! what's everyone eating?"],
      [1, "haven't decided yet, still thinking hahaha"],
      [0, 'i always take longer to decide than to actually eat'],
      [1, 'deciding is more tiring than cooking sometimes'],
      [0, 'facts. maybe i will just get whatever is fastest'],
      [1, 'honestly that is usually the winning move'],
      [0, 'what did you guys have today?'],
    ],
  },
  {
    when: [17, 22],
    lines: [
      [0, 'finally done for the day, i am so tired'],
      [1, 'welcome to the club, that day felt so long'],
      [0, 'what are you doing tonight?'],
      [1, 'probably food and chill, i have zero energy left'],
      [0, 'same. a quiet evening is all i need'],
      [1, 'maybe watch something and fall asleep halfway'],
      [0, 'you know me too well hahaha'],
      [1, 'how was everyone else\'s day? tired too?'],
    ],
  },
  {
    lines: [
      [0, 'seen any good shows or movies lately?'],
      [1, "yes, i couldn't stop watching, finished like five episodes in one sitting"],
      [0, 'oh no, and then you were sleepy the next day'],
      [1, "worth it though, it was that good"],
      [0, "that's the best feeling honestly"],
      [1, 'do you have anything to recommend?'],
      [0, "i'm looking for something too, preferably not boring"],
      [1, 'anyone here have a good recommendation?'],
    ],
  },
  {
    lines: [
      [0, 'random thought: why do we get sleepy exactly when we have things to do?'],
      [1, 'hahaha so true, like a curse'],
      [0, 'and when there is nothing to do, i am wide awake'],
      [1, 'our bodies are so unfair sometimes'],
      [0, 'maybe the brain just likes to troll us'],
      [1, "that's the only explanation lol"],
      [0, 'does this happen to you guys too?'],
    ],
  },
  {
    lines: [
      [0, 'i almost tripped in front of so many people earlier 😭'],
      [1, 'HAHAHA seriously? what did you do?'],
      [0, 'i just acted like nothing happened, like i meant to do it'],
      [1, "classic move, we've all been there"],
      [0, 'my face was so red though'],
      [1, 'nobody remembers these things as much as we do, trust me'],
      [0, "i hope so hahaha. any embarrassing moments from you guys? share!"],
    ],
  },
  {
    lines: [
      [0, 'do any of you have a pet? cat, dog, anything'],
      [1, 'i want a cat but i might neglect it honestly'],
      [2, "i have one, it's chaotic but so cute, wipes away all the stress"],
      [0, "aww that's lucky, what's their name {2}?"],
      [2, 'top secret for now hahaha, you will laugh'],
      [1, "you can't say that and not tell us 😂"],
      [2, 'maybe later, depends on how nice you guys are'],
      [0, 'deal. how about everyone else, any pets?'],
    ],
  },
  {
    lines: [
      [0, "throwback time: what was your favorite game as a kid?"],
      [1, "hide and seek, nothing beats it"],
      [2, "tag! you'd go home sweaty and scraped up but so happy"],
      [0, "i miss that, nobody plays like that anymore"],
      [1, 'the fun was different back then, even if it was so simple'],
      [2, 'true, no phones needed, just friends and the street'],
      [0, 'what were your favorites, guys?'],
    ],
  },
  {
    lines: [
      [0, 'who here likes rainy days more than sunny ones?'],
      [1, 'me! especially when i can stay home with a hot drink'],
      [0, 'sleeping when it rains is the best'],
      [1, "yes, but i hate it when i have to go out hahaha"],
      [0, 'valid, wet shoes are the worst'],
      [1, 'the absolute worst'],
      [0, 'team rain or team sun, everyone? vote!'],
    ],
  },
  {
    lines: [
      [0, 'if you could travel anywhere right now, where would you go?'],
      [1, 'somewhere with a beach and nothing to do'],
      [0, 'ooh, a quiet island, no wifi'],
      [1, 'okay maybe a little wifi, i need my playlists'],
      [0, 'haha fair, strong signal and sunsets only'],
      [1, "that's the dream"],
      [0, 'what about you guys? dream destination?'],
    ],
  },
  {
    lines: [
      [0, "i keep telling myself i'll start my tasks later 😅"],
      [1, 'hahaha the classic "later"'],
      [0, 'later turns into tomorrow and tomorrow into next week'],
      [1, 'then suddenly everything is due at the same time'],
      [0, 'and somehow we always manage to finish it'],
      [1, "panic is a powerful motivator lol"],
      [0, 'does anyone here actually do things early? teach me your ways'],
    ],
  },
  {
    lines: [
      [0, 'what is your favorite snack right now?'],
      [1, "chips, always. it's not even close"],
      [0, 'plain or flavored?'],
      [1, "flavored, i'm not a monster hahaha"],
      [0, 'wow, strong opinions already'],
      [1, 'snacks are serious business'],
      [0, 'agreed. anyone else want to share their favorite snack?'],
    ],
  },
  {
    lines: [
      [0, 'what do you guys do to relax after a long day?'],
      [1, 'music and lying on the bed, nothing else'],
      [2, 'i like a long shower and a snack, resets everything'],
      [0, "oh a long shower is underrated, i do that too"],
      [1, 'there is something about the warm water that fixes your mood'],
      [2, 'and no one can disturb you in there hahaha'],
      [0, 'facts. what about the rest of you? how do you unwind?'],
    ],
  },
];

// ================== REPLIES TO HUMANS (free, keyword-based) ==================
// {name} = the person who chatted
const REPLIES = {
  how_are_you: [
    "hey {name}! i'm doing good, how about you?",
    "pretty good {name}, just a little tired. how are you?",
    "doing alright! glad you stopped by {name}, how's your day?",
    "hi {name}! i'm okay hehe, how's your day going?",
  ],
  greeting: [
    'hey {name}! how are you?',
    "hello {name}! good to see you, how's your day?",
    'hi {name}! have you eaten yet?',
    'hey hey {name}! what are you up to?',
  ],
  goodmorning: [
    'good morning {name}! coffee time ☕',
    'good morning! did you eat breakfast {name}?',
    'morning {name}! hope you have a great day',
  ],
  goodnight: [
    'good night {name}, sleep well 🌙',
    'gn {name}! get some rest, see you tomorrow',
    'sweet dreams {name}!',
  ],
  laugh: [
    'hahaha {name} that got me 😂',
    'HAHAHA i love that',
    'lol {name} i can not 😂',
    'hahaha too real',
  ],
  thanks: [
    "you're welcome {name}!",
    'anytime {name} 😊',
    'no problem at all {name}',
  ],
  down: [
    "aw {name}, are you okay? take a break for a bit",
    "you've got this {name}, we're here if you want to talk",
    'sending good vibes {name}, drink some water and rest a little 🙏',
  ],
  hungry: [
    'oh no {name}, go eat! what are you craving?',
    "same {name}, i'm hungry too hahaha",
    "what sounds good {name}? just order something",
  ],
  question: [
    'good question {name}, what do you think?',
    "hmm not sure {name}, maybe someone else knows",
    'i was wondering the same thing hahaha',
    'depends honestly {name}, what are you leaning towards?',
  ],
  generic: [
    'oh really {name}? tell me more',
    'nice {name}!',
    'haha yeah true',
    'hey {name}, how was your day by the way?',
    "that's fair {name}",
    'wait what happened next?',
    'right? exactly what i was thinking',
    'lol love that for you {name}',
  ],
};

// second bot chiming in (shorter)
const CHIPIN = {
  how_are_you: ['hey {name}, how are you too? 👋', 'hi {name}! i am good too hehe'],
  greeting: ['hey {name}!', 'hi {name}! did you eat yet?'],
  goodmorning: ['good morning to you too {name}!', 'morning! ☕'],
  goodnight: ['good night {name}!', 'i should sleep soon too 😴'],
  laugh: ['hahaha right', 'HAHAHA i knew it', 'i am dying 😂'],
  thanks: ["you're welcome {name}!"],
  down: ['you can do it {name}! 💪', 'sending hugs {name} 🤗'],
  hungry: ["now i'm hungry too hahaha", 'same, everyone go eat'],
  question: ['maybe someone can answer that {name}', "i'm curious about the answer too hahaha"],
  generic: ['yeah hahaha', 'same {name}', 'true', 'nice one', 'haha good one'],
};

function categorize(text) {
  const t = text.toLowerCase();
  if (/good\s?morning|\bgm\b|magandang umaga/.test(t)) return 'goodmorning';
  if (/good\s?night|\bgn\b|goodnight|matulog na|tulog na/.test(t)) return 'goodnight';
  if (/how are you|how r u|\bhru\b|how's it going|what's up|wassup|kamusta|kumusta|musta/.test(t)) return 'how_are_you';
  if (/thanks|thank you|\bty\b|salamat/.test(t)) return 'thanks';
  if (/tired|\bsad\b|stress|bad day|exhausted|crying|puyat|pagod|malungkot|badtrip|antok/.test(t)) return 'down';
  if (/hungry|starving|gutom|nagugutom/.test(t)) return 'hungry';
  if (/haha|hehe|lol|lmao|😂|🤣|😆/.test(t)) return 'laugh';
  if (/^(hi|hello|hey|yo|sup|oi|uy|oy|hoy|hii+|helo)\b/.test(t)) return 'greeting';
  if (t.includes('?')) return 'question';
  return 'generic';
}

// ================== HELPERS ==================
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const rand = (a, b) => Math.floor(a + Math.random() * (b - a + 1));
const pick = (arr) => arr[rand(0, arr.length - 1)];

const recentUsed = new Set();
function pickFresh(arr) {
  const fresh = arr.filter((x) => !recentUsed.has(x));
  const choice = pick(fresh.length ? fresh : arr);
  recentUsed.add(choice);
  if (recentUsed.size > 40) recentUsed.delete(recentUsed.values().next().value);
  return choice;
}

async function wait(ms, run) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    if (run?.cancelled) return false;
    await sleep(Math.min(1000, end - Date.now()));
  }
  return !run?.cancelled;
}

function hourNow() {
  return (
    Number(
      new Intl.DateTimeFormat('en-US', { timeZone: TZ_NAME, hour: 'numeric', hour12: false }).format(new Date())
    ) % 24
  );
}
const inRange = (h, [a, b]) => (a <= b ? h >= a && h < b : h >= a || h < b);

function isQuiet() {
  if (!QUIET_HOURS) return false;
  const range = QUIET_HOURS.split('-').map(Number);
  if (range.length !== 2 || range.some(Number.isNaN)) return false;
  return inRange(hourNow(), range);
}

// ================== BOTS ==================
const bots = []; // { num, client, name, channel }
let listener = null;

async function typeAndSend(bot, text, { replyTo, run } = {}) {
  try {
    await bot.channel.sendTyping();
  } catch {}
  if (!(await wait(Math.min(7000, 1200 + text.length * 45), run))) return false;
  const payload = { content: text, allowedMentions: { parse: [], repliedUser: REPLY_PING } };
  if (replyTo) payload.reply = { messageReference: replyTo, failIfNotExists: false };
  await bot.channel.send(payload);
  return true;
}

// ================== SCRIPTED CONVERSATIONS ==================
let currentRun = null;
let running = false;
let lastHumanAt = 0;
const recentConvos = [];

const needsOf = (c) => Math.max(...c.lines.map((l) => l[0])) + 1;

function buildConversation() {
  const h = hourNow();
  const all = CONVOS.map((c, i) => ({ c, i })).filter(({ c }) => needsOf(c) <= bots.length);
  const usable = all.filter(({ c, i }) => (!c.when || inRange(h, c.when)) && !recentConvos.includes(i));
  const pool = usable.length ? usable : all;
  if (!pool.length) return [];

  const { c, i } = pick(pool);
  recentConvos.push(i);
  if (recentConvos.length > Math.min(8, CONVOS.length - 1)) recentConvos.shift();

  const order = [...bots].sort(() => Math.random() - 0.5);
  const fill = (t) => t.replace(/\{(\d)\}/g, (_, n) => order[Number(n)]?.name ?? '');
  return c.lines.map(([who, text]) => ({ bot: order[who], text: fill(text) }));
}

async function runConversation() {
  if (bots.length < 2) {
    console.warn('⚠️ Less than 2 bots online, skipping scripted chat.');
    return;
  }
  const run = { cancelled: false };
  currentRun = run;
  running = true;
  try {
    const script = buildConversation();
    console.log(`💬 Starting chat (${script.length} messages)`);
    for (let i = 0; i < script.length; i++) {
      if (run.cancelled) break;
      const { bot, text } = script[i];
      if (!(await typeAndSend(bot, text, { run }))) break;
      if (i < script.length - 1 && !(await wait(rand(5000, 25000), run))) break;
    }
  } finally {
    running = false;
    if (currentRun === run) currentRun = null;
  }
}

// ---- Scheduler (may watchdog para hindi tumigil) ----
let schedTimer = null;
let nextAt = 0;

function scheduleIn(mins) {
  clearTimeout(schedTimer);
  nextAt = Date.now() + mins * 60 * 1000;
  console.log(`⏰ Next chat in ~${mins} min`);
  schedTimer = setTimeout(async () => {
    let skipped = false;
    try {
      if (Date.now() - lastHumanAt < 3 * 60 * 1000 || isQuiet()) {
        skipped = true;
      } else {
        await runConversation();
      }
    } catch (e) {
      console.error('Conversation error:', e.message);
    }
    if (skipped) scheduleIn(rand(2, 4));
    else scheduleNext(false);
  }, mins * 60 * 1000);
}

function scheduleNext(initial = false) {
  if (initial) return scheduleIn(rand(1, 2));
  // minsan sunod-sunod para tuloy-tuloy ang ingay
  if (Math.random() < CHAIN_CHANCE) return scheduleIn(rand(2, 5));
  scheduleIn(rand(MIN_MIN, MAX_MIN));
}

// Watchdog: kung lumipas na ang schedule at walang tumatakbo, i-restart ang scheduler
setInterval(() => {
  if (!bots.length || running) return;
  if (Date.now() > nextAt + 5 * 60 * 1000) {
    console.warn('🐶 Watchdog: scheduler stalled, restarting it.');
    scheduleNext(true);
  }
}, 60 * 1000);

// ================== REPLIES TO HUMANS ==================
const pending = { timer: null, firstAt: 0, last: null };
const repliesLog = [];
let lastResponder = null;

const IGNORE_RE = /^(\d{1,2}(join|leave|ping|help)\b|[¥^!\/$;€])/i;

async function pickResponder(msg) {
  for (const b of bots) if (msg.mentions.users.has(b.client.user.id)) return b;
  if (msg.reference?.messageId) {
    try {
      const ref = await msg.channel.messages.fetch(msg.reference.messageId);
      const b = bots.find((x) => x.client.user.id === ref.author.id);
      if (b) return b;
    } catch {}
  }
  const text = msg.content.toLowerCase();
  const named = bots.find((b) => b.name.length >= 3 && text.includes(b.name.toLowerCase()));
  if (named) return named;
  const others = bots.length > 1 ? bots.filter((b) => b !== lastResponder) : bots;
  return pick(others);
}

async function respondToHumans() {
  const msg = pending.last;
  pending.timer = null;
  pending.firstAt = 0;
  if (!msg) return;

  const now = Date.now();
  while (repliesLog.length && now - repliesLog[0] > 10 * 60 * 1000) repliesLog.shift();
  if (repliesLog.length >= MAX_REPLIES_10MIN) return;

  try {
    const bot = await pickResponder(msg);
    lastResponder = bot;
    const name = msg.member?.displayName ?? msg.author.username;
    const cat = categorize(msg.content);
    const fill = (t) => t.replace(/\{name\}/g, name);

    await typeAndSend(bot, fill(pickFresh(REPLIES[cat])), { replyTo: msg.id });
    repliesLog.push(Date.now());

    if (bots.length > 1 && Math.random() < 0.35) {
      await sleep(rand(10000, 25000));
      if (pending.timer) return;
      const second = pick(bots.filter((b) => b !== bot));
      await typeAndSend(second, fill(pickFresh(CHIPIN[cat])));
      repliesLog.push(Date.now());
    }
  } catch (e) {
    console.error('Reply error:', e.message);
  }
}

function onHumanMessage(msg) {
  lastHumanAt = Date.now();
  if (currentRun) currentRun.cancelled = true;

  pending.last = msg;
  if (!pending.firstAt) pending.firstAt = Date.now();
  clearTimeout(pending.timer);
  const delay = Math.min(5000, pending.firstAt + 15000 - Date.now());
  pending.timer = setTimeout(respondToHumans, Math.max(1000, delay));
}

// ================== START ==================
(async () => {
  if (!CHANNEL_ID) {
    console.error('❌ Missing variable: CHAT_CHANNEL_ID');
    process.exit(1);
  }

  const nums = [];
  for (let n = 1; n <= 10; n++) if (process.env[`TOKEN_${n}`]) nums.push(n);
  if (!nums.length) {
    console.error('❌ No TOKEN_1 ... TOKEN_10 found');
    process.exit(1);
  }
  const listenerNum = nums[0];

  for (const n of nums) {
    const intents = [GatewayIntentBits.Guilds];
    if (n === listenerNum) intents.push(GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent);
    const client = new Client({ intents });
    client.on('error', (e) => console.error(`[Bot ${n}] client error:`, e.message));
    client.on('shardError', (e) => console.error(`[Bot ${n}] shard error:`, e.message));

    try {
      await new Promise((resolve, reject) => {
        client.once('clientReady', resolve);
        client.login(process.env[`TOKEN_${n}`]).catch(reject);
      });
      const channel = await client.channels.fetch(CHANNEL_ID);
      if (!channel?.isTextBased()) throw new Error('CHAT_CHANNEL_ID is not a text channel');

      let name = client.user.displayName ?? client.user.username;
      if (bots.some((b) => b.name.toLowerCase() === name.toLowerCase())) name = `${name}${n}`;

      const bot = { num: n, client, name, channel };
      bots.push(bot);
      if (n === listenerNum) listener = bot;
      console.log(`✅ Bot ${n} online: ${name}`);
    } catch (e) {
      console.error(`❌ Bot ${n} failed: ${e.message}`);
      client.destroy();
      if (n === listenerNum) {
        console.error('❌ The first bot (the listener) could not log in. Exiting.');
        process.exit(1);
      }
    }
  }

  listener.client.on('messageCreate', (m) => {
    if (m.author.bot || m.channelId !== CHANNEL_ID) return;
    if (!m.content?.trim() || IGNORE_RE.test(m.content.trim())) return;
    onHumanMessage(m);
  });

  console.log(`🤖 ${bots.length} bot(s) ready.`);
  if (bots.length < 2) console.warn('⚠️ Only one bot online: it will only reply to people (no bot-to-bot chat).');
  scheduleNext(true);
})();

process.on('unhandledRejection', (e) => console.error('unhandledRejection:', e));
process.on('uncaughtException', (e) => console.error('uncaughtException:', e));
