// Claude Wrapped: helpers shared by the Claude Code scanner and the claude.ai chat export reader.

export const GAP_CAP_MS = 10 * 60 * 1000; // idle gaps longer than this do not count as active time
export const LONG_CONTEXT = 100000; // prompt tokens above which long-context pricing applies (Haiku 5.5)

// Token totals for one model. The L fields hold long-context requests (prompt over LONG_CONTEXT tokens).
export const newModelRow = () => ({
  msgs: 0, input: 0, output: 0, cacheRead: 0, cacheWrite: 0, cacheWrite1h: 0,
  inputL: 0, outputL: 0, cacheReadL: 0, cacheWriteL: 0, cacheWrite1hL: 0,
});

// Use-case "genres", scored from the first prompts of each session or chat.
export const CATEGORIES = [
  ['Building apps & sites', /\b(build|app|website|site|landing page|component|frontend|front-end|react|next\.?js|ui|page|feature|implement|dashboard|game|prototype|mvp|extension)\b/g],
  ['Fixing bugs', /\b(bug|bugs|error|errors|fix|fixing|broken|crash|crashing|failing|fails|doesn'?t work|not working|issue|traceback|exception|stack trace|debug)\b/g],
  ['Automation & agents', /\b(automate|automation|workflow|n8n|zapier|make\.com|agent|agents|cron|schedule|scheduled|webhook|integration|mcp|pipeline|bot|scrape|scraper)\b/g],
  ['Writing & content', /\b(write|writing|rewrite|script|post|linkedin|email|copy|blog|article|caption|newsletter|youtube|outline|tweet|thread|hook|title|description|proposal)\b/g],
  ['Data & analysis', /\b(data|analy[sz]e|analysis|csv|spreadsheet|sheet|excel|chart|report|metrics|sql|database|numbers|stats|dashboard|forecast)\b/g],
  ['Research & learning', /\b(research|explain|what is|how does|how do|learn|compare|summari[sz]e|understand|teach|why does|find out)\b/g],
  ['Design & media', /\b(design|logo|thumbnail|image|images|video|animation|animate|color|font|style|brand|branding|figma|render|edit|photo|music)\b/g],
  ['DevOps & setup', /\b(deploy|deployment|install|setup|set up|config|configure|server|docker|git|github|vercel|netlify|env|ssh|vps|aws|domain|dns|ci)\b/g],
  ['Refactoring & cleanup', /\b(refactor|clean ?up|organi[sz]e|rename|simplify|restructure|reorgani[sz]e|migrate|migration|tidy)\b/g],
  ['Testing & review', /\b(test|tests|testing|review|audit|verify|check|qa|lint|coverage)\b/g],
];

// Arabic keywords (Egyptian and standard) for the same genres. Arabic has no  word boundary in JS regex,
// so these match as plain substrings. Keys must match the English names above.
const AR = (...w) => new RegExp('(' + w.join('|') + ')', 'g');
export const CATEGORIES_AR = {
  'Building apps & sites': AR('ابني', 'اعمل(لي)? (موقع|تطبيق|ابلكيشن|صفحة|لعبة)', 'موقع', 'تطبيق', 'ابلكيشن', 'أبلكيشن', 'صفحة هبوط', 'لاندينج', 'داشبورد', 'لوحة تحكم', 'فيتشر', 'خاصية'),
  'Fixing bugs': AR('مشكلة', 'مشكله', 'ايرور', 'إيرور', 'خطأ', 'مش شغال', 'مش بيشتغل', 'بايظ', 'باظ', 'اصلح', 'صلحلي', 'صلّح', 'عطل', 'بيكراش', 'ديباج'),
  'Automation & agents': AR('أتمتة', 'اتمتة', 'اوتوميشن', 'أوتوميشن', 'ورك ?فلو', 'سير عمل', 'ايجنت', 'إيجنت', 'وكيل', 'بوت', 'ويب ?هوك', 'سكرابر', 'اسحب بيانات'),
  'Writing & content': AR('اكتب', 'اكتبلي', 'بوست', 'منشور', 'مقال', 'ايميل', 'إيميل', 'كابشن', 'سكريبت', 'سكربت', 'ترجم', 'صيغ', 'محتوى', 'عنوان', 'نيوزليتر'),
  'Data & analysis': AR('بيانات', 'داتا', 'تحليل', 'حلل', 'اكسل', 'إكسل', 'شيت', 'تقرير', 'ارقام', 'أرقام', 'احصائيات', 'إحصائيات', 'باور ?بي ?اي', 'توقعات'),
  'Research & learning': AR('اشرح', 'اشرحلي', 'يعني ايه', 'يعني إيه', 'ازاي', 'إزاي', 'قارن', 'لخص', 'لخصلي', 'ابحث', 'اتعلم', 'فهمني', 'ما هو', 'ما هي'),
  'Design & media': AR('تصميم', 'صمم', 'صورة', 'صور', 'فيديو', 'لوجو', 'شعار', 'ألوان', 'الوان', 'فونت', 'ثامبنيل', 'انيميشن', 'أنيميشن', 'مونتاج'),
  'DevOps & setup': AR('سيرفر', 'ديبلوي', 'انشر', 'نشر', 'ثبت', 'تثبيت', 'سطب', 'اعداد', 'إعداد', 'دومين', 'استضافة', 'جيت ?هب'),
  'Refactoring & cleanup': AR('نظملي', 'رتب', 'نضف', 'نظف', 'بسط', 'ريفاكتور', 'اعادة هيكلة', 'إعادة هيكلة', 'انقل'),
  'Testing & review': AR('اختبر', 'اختبار', 'تست', 'راجع', 'مراجعة', 'اتأكد', 'تأكد', 'فحص'),
};

export function categorize(text) {
  if (!text) return 'Everything else';
  const t = text.toLowerCase();
  let cat = null, best = 0;
  for (const [name, re] of CATEGORIES) {
    const n = (t.match(re) || []).length + (t.match(CATEGORIES_AR[name]) || []).length;
    if (n > best) { best = n; cat = name; }
  }
  return cat || 'Everything else';
}

export const pad = n => (n < 10 ? '0' + n : '' + n);
export const dayKey = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const inc = (o, k, n = 1) => { o[k] = (o[k] || 0) + n; };

export function wordCount(s) {
  let n = 0, inWord = false;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    const ws = c === 32 || c === 10 || c === 9 || c === 13;
    if (!ws && !inWord) { n++; inWord = true; } else if (ws) inWord = false;
  }
  return n;
}

export function newAgg() {
  return {
    files: 0, bytes: 0, subagentFiles: 0,
    models: {},               // model -> { msgs, input, output, cacheRead, cacheWrite }
    tools: {}, skills: {}, slash: {}, mcp: {}, agentTypes: {}, langs: {},
    hours: new Array(24).fill(0), weekdays: new Array(7).fill(0),
    days: {},                 // YYYY-MM-DD -> { prompts, msgs, minutes, tokens, sessions }
    sessions: [],
    prompts: 0, promptWords: 0, slashPrompts: 0,
    please: 0, thanks: 0, sorry: 0, swears: 0, pushback: 0, allCaps: 0, questions: 0, wow: 0,
    interrupts: 0, absolutelyRight: 0, greatQuestion: 0, claudeWords: 0, assistantTurns: 0,
    gitCommits: 0, gitPushes: 0, webSearches: 0, webFetches: 0, subagentsSpawned: 0, todoUpdates: 0,
    linesWritten: 0, filesTouched: 0,
    entrypoints: {}, versions: {},
    firstPrompt: null, longestPrompt: null,
  };
}

// Counts one human prompt into the aggregate: words, the receipts, questions, and ALL CAPS.
// Returns the prompt's word count.
export function scorePrompt(A, prompt) {
  const words = wordCount(prompt);
  A.promptWords += words;
  const low = prompt.toLowerCase();
  // English first, then the Egyptian and standard Arabic versions. Arabic has no \b in JS regex,
  // so it matches as substrings. One prompt counts once per receipt.
  if (/\b(please|pls|plz)\b/.test(low) || /(من فضلك|لو سمحت|بليز)/.test(prompt)) A.please++;
  if (/\b(thank you|thanks|thx|ty|appreciate it)\b/.test(low) || /(شكرا|شكراً|متشكر|ميرسي|تسلم|ألف شكر|الف شكر|جزاك الله)/.test(prompt)) A.thanks++;
  if (/\b(sorry|my bad|apologies)\b/.test(low) || /(آسف|معلش|سوري|عذرا|عذراً)/.test(prompt)) A.sorry++;
  if (/\b(wtf|wth|ffs|fuck\w*|shit\w*|damn\w*|goddamn|ugh+|bruh)\b/.test(low) || /(يخرب بيت|اوووف|أوووف|يا نهار)/.test(prompt)) A.swears++;
  if (/\b(that'?s wrong|still (not|broken|doesn'?t|isn'?t)|not what i (asked|wanted)|doesn'?t work|try again|you broke|nope)\b/.test(low) || /(غلط|مش ده اللي|مش كده|لسه مش|لسه بايظ|مش شغال|جرب تاني|حاول تاني|بوظت)/.test(prompt)) A.pushback++;
  if (/\b(wow|amazing|incredible|perfect|beautiful|love it|nailed it|awesome|insane)\b/.test(low) || /(تحفة|جامد|عظمة|روعة|رائع|ممتاز|برافو|حلو اوي|حلو أوي|فظيع)/.test(prompt)) A.wow++;
  if (prompt.includes('?') || prompt.includes('؟')) A.questions++;
  const letters = prompt.replace(/[^A-Za-z]/g, '');
  if (letters.length >= 12 && letters.replace(/[^A-Z]/g, '').length / letters.length > 0.75) A.allCaps++;
  return words;
}

// Counts one Claude reply's text: words and the catchphrases.
export function scoreReply(A, text) {
  A.claudeWords += wordCount(text);
  if (/absolutely right/i.test(text) || /(عندك حق تمام|معاك حق تمام|معك حق تمام|أنت محق تمام|انت محق تمام)/.test(text)) A.absolutelyRight++;
  if (/great question/i.test(text) || /(سؤال ممتاز|سؤال رائع|سؤال حلو|سؤال جميل)/.test(text)) A.greatQuestion++;
}
