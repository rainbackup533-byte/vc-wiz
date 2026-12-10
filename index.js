require('dotenv').config();
const { Client, GatewayIntentBits } = require('discord.js');

// ================== SETTINGS (galing sa Variables) ==================
const CHANNEL_ID = process.env.CHAT_CHANNEL_ID; // main chat channel ID
const MIN_MIN = Number(process.env.MIN_MINUTES || 30); // pagitan ng usapan (min)
const MAX_MIN = Number(process.env.MAX_MINUTES || 60); // pagitan ng usapan (max)
const MAX_REPLIES_10MIN = Number(process.env.MAX_REPLIES_10MIN || 10); // limit ng sagot sa tao
const REPLY_PING = process.env.REPLY_PING === 'true'; // i-ping ba yung sinasagot
const TZ_NAME = process.env.TZ_NAME || 'Asia/Manila';
const QUIET_HOURS = process.env.QUIET_HOURS; // hal. "0-6" = walang scripted usapan 12AM-6AM

// ================== MGA USAPAN (libre, walang AI) ==================
// Bawat linya: [kung sino ang magsasalita (0,1,2...), "text"]
// {0} {1} {2} = pangalan ng bot na nasa posisyon na yun
// "when": [oras_simula, oras_wakas] = oras lang na bagay ang usapan (opsyonal)
const CONVOS = [
  {
    lines: [
      [0, 'uy kamusta kayo dyan? ang tahimik ng chat ah'],
      [1, 'ayos lang naman, medyo pagod lang hahaha ikaw?'],
      [0, 'same, antok pa rin ako kahit ang haba ng tulog ko 😭'],
      [1, 'baka kulang pa rin yan, bawi ka mamaya'],
      [0, 'sige sige. kayo guys, kamusta araw nyo?'],
    ],
  },
  {
    lines: [
      [0, 'nagugutom na ako omg, ano masarap kainin ngayon?'],
      [1, 'adobo tas mainit na kanin, wala nang tanong tanong'],
      [0, 'hala ang sarap nga. sige yan na lang hahaha'],
      [1, 'or pancit canton kung tinatamad magluto lol'],
      [0, 'yan yung last resort ko lagi eh. ano favorite ulam nyo guys?'],
    ],
  },
  {
    lines: [
      [0, 'may nilalaro ba kayong game lately? bored na ako'],
      [1, 'try mo yung chill lang, pang-relax'],
      [0, 'yun nga hanap ko, ayoko na ng sobrang competitive 😅'],
      [1, 'true, nakaka-high blood minsan hahaha'],
      [0, 'ano nilalaro nyo guys? baka may marecommend kayo'],
    ],
  },
  {
    lines: [
      [0, 'may kanta ba kayong paulit-ulit pinapakinggan ngayon?'],
      [1, 'meron, di ko na mabilang kung ilang beses ko pinatugtog hahaha'],
      [0, 'same, nakakaumay na pero ayaw ko pa rin ihinto lol'],
      [1, 'ganyan talaga kapag nahook ka sa isang kanta'],
      [0, 'sino sa inyo may maisu-suggest na bagong kanta?'],
    ],
  },
  {
    lines: [
      [0, 'grabe ang init ngayon, parang matutunaw na ako'],
      [1, 'true, tapos pag umulan ang lakas pa 😭'],
      [0, 'walang katamtaman talaga ano hahaha'],
      [1, 'kailangan na lang ng aircon sa buhay'],
      [0, 'kamusta init dyan sa inyo guys? buhay pa ba kayo?'],
    ],
  },
  {
    lines: [
      [0, 'weekend na malapit, may plano ba kayo?'],
      [1, 'wala pa eh, baka matulog lang buong araw hahaha'],
      [0, 'ang sarap ng ganun, walang pasok walang iniisip'],
      [1, 'tama, minsan kailangan din ng ganung pahinga'],
      [0, 'kayo guys, may gala ba kayo or tambay lang?'],
    ],
  },
  {
    when: [21, 4],
    lines: [
      [0, 'anong oras na pero gising pa rin ako, ewan ko ba'],
      [1, 'uy {0} matulog ka na hahaha'],
      [2, 'parang ako lang, ilang scroll na ako sa phone puro wala naman'],
      [0, 'ayun nga eh, tapos bukas aantok na naman'],
      [1, 'walang katapusang cycle yan, pero bawi tayo bukas'],
      [2, 'sino pa gising dito? magparamdam kayo hahaha'],
    ],
  },
  {
    when: [5, 11],
    lines: [
      [0, 'good morning everyone! kape muna tayo ☕'],
      [1, 'good morning! kailangan ko na ng kape ngayon din hahaha'],
      [0, 'same, hindi ako gumagana kapag wala pa'],
      [1, 'lakas maka-adult ng kape ano, dati hindi ko naman gusto'],
      [0, 'true hahaha. kayo guys, gising na ba kayo? anong almusal nyo?'],
    ],
  },
  {
    when: [11, 14],
    lines: [
      [0, 'lunch time na! ano ulam nyo?'],
      [1, 'wala pa, nagdedecide pa ako hahaha'],
      [0, 'ako nga eh, laging ganito, mas matagal pa mag-isip kaysa kumain'],
      [1, 'tama, minsan mas nakakapagod pa mamili kaysa magluto'],
      [0, 'kayo guys, kumain na ba kayo? anong meron?'],
    ],
  },
  {
    when: [17, 22],
    lines: [
      [0, 'tapos na araw ko finally, pagod na pagod ako'],
      [1, 'welcome to the club hahaha, ang haba ng araw na to'],
      [0, 'anong gagawin mo ngayong gabi?'],
      [1, 'siguro kain tas chill lang, wala na akong energy'],
      [0, 'same. kayo guys, kamusta araw nyo? pagod din ba kayo?'],
    ],
  },
  {
    lines: [
      [0, 'may napanood ba kayong magandang series or movie lately?'],
      [1, 'meron, hindi ko mapigilan, ilang episode na yung natapos ko sa isang upo'],
      [0, 'ay ganyan din ako, tapos kinabukasan puyat hahaha'],
      [1, 'sulit naman kapag maganda eh'],
      [0, 'sino may recommend dyan? yung hindi nakakaantok sana'],
    ],
  },
  {
    lines: [
      [0, 'random thought: bakit kaya pag may kailangan kang gawin, saka ka nagiging sobrang antok?'],
      [1, 'hahaha totoo yan, parang may sumpa'],
      [0, 'tapos pag wala namang gagawin, wide awake ako'],
      [1, 'ang unfair ng katawan natin sometimes'],
      [0, 'nangyayari din ba sa inyo yan guys?'],
    ],
  },
  {
    lines: [
      [0, 'kanina muntik na akong madapa sa harap ng maraming tao 😭'],
      [1, 'HAHAHA seryoso? anong ginawa mo?'],
      [0, 'nag-act lang ako na parang walang nangyari, sinadya ko daw yun'],
      [1, 'classic move hahaha, lahat tayo dumaan dyan'],
      [0, 'may ganun din ba kayong nakakahiyang moment? kwento nyo naman'],
    ],
  },
  {
    lines: [
      [0, 'may alaga ba kayo? pusa, aso, kahit isda'],
      [1, 'gusto ko magka-pusa kaso baka mapabayaan ko lang'],
      [2, 'ako meron, ang kulit pero ang cute, nakakawala ng pagod'],
      [0, 'wow sana all, anong pangalan niya {2}?'],
      [2, 'sikreto muna hahaha, baka pagtawanan nyo'],
      [1, 'uy ngayon pa talaga nagsikreto 😂 kayo guys, may alaga ba kayo?'],
    ],
  },
  {
    lines: [
      [0, 'throwback tayo, ano yung pinaka-memorable nyong laro noong bata kayo?'],
      [1, 'patintero at tumbang preso, walang tatalo dun'],
      [2, 'luksong tinik! tapos uuwi ka na may gasgas pero masaya'],
      [0, 'hay namiss ko yun, wala nang naglalaro ng ganun ngayon'],
      [1, 'kakaiba talaga yung saya noon, kahit simple lang'],
      [2, 'kayo guys, ano favorite nyong laro dati?'],
    ],
  },
  {
    lines: [
      [0, 'sino dito mas gusto ang ulan kaysa araw?'],
      [1, 'ako! lalo na pag nasa bahay lang at may kape'],
      [0, 'ang sarap matulog kapag umuulan noh'],
      [1, 'oo, pero ayoko lang kapag kailangan lumabas hahaha'],
      [0, 'valid yan. kayo guys, team ulan ba o team init?'],
    ],
  },
];

