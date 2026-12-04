// Lightweight in-repo RAG retriever grounded in rag/knowledge.json + live SQLite shop state.
import fs from 'node:fs';
import path from 'node:path';
import { config } from '../server/config.js';
import { db, getSettings } from '../server/db.js';
import { capabilities } from '../server/printopts.js';
import { MAX_FILE_MB } from '../server/files.js';

const KB_PATH = path.join(config.root, 'rag', 'knowledge.json');
const kb = JSON.parse(fs.readFileSync(KB_PATH, 'utf8'));
const CHUNKS = Array.isArray(kb.chunks) ? kb.chunks : [];

// Common Hinglish / typo / customer synonyms mapped to canonical search tokens
const SYNONYMS = {
  aadhar: 'aadhaar',
  adhar: 'aadhaar',
  adhaar: 'aadhaar',
  kaise: 'how',
  kese: 'how',
  kitna: 'price',
  kitne: 'price',
  paisa: 'price',
  paise: 'price',
  rupaye: 'price',
  rate: 'price',
  fees: 'price',
  printout: 'print',
  nikalna: 'print',
  nikalwana: 'print',
  photo: 'photos',
  pic: 'photos',
  image: 'photos',
  chota: 'compress',
  kam: 'compress',
  size: 'compress',
  jodna: 'merge',
  alag: 'split',
  password: 'password',
  pass: 'password',
  pwd: 'password',
  unlock: 'unlock',
  gpay: 'upi',
  phonepe: 'upi',
  paytm: 'upi',
  bhim: 'upi',
  scanner: 'scan',
  status: 'track',
  check: 'track',
  stuck: 'error',
  problem: 'error',
  issue: 'error',
  nahi: 'not',
  ni: 'not',
};

function tokenize(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 2)
    .map((w) => SYNONYMS[w] || w);
}

// Precompute inverted document frequencies across KB chunks
const df = new Map();
const chunkIndex = CHUNKS.map((chunk) => {
  const hay = [
    chunk.title_en, chunk.title_hi,
    chunk.content_en, chunk.content_hi,
    ...(chunk.keywords || []),
    ...(chunk.errorCodes || []),
  ].join(' ');
  const tokens = tokenize(hay);
  const tf = new Map();
  for (const tok of tokens) tf.set(tok, (tf.get(tok) || 0) + 1);
  for (const tok of tf.keys()) df.set(tok, (df.get(tok) || 0) + 1);
  return {
    chunk,
    tf,
    keywordSet: new Set((chunk.keywords || []).flatMap(tokenize)),
    errorSet: new Set((chunk.errorCodes || []).map((e) => e.toLowerCase())),
    routes: new Set(chunk.routes || []),
  };
});

function formatRupees(paise) {
  const n = (Number(paise) || 0) / 100;
  return '₹' + n.toLocaleString('en-IN', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
}

function liveVars(lang) {
  const s = getSettings();
  const caps = capabilities(s);
  const pkgs = db.prepare('SELECT name_en, name_hi, price FROM packages WHERE active = 1 ORDER BY sort, id').all();
  const banners = db.prepare('SELECT title_en, title_hi, text_en, text_hi FROM banners WHERE active = 1 ORDER BY sort, id LIMIT 3').all();

  const packagesSummary = pkgs.length
    ? pkgs.map((p) => `${lang === 'hi' && p.name_hi ? p.name_hi : p.name_en} (${formatRupees(p.price)})`).join(', ')
    : (lang === 'hi' ? 'बेसिक, स्टैंडर्ड, प्रीमियम' : 'Basic, Standard, Premium');

  const bannersSummary = banners.length
    ? (lang === 'hi' ? '• **वर्तमान ऑफ़र:** ' : '• **Active Offers:** ') +
      banners.map((b) => `${lang === 'hi' && b.title_hi ? b.title_hi : b.title_en} — ${lang === 'hi' && b.text_hi ? b.text_hi : b.text_en}`).join(' | ')
    : '';

  return {
    shopName: s.shop_name || 'e-Mitra Print & Design',
    priceBw: formatRupees(s.price_bw),
    priceColor: formatRupees(s.price_color),
    papers: caps.papers.join(', '),
    maxFileMb: String(MAX_FILE_MB),
    retentionHours: String(config.fileRetentionHours),
    piiRetentionDays: String(config.piiRetentionDays),
    acceptingPrint: s.accepting_print === '1',
    acceptingDesign: s.accepting_design === '1',
    packagesSummary,
    bannersSummary,
  };
}

function interpolate(str, vars) {
  return String(str || '').replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? ''));
}