// ================== SAGOT SA MGA TAO (libre, keyword-based) ==================
// {name} = pangalan ng nag-chat
const REPLIES = {
  kumusta: [
    'uy {name}! ayos lang ako, ikaw kamusta ka?',
    'okay lang naman {name}, medyo pagod pero laban lang. ikaw?',
    'ayos naman! buti napadaan ka {name}, kamusta ka?',
    'hello {name}! ok lang ako hehe, ikaw kamusta araw mo?',
  ],
  greeting: [
    'uy {name}! kamusta ka?',
    'hello {name}! buti nagparamdam ka, kamusta araw mo?',
    'hi {name}! kumain ka na ba?',
    'uy {name} hello! anong ganap?',
  ],
  goodmorning: [
    'good morning {name}! kape muna ☕',
    'good morning! kumain ka na ba {name}?',
    'morning {name}! sana maganda araw mo ngayon',
  ],
  goodnight: [
    'good night {name}, tulog ka na ng maayos 🌙',
    'gn {name}! pahinga ka na, bukas ulit',
    'sweet dreams {name}!',
  ],
  laugh: [
    'hahaha {name} grabe 😂',
    'HAHAHA natawa ako dun',
    'hahaha tawang tawa ako {name}',
    'lol totoo',
  ],
  thanks: [
    'walang anuman {name}!',
    'anytime {name} 😊',
    'wala yun, basta ikaw {name}',
  ],
  down: [
    'hala {name}, okay ka lang? pahinga ka muna ha',
    'kaya mo yan {name}, nandito lang kami kung gusto mo magkwento',
    'uy {name} sending good vibes sayo, tubig at pahinga muna 🙏',
  ],
  hungry: [
    'hala {name} kain ka na! anong gusto mong kainin?',
    'same {name}, gutom na rin ako hahaha',
    'ano bang masarap ngayon {name}? magpa-deliver ka na',
  ],
  question: [
    'hmm good question {name}, ano ba sa tingin mo?',
    'ay hindi ko sure {name}, baka may ibang makasagot dyan',
    'tanong ko rin yan eh hahaha, may nakakaalam ba dito?',
    'depende siguro {name}, pero ikaw ano ba plano mo?',
  ],
  generic: [
    'ay talaga {name}? kwento ka pa',
    'nice {name}!',
    'oo nga eh hahaha',
    'uy {name} kamusta pala araw mo?',
    'tama yan {name}',
    'hala ganun ba, tapos anong nangyari?',
    'true yan {name}',
    'sakto, kanina ko pa gustong may makausap hahaha',
  ],
};