function suggestionsFor(basePath, hashTool, lang) {
  const hi = lang === 'hi';
  if (basePath === '/print') {
    return hi
      ? ['ई-आधार पासवर्ड क्या है?', 'कौन-सी फ़ाइलें प्रिंट होंगी?', '2-in-1 ID कार्ड कैसे बनाएं?']
      : ['What is the e-Aadhaar password?', 'Which file types work?', 'How does 2-in-1 ID mode work?'];
  }
  if (basePath === '/design') {
    return hi
      ? ['डिज़ाइन पैकेज की कीमत क्या है?', 'डिज़ाइन कब मिलेगा?', 'कौन-सी फ़ाइलें जोड़ सकते हैं?']
      : ['What are design package prices?', 'How long do I get files?', 'What files can I attach?'];
  }
  if (basePath === '/tools') {
    if (hashTool === 'unlock') {
      return hi ? ['ई-आधार पासवर्ड क्या है?', 'प्रोसेस के बाद प्रिंट कैसे करें?'] : ['What is the e-Aadhaar password?', 'How to print after unlocking?'];
    }
    if (hashTool === 'resizer') {
      return hi ? ['पासपोर्ट फ़ोटो व साइन साइज?', 'प्रिंट कैसे करें?'] : ['Passport photo & signature sizes?', 'How to print after resizing?'];
    }
    return hi
      ? ['PDF 100KB से कम कैसे करें?', 'फ़ोटो और साइन कैसे रीसाइज़ करें?', 'प्रोसेस के बाद प्रिंट कैसे करें?']
      : ['How to compress PDF <100KB?', 'Resize passport photo & sign', 'How to print after editing?'];
  }
  if (basePath === '/order') {
    return hi
      ? ['UTR नंबर कहाँ मिलेगा?', 'कैश पेमेंट कैसे करें?', 'ऑर्डर अस्वीकार दिखे तो क्या करें?']
      : ['Where do I find UTR number?', 'How to pay cash at counter?', 'What if payment was not received?'];
  }
  if (basePath === '/account') {
    return hi
      ? ['डिफ़ॉल्ट प्रिंट सेटिंग कैसे बचाएं?', 'पुराने ऑर्डर कहाँ दिखेंगे?']
      : ['How do default print settings work?', 'Where are my past orders?'];
  }
  return hi
    ? ['प्रिंट कैसे करवाएं?', 'आज के प्रिंट रेट क्या हैं?', 'मेरा ऑर्डर ट्रैक करें']
    : ['How do I print documents?', 'What are the print rates?', 'How to track my order?'];
}