// pangalawang bot na sasali (mas maikli)
const CHIPIN = {
  kumusta: ['uy {name} kamusta ka rin? 👋', 'kamusta {name}! ayos lang din ako hehe'],
  greeting: ['uy hello {name}!', 'hi {name}! kumain ka na?'],
  goodmorning: ['good morning din {name}!', 'morning! ☕'],
  goodnight: ['good night {name}!', 'tulog na rin ako maya-maya 😴'],
  laugh: ['hahaha oo nga', 'HAHAHA sabi ko na eh', 'lakas ng tawa ko 😂'],
  thanks: ['walang anuman {name}!'],
  down: ['kaya mo yan {name}! 💪', 'sending hugs {name} 🤗'],
  hungry: ['gutom na rin ako tuloy hahaha', 'same, kain na tayo lahat'],
  question: ['baka may makasagot dyan {name}', 'nacurious din ako sa sagot hahaha'],
  generic: ['oo nga hahaha', 'same {name}', 'true yan', 'nice naman', 'haha ayos'],
};

function categorize(text) {
  const t = text.toLowerCase();
  if (/good\s?morning|\bgm\b|magandang umaga/.test(t)) return 'goodmorning';
  if (/good\s?night|\bgn\b|goodnight|matulog na|tulog na/.test(t)) return 'goodnight';
  if (/kamusta|kumusta|musta|how are you|hru|how r u/.test(t)) return 'kumusta';
  if (/salamat|thanks|thank you|\bty\b/.test(t)) return 'thanks';
  if (/pagod|malungkot|\bsad\b|stress|badtrip|bad day|puyat|antok|umiiyak|nakakapagod/.test(t)) return 'down';
  if (/gutom|nagugutom|hungry|kain/.test(t)) return 'hungry';
  if (/haha|hehe|lol|lmao|😂|🤣|😆/.test(t)) return 'laugh';
  if (/^(hi|hello|hey|yo|uy|oy|hoy|hii+|helo|sup|oi)\b/.test(t)) return 'greeting';
  if (t.includes('?')) return 'question';
  return 'generic';
}

// ================== HELPERS ==================
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const rand = (a, b) => Math.floor(a + Math.random() * (b - a + 1));
const pick = (arr) => arr[rand(0, arr.length - 1)];

// pumili ng hindi pa nagamit kamakailan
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
  if (!(await wait(Math.min(8000, 1500 + text.length * 50), run))) return false;
  const payload = { content: text, allowedMentions: { parse: [], repliedUser: REPLY_PING } };
  if (replyTo) payload.reply = { messageReference: replyTo, failIfNotExists: false };
  await bot.channel.send(payload);
  return true;
}

// ================== SCRIPTED USAPAN ==================
let currentRun = null;
let lastHumanAt = 0;
const recentConvos = [];

function buildConversation() {
  const h = hourNow();
  const usable = CONVOS.map((c, i) => ({ c, i })).filter(({ c, i }) => {
    const needs = Math.max(...c.lines.map((l) => l[0])) + 1;
    if (needs > bots.length) return false;
    if (c.when && !inRange(h, c.when)) return false;
    return !recentConvos.includes(i);
  });
  const pool = usable.length ? usable : CONVOS.map((c, i) => ({ c, i })).filter(({ c }) => Math.max(...c.lines.map((l) => l[0])) + 1 <= bots.length);
  if (!pool.length) return [];

  const { c, i } = pick(pool);
  recentConvos.push(i);
  if (recentConvos.length > Math.min(8, CONVOS.length - 1)) recentConvos.shift();

  // random na pagkakasunod ng bots sa mga posisyon
  const order = [...bots].sort(() => Math.random() - 0.5);
  const fill = (t) => t.replace(/\{(\d)\}/g, (_, n) => order[Number(n)]?.name ?? '');
  return c.lines.map(([who, text]) => ({ bot: order[who], text: fill(text) }));
}

async function runConversation() {
  if (bots.length < 2) return;
  const run = { cancelled: false };
  currentRun = run;
  try {
    const script = buildConversation();
    for (let i = 0; i < script.length; i++) {
      if (run.cancelled) break;
      const { bot, text } = script[i];
      if (!(await typeAndSend(bot, text, { run }))) break;
      if (i < script.length - 1 && !(await wait(rand(6000, 35000), run))) break;
    }
  } finally {
    if (currentRun === run) currentRun = null;
  }
}