function pageGuide(basePath, hashTool, step, lang, vars) {
  const hi = lang === 'hi';

  if (basePath === '/print') {
    if (step === 2) {
      return {
        title: hi ? 'प्रिंट — चरण 2: फ़ाइल अपलोड करें' : 'Print — Step 2: Upload Files',
        reply: hi
          ? `आप **फ़ाइल अपलोड** स्क्रीन पर हैं।\n• PDF, JPG, PNG या iPhone HEIC चुनें (अधिकतम ${vars.maxFileMb} MB)।\n• **आँख (👁️) आइकन** से फ़ाइल देख सकते हैं और **↻** से टेढ़ी फ़ोटो घुमा सकते हैं।\n• आगे और पीछे की **2 ID फ़ोटो** चुनने पर **2-in-1 ID कार्ड मोड** अपने-आप दिखेगा!`
          : `You're on **Upload Files** (Step 2 of Print):\n• Add PDF, JPG, PNG, or HEIC files (up to ${vars.maxFileMb} MB each).\n• Tap the **👁️ Preview** icon to check any file, or **↻** to rotate sideways photos.\n• Attaching 2 ID photos unlocks **2-in-1 ID Card Mode** on one A4 sheet!`,
        actions: [{ label: hi ? 'ई-आधार पासवर्ड मदद' : 'e-Aadhaar Password Help', href: '/tools#unlock' }],
      };
    }
    if (step === 3) {
      return {
        title: hi ? 'प्रिंट — चरण 3: प्रिंट सेटिंग' : 'Print — Step 3: Print Options',
        reply: hi
          ? `आप **प्रिंट सेटिंग** स्क्रीन पर हैं:\n• **B/W (${vars.priceBw})** या **कलर (${vars.priceColor})**, **कॉपी (1–100)** और **पेपर (${vars.papers})** चुनें।\n• कुछ ही पेज प्रिंट करने के लिए **More options → Choose pages** में जैसे \`1-3, 5\` लिखें।\n• लॉक PDF (जैसे ई-आधार) के लिए कार्ड के अंदर पासवर्ड बॉक्स में पासवर्ड डालें, फिर **Continue to pay** दबाएं।`
          : `You're on **Print Options** (Step 3 of Print):\n• Pick **B/W (${vars.priceBw})** or **Colour (${vars.priceColor})**, **Copies**, and **Paper (${vars.papers})**.\n• Tap **More options** to print specific pages (e.g. \`1-3, 5\`), or tap **👁️** to preview your PDF.\n• For locked PDFs (like e-Aadhaar), enter the password in the lock box, then tap **Continue to pay**.`,
        actions: [],
      };
    }
    return {
      title: hi ? 'प्रिंट — चरण 1: आपकी जानकारी' : 'Print — Step 1: Your Details',
      reply: hi
        ? `आप **प्रिंट ऑर्डर** पेज पर हैं (${vars.priceBw} B/W, ${vars.priceColor} कलर प्रति पेज)।\n1. अपना **पूरा नाम** और **10 अंकों का मोबाइल नंबर** भरें।\n2. कोई निर्देश हो (जैसे "पेज स्टेपल कर दें") तो नोट लिखें और **Continue** दबाएं।`
        : `You're on **Print Documents** (Step 1 — ${vars.priceBw} B/W, ${vars.priceColor} Colour per page):\n1. Enter your **Full name** and **10-digit mobile number**.\n2. Optionally add a shop note (e.g. "staple pages"), then tap **Continue** to upload files.`,
      actions: [{ label: hi ? 'PDF छोटा/अनलॉक करें' : 'PDF Tools First', href: '/tools' }],
    };
  }

  if (basePath === '/design') {
    if (step === 2) {
      return {
        title: hi ? 'डिज़ाइन — चरण 2: ज़रूरत बताएं' : 'Design — Step 2: Requirement',
        reply: hi
          ? `आप **डिज़ाइन विवरण** स्क्रीन पर हैं:\n• सेवा चुनें (कार्ड, लोगो, शादी कार्ड, बैनर आदि) और पैकेज चुनें (${vars.packagesSummary})।\n• शीर्षक और साफ विवरण लिखकर **Continue** दबाएं।`
          : `You're on **Design Requirement** (Step 2):\n• Select a service (Logo, Visiting card, Wedding, Banner, etc.) and package (${vars.packagesSummary}).\n• Enter a clear Title and Description, then tap **Continue**.`,
        actions: [],
      };
    }
    if (step === 3) {
      return {
        title: hi ? 'डिज़ाइन — चरण 3: फ़ाइलें और भुगतान' : 'Design — Step 3: Files & Submit',
        reply: hi
          ? `आप **डिज़ाइन सामग्री** स्क्रीन पर हैं:\n• अपने लोगो/फ़ोटो या सैंपल इमेज जोड़ें और **👁️ आइकन** से उन्हें जांचें।\n• नीचे सारांश देखकर **Submit & pay** दबाएं।`
          : `You're on **Design Materials & Summary** (Step 3):\n• Attach any photos/logos or sample references (tap **👁️** to preview them).\n• Check the summary and tap **Submit & pay** to create your order.`,
        actions: [],
      };
    }
    return {
      title: hi ? 'डिज़ाइन — चरण 1: आपकी जानकारी' : 'Design — Step 1: Your Details',
      reply: hi
        ? `आप **कस्टम डिज़ाइन** पेज पर हैं (${vars.packagesSummary})।\n• अपना नाम और 10 अंकों का मोबाइल नंबर भरकर **Continue** दबाएं।`
        : `You're on **Order a Design** (Step 1 — packages: ${vars.packagesSummary}):\n• Fill in your name, 10-digit mobile number, and optional email, then tap **Continue**.`,
      actions: [],
    };
  }

  if (basePath === '/tools') {
    if (hashTool === 'unlock') {
      return {
        title: hi ? 'अनलॉक PDF / ई-आधार मदद' : 'Unlock PDF / e-Aadhaar Help',
        reply: hi
          ? `आप **Unlock PDF** टूल पर हैं।\n• फ़ाइल चुनें और पासवर्ड डालें।\n• **ई-आधार पासवर्ड:** नाम के पहले 4 अक्षर बड़े (CAPITAL) में + जन्म का वर्ष (जैसे \`RAME1992\`)।\n• अनलॉक होने के बाद सीधे **Download** या **Print** कर सकते हैं!`
          : `You're using **Unlock PDF**:\n• Choose your locked PDF and enter its password.\n• **e-Aadhaar formula:** First 4 letters of your name in CAPITAL + 4-digit Birth Year (e.g. \`RAME1992\`).\n• Afterward, click **Download** or **Print this document now**!`,
        actions: [{ label: hi ? 'सभी टूल्स' : 'All PDF Tools', href: '/tools' }],
      };
    }
    if (hashTool === 'compress') {
      return {
        title: hi ? 'PDF कम्प्रेस मदद (<100KB)' : 'Compress PDF Help (<100KB)',
        reply: hi
          ? `आप **Compress PDF** टूल पर हैं।\n• अपनी PDF चुनें और सरकारी पोर्टल के हिसाब से \`< 100 KB (SSO/SSC)\` या \`< 200 KB (UPSC)\` चुनकर **Compress PDF Now** दबाएं।`
          : `You're using **Compress PDF**:\n• Select your PDF, pick a size target (\`< 100 KB\` for SSO/SSC or \`< 200 KB\` for UPSC), and tap **Compress PDF Now**.`,
        actions: [{ label: hi ? 'प्रिंट पर जाएं' : 'Print Documents', href: '/print' }],
      };
    }
    if (hashTool === 'resizer') {
      return {
        title: hi ? 'सरकारी फ़ोटो रीसाइज़र मदद' : 'Govt Photo Resizer Help',
        reply: hi
          ? `आप **Govt Photo Resizer** पर हैं।\n• अपनी फ़ोटो या हस्ताक्षर चुनें, **Passport Photo (<50 KB)** या **Signature (<20 KB)** चुनकर **Resize** दबाएं।`
          : `You're using **Govt Photo Resizer**:\n• Upload your photo or signature, choose **Passport Photo (<50 KB)** or **Signature (<20 KB)**, and tap **Resize**.`,
        actions: [{ label: hi ? 'प्रिंट पर जाएं' : 'Print Documents', href: '/print' }],
      };
    }
    if (hashTool) {
      return {
        title: hi ? `टूल मदद: ${hashTool}` : `Tool Help: ${hashTool}`,
        reply: hi
          ? `आप **${hashTool}** टूल का उपयोग कर रहे हैं (आपके ब्राउज़र में 100% सुरक्षित)।\n1. ऊपर फ़ाइल चुनें (👁️ आइकन से प्रीव्यू देखें)।\n2. विकल्प चुनें और प्रोसेस बटन दबाएं।\n3. तैयार फ़ाइल डाउनलोड करें या सीधे **Print** पर भेजें!`
          : `You're using the **${hashTool}** tool (100% private in your browser):\n1. Select your file above (use the **👁️** icon to preview it).\n2. Pick any options and click the action button.\n3. Download your result or send it straight to **Print**!`,
        actions: [{ label: hi ? 'सभी टूल्स देखें' : 'All PDF Tools', href: '/tools' }],
      };
    }
    return {
      title: hi ? 'PDF व डॉक्यूमेंट स्टूडियो मदद' : 'PDF & Document Studio Help',
      reply: hi
        ? `आप **PDF व डॉक्यूमेंट स्टूडियो** में हैं (पहला उपयोग मुफ़्त!):\n• सर्च बार में कोई भी टूल खोजें (जैसे \`compress\`, \`merge\`, \`photo\`, \`aadhaar\`, \`sign\`) या ऊपर कैटेगरी चुनें।\n• प्रोसेस के बाद आप फ़ाइल को सीधे दुकान पर **Print** के लिए भी भेज सकते हैं।`
        : `You're in the **PDF & Document Studio** (1st use is Free!):\n• Search or tap any tool card (e.g. **Compress PDF**, **Merge**, **Govt Photo Resizer**, **Unlock Aadhaar**, **Sign PDF**).\n• After processing, you can download or send it directly to **Print**!`,
      actions: [
        { label: hi ? 'PDF <100KB कम करें' : 'Compress PDF', href: '/tools#compress' },
        { label: hi ? 'पासपोर्ट फ़ोटो रीसाइज़' : 'Photo Resizer', href: '/tools#resizer' },
        { label: hi ? 'आधार अनलॉक' : 'Unlock Aadhaar', href: '/tools#unlock' },
      ],
    };
  }

  if (basePath === '/order') {
    return {
      title: hi ? 'ऑर्डर व भुगतान मदद' : 'Order & Payment Help',
      reply: hi
        ? `आप अपने **ऑर्डर पेज** पर हैं:\n• **भुगतान के लिए:** QR स्कैन करें या PhonePe/GPay/Paytm बटन दबाएं, फिर **12 अंकों का UTR नंबर** डालकर **मैंने भुगतान कर दिया** दबाएं — या **काउंटर पर नकद दें** चुनें।\n• **लाइव स्टेटस:** पेज अपने-आप अपडेट होता है। फ़ाइल देखने के लिए नीचे **👁️** आइकन दबाएं।`
        : `You're on your **Order & Payment** page:\n• **To pay:** Scan the QR or tap PhonePe/GPay/Paytm, then enter the **12-digit UTR / Transaction ID** and tap **I have paid** — or tap **Pay Cash at Counter**.\n• **Live updates:** This page updates automatically! You can also preview uploaded files using the **👁️** icon below.`,
      actions: [],
    };
  }

  if (basePath === '/account') {
    return {
      title: hi ? 'मेरा खाता मदद' : 'My Account Help',
      reply: hi
        ? `आप **मेरा खाता** पेज पर हैं:\n• यहाँ अपना नाम/नंबर और **डिफ़ॉल्ट प्रिंट सेटिंग** (B/W/कलर, पेपर साइज़) सेव करें ताकि हर बार भरना न पड़े।\n• नीचे आपके पुराने सभी ऑर्डर दिखते हैं।`
        : `You're on **My Account**:\n• Save your contact details and **default print preferences** (B/W or Colour, paper size, sides) so future orders auto-fill.\n• Scroll down to view and open all your past orders.`,
      actions: [{ label: hi ? 'प्रिंट ऑर्डर करें' : 'New Print Order', href: '/print' }],
    };
  }

  const homeChunk = CHUNKS[0];
  return {
    title: hi ? homeChunk.title_hi : homeChunk.title_en,
    reply: interpolate(hi ? homeChunk.content_hi : homeChunk.content_en, vars),
    actions: mapActions(homeChunk, lang),
  };
}

function mapActions(chunk, lang) {
  const hi = lang === 'hi';
  return (chunk.actions || []).map((a) => ({
    label: hi && a.label_hi ? a.label_hi : a.label_en,
    href: a.href,
  }));
}

/**
 * Retrieves the most relevant RAG answer for a customer query, movement confusion signal, or error.
 */
export function assistCustomer({ query = '', lang = 'en', page = '/', step = 0, history = [], errorCode = '', errorText = '', signal = '' } = {}) {
  const l = lang === 'hi' ? 'hi' : 'en';
  const vars = liveVars(l);
  const rawPage = String(page || '/');
  const basePath = rawPage.split('?')[0].split('#')[0] || '/';
  const hashTool = (rawPage.split('#')[1] || '').trim();
  const cleanStep = Number(step) || 0;

  // 1. Page-first welcome / idle help on current page & step
  if (signal === 'init' || signal === 'idle' || (!query && !errorCode && !errorText && !signal)) {
    const guide = pageGuide(basePath, hashTool, cleanStep, l, vars);
    return {
      reply: guide.reply,
      title: guide.title,
      actions: guide.actions,
      sources: [`page:${basePath}`],
      suggestions: suggestionsFor(basePath, hashTool, l),
    };
  }

  // 2. Proactive Movement / Confusion Assistance (prioritize current page first!)
  if (signal === 'bounce' && !query && !errorCode && !errorText) {
    const visitedPaths = [...new Set((Array.isArray(history) ? history : []).map((h) => String(h.path || '/').split('#')[0]))];
    const guide = pageGuide(basePath, hashTool, cleanStep, l, vars);

    if (visitedPaths.length <= 1) {
      // Bouncing between steps on the SAME page: focus directly on current page guidance
      return {
        reply: guide.reply,
        title: guide.title,
        actions: guide.actions,
        sources: [`page:${basePath}`],
        suggestions: suggestionsFor(basePath, hashTool, l),
      };
    }

    const intro = l === 'hi'
      ? `लगता है आप अलग-अलग पेज देख रहे हैं (${visitedPaths.join(' → ')})।\n\n**अभी आप यहाँ हैं:**\n`
      : `Looks like you're switching between screens (${visitedPaths.join(' → ')}).\n\n**On this screen right now:**\n`;

    const crossActions = [
      ...guide.actions,
      { label: l === 'hi' ? '🖨️ प्रिंट करवाएं' : '🖨️ Print Documents', href: '/print' },
      { label: l === 'hi' ? '🗜️ PDF / फ़ोटो टूल्स' : '🗜️ PDF & Photo Tools', href: '/tools' },
      { label: l === 'hi' ? '🎨 डिज़ाइन बनवाएं' : '🎨 Order a Design', href: '/design' },
      { label: l === 'hi' ? '🔍 ऑर्डर ट्रैक करें' : '🔍 Track My Order', href: '/#trackSection' },
    ].filter((a, idx, arr) => arr.findIndex((x) => x.href === a.href) === idx).slice(0, 4);

    return {
      reply: intro + guide.reply,
      title: l === 'hi' ? 'सही पेज ढूँढने में मदद चाहिए?' : 'Need help finding the right screen?',
      actions: crossActions,
      sources: [`page:${basePath}`, 'overview'],
      suggestions: suggestionsFor(basePath, hashTool, l),
    };
  }

  // 3. Score all KB chunks using BM25-weighted token overlap + errorCode + strong current-page affinity
  const queryText = [query, errorText, hashTool].filter(Boolean).join(' ');
  const qTokens = tokenize(queryText);
  const errKey = String(errorCode || '').toLowerCase().trim();
  const N = CHUNKS.length || 1;

  const scored = chunkIndex.map((entry) => {
    let score = 0;

    if (errKey && entry.errorSet.has(errKey)) {
      score += 25;
    }
    if (entry.routes.has(basePath)) {
      score += 4.0;
    }

    for (const qt of qTokens) {
      const freq = entry.tf.get(qt) || 0;
      if (freq > 0) {
        const idf = Math.log(1 + (N - (df.get(qt) || 0) + 0.5) / ((df.get(qt) || 0) + 0.5));
        score += (1 + Math.log(freq)) * idf;
      }
      if (entry.keywordSet.has(qt)) {
        score += 3.0;
      }
      if (qt.length >= 4) {
        for (const kw of entry.keywordSet) {
          if (kw.length >= 4 && (kw.includes(qt) || qt.includes(kw))) {
            score += 1.4;
            break;
          }
        }
      }
    }

    return { entry, score };
  }).sort((a, b) => b.score - a.score);

  const top = scored[0];
  const second = scored[1];

  // Fallback when query has no strong match -> use current page guide first!
  if (!top || top.score < 4.5) {
    const guide = pageGuide(basePath, hashTool, cleanStep, l, vars);
    const intro = (errorText || query)
      ? (l === 'hi'
        ? `आपके सवाल "${query || errorText}" के लिए इस पेज से जुड़ी जानकारी:\n\n`
        : `For "${query || errorText}", here is how this page works:\n\n`)
      : '';
    return {
      reply: intro + guide.reply,
      title: guide.title,
      actions: guide.actions,
      sources: [`page:${basePath}`],
      suggestions: suggestionsFor(basePath, hashTool, l),
    };
  }

  const primary = top.entry.chunk;
  let reply = interpolate(l === 'hi' ? primary.content_hi : primary.content_en, vars);
  const sources = [primary.id];
  const actions = mapActions(primary, l);

  if (second && second.score >= 6.0 && second.score >= top.score * 0.65 && second.entry.chunk.id !== primary.id) {
    const secChunk = second.entry.chunk;
    const secTitle = l === 'hi' ? secChunk.title_hi : secChunk.title_en;
    const secBody = interpolate(l === 'hi' ? secChunk.content_hi : secChunk.content_en, vars);
    reply += `\n\n**${secTitle}**\n${secBody}`;
    sources.push(secChunk.id);
    for (const act of mapActions(secChunk, l)) {
      if (!actions.some((x) => x.href === act.href)) actions.push(act);
    }
  }

  if (basePath === '/print' && !vars.acceptingPrint) {
    reply += l === 'hi'
      ? '\n\n⚠️ **ध्यान दें:** प्रिंट ऑर्डर अभी दुकान से अस्थायी रूप से रोके गए हैं।'
      : '\n\n⚠️ **Note:** Print orders are currently paused by the shop owner.';
  }
  if (basePath === '/design' && !vars.acceptingDesign) {
    reply += l === 'hi'
      ? '\n\n⚠️ **ध्यान दें:** डिज़ाइन ऑर्डर अभी दुकान से अस्थायी रूप से रोके गए हैं।'
      : '\n\n⚠️ **Note:** Design orders are currently paused by the shop owner.';
  }

  return {
    reply,
    title: l === 'hi' ? primary.title_hi : primary.title_en,
    actions: actions.slice(0, 4),
    sources,
    suggestions: suggestionsFor(basePath, hashTool, l),
  };
}