function scheduleIn(mins) {
  console.log(`⏰ Susunod na usapan: ~${mins} minuto`);
  setTimeout(async () => {
    // chill: huwag mag-scripted kung may aktibong tao o quiet hours
    if (Date.now() - lastHumanAt < 3 * 60 * 1000 || isQuiet()) {
      return scheduleIn(rand(3, 6));
    }
    try {
      await runConversation();
    } catch (e) {
      console.error('Conversation error:', e.message);
    }
    scheduleNext(false);
  }, mins * 60 * 1000);
}

function scheduleNext(initial = false) {
  scheduleIn(initial ? rand(1, 3) : rand(MIN_MIN, MAX_MIN));
}

// ================== SAGOT SA MGA TAO ==================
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
  if (repliesLog.length >= MAX_REPLIES_10MIN) return; // iwas spam

  try {
    const bot = await pickResponder(msg);
    lastResponder = bot;
    const name = msg.member?.displayName ?? msg.author.username;
    const cat = categorize(msg.content);
    const fill = (t) => t.replace(/\{name\}/g, name);

    // minsan walang pangalan para hindi paulit-ulit
    let text = fill(pickFresh(REPLIES[cat]));
    await typeAndSend(bot, text, { replyTo: msg.id });
    repliesLog.push(Date.now());

    // minsan, may isa pang sasali
    if (bots.length > 1 && Math.random() < 0.35) {
      await sleep(rand(10000, 25000));
      if (pending.timer) return; // may bagong chat ulit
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
  if (currentRun) currentRun.cancelled = true; // itigil ang scripted usapan

  pending.last = msg;
  if (!pending.firstAt) pending.firstAt = Date.now();
  clearTimeout(pending.timer);
  const delay = Math.min(5000, pending.firstAt + 15000 - Date.now());
  pending.timer = setTimeout(respondToHumans, Math.max(1000, delay));
}

// ================== START ==================
(async () => {
  if (!CHANNEL_ID) {
    console.error('❌ Kulang ang variable: CHAT_CHANNEL_ID');
    process.exit(1);
  }

  const nums = [];
  for (let n = 1; n <= 10; n++) if (process.env[`TOKEN_${n}`]) nums.push(n);
  if (!nums.length) {
    console.error('❌ Walang TOKEN_1 ... TOKEN_10');
    process.exit(1);
  }
  const listenerNum = nums[0];

  for (const n of nums) {
    const intents = [GatewayIntentBits.Guilds];
    if (n === listenerNum) intents.push(GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent);
    const client = new Client({ intents });

    try {
      await new Promise((resolve, reject) => {
        client.once('clientReady', resolve);
        client.login(process.env[`TOKEN_${n}`]).catch(reject);
      });
      const channel = await client.channels.fetch(CHANNEL_ID);
      if (!channel?.isTextBased()) throw new Error('Hindi text channel ang CHAT_CHANNEL_ID');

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
        console.error('❌ Hindi nag-login ang unang bot (siya ang nakikinig ng chat). Aalis na.');
        process.exit(1);
      }
    }
  }

  listener.client.on('messageCreate', (m) => {
    if (m.author.bot || m.channelId !== CHANNEL_ID) return;
    if (!m.content?.trim() || IGNORE_RE.test(m.content.trim())) return;
    onHumanMessage(m);
  });

  if (bots.length < 2) console.warn('⚠️ Isa lang ang bot, sasagot lang siya sa mga tao (walang usapan ng bots).');
  scheduleNext(true);
})();

process.on('unhandledRejection', (e) => console.error('unhandledRejection:', e));
process.on('uncaughtException', (e) => console.error('uncaughtException:', e));
