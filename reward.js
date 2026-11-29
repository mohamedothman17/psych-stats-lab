/* ===== Reinforcement layer shared by both labs.
   1) Scientist cards earned by mastery: each card belongs to one lesson and opens when that lesson is mastered
      (the criterion is stated on the card). No chance, no rarity, no duplicates, nothing can be lost.
   2) Spaced repetition: a wrong answer comes back after 1 day, then 3, 7 and 14 days (Leitner-style boxes).
   3) Reinforcement-schedules lab: the learner responds under FR, VR, FI and VI and sees the cumulative record,
      then answers a five-question check; 4 of 5 opens Skinner's card.
   Everything is stored in this browser only (key reward-v1). Saves from the earlier random-draw version keep every
   card they hold (a count becomes one card) and are marked "kept". ===== */
var REWARD = (function () {
  var KEY = 'reward-v1', D = 864e5, BOX = [1, 3, 7, 14], SCHED_NEED = 4;
  /* this lab's lessons: the lesson quiz at 80% or more is mastery (rounded up: 4 of 4, 4 of 5, 5 of 6, 3 of 3) */
  var OPENS = { binet: 'intro', rasch: 'levels', likert: 'data', messick: 'valrel', skinner: 'schedules', clarkwatson: 'shape', galton: 'normal', thurstone: 'median', campbell: 'tind', pearson: 'anova', kane: 'amos3', osgood: 'amos1', spearman: 'amos2', cronbach: 'rel1', guttman: 'rel2', lord: 'rel4' };
  var lessonById = function (id) { return typeof LESSONS !== 'undefined' ? LESSONS.find(function (l) { return l.id === id; }) : null; };
  var needN = function (n) { return Math.ceil(0.8 * n - 1e-9); };
  var LAB = {
    title: function (id) { var l = lessonById(id); return l ? 'درس «' + l.t + '»' : id; },
    mastered: function (id) { var l = lessonById(id), d = typeof S !== 'undefined' && S.done && S.done[id], n = l ? l.quiz.length : 0; return !!(n && d && (d.score | 0) >= needN(n)); },
    need: function (id) { var l = lessonById(id), n = l ? l.quiz.length : 0; return n ? needN(n) + ' من ' + n + ' أو أكتر في اختبار الدرس (80٪)' : '80٪ أو أكتر في اختبار الدرس'; },
    open: function (id) { location.hash = 'lesson/' + id; }
  };
  /* [id, name, year, note, source, lesson that opens it in this lab ('schedules' = the schedules lab check)] */
  var CARDS = [
    ['galton', 'فرانسيس جالتون', 1884, 'أنشأ في لندن معملًا يقيس الزوار (1884)، وصمّم «لوحة جالتون» التي تبيّن كيف تتجمع مصادفات صغيرة كثيرة في منحنى طبيعي، وقدّم فكرة الارتباط بين متغيرين (1888).', 'Galton, F. (1888). Co-relations and their measurement, chiefly from anthropometric data. Proceedings of the Royal Society of London, 45, 135–145. · Galton, F. (1889). Natural inheritance. Macmillan.'],
    ['pearson', 'كارل بيرسون', 1896, 'صاغ معامل الارتباط الذي يحمل اسمه (1896)، وقدّم اختبار كاي تربيع لحسن المطابقة (1900).', 'Pearson, K. (1896). Mathematical contributions to the theory of evolution. III. Regression, heredity, and panmixia. Philosophical Transactions of the Royal Society A, 187, 253–318. · Pearson, K. (1900). Philosophical Magazine, 50(302), 157–175.'],
    ['spearman', 'تشارلز سبيرمان', 1904, 'اقترح عاملًا عامًا للذكاء (g) ومعه بدأ التحليل العاملي (1904)، وتحمل معادلة سبيرمان–براون لتصحيح ثبات التجزئة النصفية اسمه واسم براون (1910).', 'Spearman, C. (1904). "General intelligence," objectively determined and measured. American Journal of Psychology, 15(2), 201–293.'],
    ['binet', 'ألفريد بينيه', 1905, 'أعدّ مع تيودور سيمون أول اختبار عملي للذكاء (1905)، ليعرف أي أطفال مدارس باريس يحتاجون تعليمًا خاصًا.', 'Binet, A., & Simon, T. (1905). Méthodes nouvelles pour le diagnostic du niveau intellectuel des anormaux. L’Année Psychologique, 11, 191–244.'],
    ['thurstone', 'لويس ثرستون', 1928, 'بيّن أن الاتجاهات يمكن قياسها (1928): محكّمون يقدّرون كل عبارة، وقيمة العبارة على المقياس هي وسيط تقديراتهم (طريقة الفترات المتساوية الظاهرية).', 'Thurstone, L. L. (1928). Attitudes can be measured. American Journal of Sociology, 33(4), 529–554. · Thurstone, L. L., & Chave, E. J. (1929). The measurement of attitude. University of Chicago Press.'],
    ['likert', 'رنسيس ليكرت', 1932, 'قدّم مقياس التقديرات المجمّعة (1932): عبارات يجيب عنها المشارك على تدريج من خمس نقاط، وتُجمع إجاباته في درجة واحدة.', 'Likert, R. (1932). A technique for the measurement of attitudes. Archives of Psychology, 22(140), 1–55.'],
    ['guttman', 'لويس جتمان', 1944, 'قدّم التدرّج التراكمي (1944): من يوافق على عبارة صعبة يوافق على كل ما هو أسهل منها، ومعامل إعادة الإنتاج يقيس مدى تحقق ذلك. وله معادلة لثبات التجزئة النصفية (1945).', 'Guttman, L. (1944). A basis for scaling qualitative data. American Sociological Review, 9(2), 139–150. · Guttman, L. (1945). A basis for analyzing test-retest reliability. Psychometrika, 10(4), 255–282.'],
    ['cronbach', 'لي كرونباخ', 1951, 'نشر معامل ألفا للاتساق الداخلي (1951)، وكتب مع بول ميل عن الصدق البنائي (1955).', 'Cronbach, L. J. (1951). Coefficient alpha and the internal structure of tests. Psychometrika, 16(3), 297–334.'],
    ['skinner', 'بي. إف. سكنر', 1957, 'درس مع تشارلز فيرستر جداول التعزيز في تجارب طويلة، وسجّلها بالمسجّل التراكمي الذي يرسم الاستجابات خطًا صاعدًا، مثل الرسم في هذا المعمل (1957).', 'Ferster, C. B., & Skinner, B. F. (1957). Schedules of reinforcement. Appleton-Century-Crofts.'],
    ['osgood', 'تشارلز أوزجود', 1957, 'طوّر مع زملائه التمايز الدلالي (1957): أزواج صفات متقابلة، وأظهر تحليلها العاملي ثلاثة أبعاد: التقييم والقوة والنشاط.', 'Osgood, C. E., Suci, G. J., & Tannenbaum, P. H. (1957). The measurement of meaning. University of Illinois Press.'],
    ['campbell', 'دونالد كامبل', 1959, 'قدّم مع فيسك مصفوفة السمات والطرق المتعددة لفحص الصدق التقاربي والتمييزي (1959)، وصنّف مع ستانلي تصميمات التجارب وشبه التجارب (1963).', 'Campbell, D. T., & Fiske, D. W. (1959). Convergent and discriminant validation by the multitrait-multimethod matrix. Psychological Bulletin, 56(2), 81–105. · Campbell, D. T., & Stanley, J. C. (1963). Experimental and quasi-experimental designs for research. Rand McNally.'],
    ['rasch', 'جورج راش', 1960, 'اقترح نموذجًا احتماليًا (1960) يضع قدرة الشخص وصعوبة البند على مقياس واحد، وهو أساس ما يُسمى «القياس الموضوعي».', 'Rasch, G. (1960). Probabilistic models for some intelligence and attainment tests. Danish Institute for Educational Research.'],
    ['lord', 'فريدريك لورد', 1968, 'صاغ مع ملفن نوفيك الأساس الرياضي لنظرية الاختبار الكلاسيكية: الدرجة الحقيقية والخطأ (1968)، وأسهم في نظرية الاستجابة للمفردة والاختبار التكيفي.', 'Lord, F. M., & Novick, M. R. (1968). Statistical theories of mental test scores. Addison-Wesley.'],
    ['messick', 'صامويل ميسك', 1989, 'رأى أن الصدق مفهوم واحد: حكم على مدى دعم الأدلة والنظرية لتفسير الدرجات واستخدامها، ومعه عواقب هذا الاستخدام (1989).', 'Messick, S. (1989). Validity. In R. L. Linn (Ed.), Educational measurement (3rd ed., pp. 13–103). American Council on Education & Macmillan.'],
    ['kane', 'مايكل كين', 2013, 'اقترح أن نتعامل مع الصدق كحجة: نكتب الادعاءات التي يقوم عليها تفسير الدرجات واستخدامها، ثم نجمع الأدلة على كل ادعاء (2013).', 'Kane, M. T. (2013). Validating the interpretations and uses of test scores. Journal of Educational Measurement, 50(1), 1–73.'],
    ['clarkwatson', 'كلارك وواتسون', 2019, 'كتبت لي آنا كلارك وديفيد واطسون دليلًا عمليًا لبناء المقاييس (1995) وحدّثاه (2019)، ومن نصائحه فحص توزيع كل بند وحذف البنود شديدة الالتواء.', 'Clark, L. A., & Watson, D. (1995). Constructing validity: Basic issues in objective scale development. Psychological Assessment, 7(3), 309–319. · Clark, L. A., & Watson, D. (2019). Psychological Assessment, 31(12), 1412–1427.']];
  CARDS.forEach(function (c) { c[5] = OPENS[c[0]]; });
  var BY = {}; CARDS.forEach(function (c) { BY[c[0]] = c; });
  var E = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var today = function () { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };

  /* ---------- state and the one-time move from the random-draw version ---------- */
  function migrate(o) {
    o = o && typeof o === 'object' ? o : {};
    var cards = {}, old = o.cards && typeof o.cards === 'object' ? o.cards : {};
    Object.keys(old).forEach(function (id) { if (!BY[id]) return; var v = old[id]; if (v && typeof v === 'object') cards[id] = { by: v.by === 'lesson' ? 'lesson' : 'kept', d: typeof v.d === 'string' ? v.d.slice(0, 10) : '' }; else if (v) cards[id] = { by: 'kept', d: '' }; });
    return { v: 2, cards: cards, sr: o.sr && typeof o.sr === 'object' ? o.sr : {}, n: o.n | 0, sched: Math.max(0, Math.min(5, o.sched | 0)) };
  }
  function load() { try { return migrate(JSON.parse(localStorage.getItem(KEY) || 'null')); } catch (e) { return migrate(null); } }
  var st = load();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { } }
  save();

  /* ---------- mastery ---------- */
  function lessonOf(c) { return c[5]; }
  function titleOf(c) { return c[5] === 'schedules' ? 'معمل جداول التعزيز' : LAB.title(c[5]); }
  function needOf(c) { return c[5] === 'schedules' ? SCHED_NEED + ' من 5 أو أكتر في أسئلة المعمل' : LAB.need(c[5]); }
  function isMastered(c) { return c[5] === 'schedules' ? st.sched >= SCHED_NEED : !!(c[5] && LAB.mastered(c[5])); }
  /* award every card whose lesson is mastered; returns the cards that are new */
  function sync(announce) {
    st = load(); var got = [];
    CARDS.forEach(function (c) { if (!st.cards[c[0]] && isMastered(c)) { st.cards[c[0]] = { by: 'lesson', d: today() }; got.push(c); } });
    if (got.length) save();
    if (announce && got.length) setTimeout(function () { showCard(got[0], got.length - 1); }, 300);
    return got;
  }
  function count() { return CARDS.filter(function (c) { return st.cards[c[0]]; }).length; }

  /* ---------- the card that appears when a lesson is mastered ---------- */
  function showCard(c, more) {
    var old = document.querySelector('.rw-card'); if (old) old.remove();
    var n = document.createElement('div'); n.className = 'rw-card'; n.setAttribute('role', 'dialog'); n.setAttribute('aria-modal', 'false'); n.setAttribute('aria-labelledby', 'rwT');
    n.innerHTML = '<small>كارت جديد في مجموعتك · ' + count() + ' من ' + CARDS.length + '</small><b id="rwT">' + E(c[1]) + ' <span class="num">' + c[2] + '</span></b><p>' + E(c[3]) + '</p><p class="src">' + E(c[4]) + '</p><small>اتفتح لأنك أتقنت: ' + E(titleOf(c)) + '</small>' + (more ? '<small>و' + more + ' كارت تاني في مجموعتك.</small>' : '') + '<button type="button">تمام</button>';
    document.body.appendChild(n);
    var close = function () { n.remove(); document.removeEventListener('keydown', key); }, key = function (e) { if (e.key === 'Escape') close(); };
    n.querySelector('button').onclick = close; document.addEventListener('keydown', key); n.querySelector('button').focus();
  }

  /* ---------- spaced repetition (unchanged) ---------- */
  function onAnswer(id, ok) {
    st = load(); st.n++;
    var s = st.sr[id];
    if (!ok) st.sr[id] = { b: 0, due: Date.now() + BOX[0] * D };
    else if (s) { var b = s.b + 1; if (b >= BOX.length) delete st.sr[id]; else st.sr[id] = { b: b, due: Date.now() + BOX[b] * D }; }
    save(); return null;
  }
  function isDue(id) { var s = st.sr[id]; return !!s && s.due <= Date.now(); }
  function dueCount(ids) { st = load(); return ids.filter(isDue).length; }
  function inReview(id) { return !!st.sr[id]; }

  /* ---------- the collection: earned cards, and locked cards with the lesson that opens them ---------- */
  function cellsHTML() { return '<span class="sc-cells" aria-hidden="true">' + CARDS.map(function (c) { return '<i class="' + (st.cards[c[0]] ? 'on' : '') + '"></i>'; }).join('') + '</span>'; }
  function summaryHTML() { return cellsHTML() + ' <span>معاك <b class="num">' + count() + '</b> من ' + CARDS.length + ' كارت</span>'; }
  function collectionHTML() {
    sync(false);
    return '<div class="sc-sum">' + summaryHTML() + '</div><p class="small muted" style="margin:0">كل كارت بيتفتح لما تتقن درس معيّن، والشرط مكتوب عليه. مفيش حظ ولا كروت مكررة، وأي كارت تاخده بيفضل معاك.</p><div class="sc-grid">' + CARDS.map(function (c) {
      var have = st.cards[c[0]];
      if (have) return '<article class="sc"><div class="sc-top"><span class="sc-cell" aria-hidden="true"></span><b>' + E(c[1]) + '</b><span class="yr">' + c[2] + '</span></div><p>' + E(c[3]) + '</p><p class="src">' + E(c[4]) + '</p><p class="via">' + (have.by === 'kept' ? 'من مجموعتك السابقة. درسه: <b>' + E(titleOf(c)) + '</b>' : 'اتفتح لما أتقنت: <b>' + E(titleOf(c)) + '</b>') + '</p></article>';
      return '<article class="sc lock"><div class="sc-top"><span class="sc-cell" aria-hidden="true"></span><b>' + E(c[1]) + '</b><span class="yr">' + c[2] + '</span></div><p class="via">يفتحه: <b>' + E(titleOf(c)) + '</b><br>' + E(needOf(c)) + '</p>' + (c[5] === 'schedules' ? '<button type="button" class="btn sm go" data-jump="rwQ">أسئلة المعمل</button>' : '<button type="button" class="btn sm go" data-open="' + E(c[5]) + '">افتح الدرس</button>') + '</article>';
    }).join('') + '</div>';
  }
  function wire(root) {
    root.querySelectorAll('[data-open]').forEach(function (b) { b.onclick = function () { LAB.open(b.dataset.open); }; });
    root.querySelectorAll('[data-jump]').forEach(function (b) { b.onclick = function () { var t = document.getElementById(b.dataset.jump); if (t) { t.scrollIntoView({ block: 'start' }); t.focus({ preventScroll: true }); } }; });
  }

  /* ---------- schedules lab ---------- */
  var SCH = [['FR', 'نسبة ثابتة FR-5', 'مكافأة بعد كل 5 استجابات بالظبط.'], ['VR', 'نسبة متغيرة VR-5', 'مكافأة بعد 5 استجابات في المتوسط، ومش معروف امتى بالظبط.'], ['FI', 'فترة ثابتة FI-4ث', 'أول استجابة بعد مرور 4 ثواني من آخر مكافأة.'], ['VI', 'فترة متغيرة VI-4ث', 'أول استجابة بعد فترة متوسطها 4 ثواني، ومتغيرة.']];
  /* five checks on what the record shows (Ferster & Skinner, 1957); [question, options, index of the right one] */
  var CHECK = [
    ['أنهي جدول بيدّي أعلى معدل استجابة وأقوى مقاومة للانطفاء؟', ['نسبة ثابتة FR', 'نسبة متغيرة VR', 'فترة ثابتة FI', 'فترة متغيرة VI'], 1],
    ['في الفترة الثابتة FI بيظهر شكل «الصدفة» (scallop). يعني إيه؟', ['معدل ثابت طول الوقت', 'بطء بعد المكافأة وتسارع قبل موعدها', 'وقف تام عن الاستجابة', 'سرعة بعد المكافأة وبطء قبل موعدها'], 1],
    ['في جدول FR-5 المكافأة بتيجي امتى؟', ['بعد كل 5 استجابات بالظبط', 'بعد 5 ثواني', 'بعد 5 استجابات في المتوسط', 'كل ما المتعلم يطلب'], 0],
    ['الوقفة بعد المكافأة (post-reinforcement pause) بتظهر بوضوح في أنهي جدول نسبة؟', ['النسبة الثابتة FR', 'النسبة المتغيرة VR', 'مفيش جدول نسبة بتظهر فيه', 'الاتنين بنفس الدرجة'], 0],
    ['إنك تبص على الرسايل من وقت للتاني لأن الرد ممكن يوصل في أي لحظة: ده أقرب لأنهي جدول؟', ['نسبة ثابتة FR', 'فترة ثابتة FI', 'فترة متغيرة VI', 'نسبة متغيرة VR'], 2]];
  function checkHTML() {
    return '<section class="card stack rw-quiz" id="rwQ" tabindex="-1"><h3 style="margin:0">أسئلة المعمل: إيه اللي بيعمله كل جدول؟</h3><p class="small muted" style="margin:0">' + SCHED_NEED + ' من 5 أو أكتر بتفتح كارت سكنر. ' + (st.sched ? 'أفضل نتيجة ليك: <b class="num">' + st.sched + '/5</b>.' : '') + '</p>' + CHECK.map(function (q, i) {
      return '<fieldset><legend>' + (i + 1) + '. ' + E(q[0]) + '</legend>' + q[1].map(function (o, j) { return '<label><input type="radio" name="rwq' + i + '" value="' + j + '"> <span>' + E(o) + '</span></label>'; }).join('') + '<p class="small" data-fb="' + i + '" hidden></p></fieldset>';
    }).join('') + '<div class="row"><button type="button" class="btn" id="rwQgo">صحّح إجاباتي</button><span id="rwQr" class="small" role="status"></span></div></section>';
  }
  function labMount(el) {
    st = load(); var rec = {};
    el.innerHTML = '<div class="stack"><div class="section-title"><h2>معمل جداول التعزيز</h2><span class="chip">سكنر وفيرستر 1957</span></div><section class="card stack"><p style="margin:0">اختار جدول ودوس «استجب» زي ما إنت عايز لمدة 20 ثانية. البرنامج بيكافئك حسب الجدول، وبيرسم <b>السجل التراكمي</b>: كل ما الخط يطلع بسرعة يبقى معدل استجابتك أعلى، والعلامات الصغيرة هي المكافآت.</p><div class="row" id="rwS">' + SCH.map(function (s) { return '<button class="btn sm ghost" data-s="' + s[0] + '" aria-pressed="false">' + s[1] + '</button>'; }).join('') + '</div><p class="small muted" id="rwD"></p><div class="row"><button class="btn primary" id="rwB" disabled style="min-width:160px;min-height:56px">استجب</button><span id="rwT" class="chip num"></span><span id="rwR" class="chip"></span></div><svg id="rwG" class="rw-sv" viewBox="0 0 600 260" role="img" aria-label="السجل التراكمي: الاستجابات التراكمية مع الزمن"></svg><ul class="rw-leg" id="rwL"></ul><div id="rwX"></div></section>' + checkHTML() + '<section class="card stack" id="rwC"><h3 style="margin:0">مجموعة كروت العلماء</h3>' + collectionHTML() + '</section></div>';
    wire(el);
    var COL = { FR: 'var(--c1)', VR: 'var(--c2)', FI: 'var(--c3)', VI: 'var(--c4)' };
    /* geometry is laid out left to right (time runs left to right on a cumulative record); labels sit outside the SVG */
    function plot() {
      var g = '', W = 600, H = 260, P = 30, maxY = Math.max(20, Math.max.apply(null, Object.keys(rec).map(function (k) { return rec[k].r.length; }).concat([0])));
      g += '<line x1="' + P + '" y1="' + (H - P) + '" x2="' + (W - 10) + '" y2="' + (H - P) + '" stroke="currentColor" stroke-opacity=".3"/><line x1="' + P + '" y1="10" x2="' + P + '" y2="' + (H - P) + '" stroke="currentColor" stroke-opacity=".3"/><text x="' + (W / 2) + '" y="' + (H - 6) + '" font-size="11" text-anchor="middle" fill="currentColor" direction="rtl">الزمن (20 ثانية)</text><text x="12" y="' + (H / 2) + '" font-size="11" fill="currentColor" transform="rotate(-90 12 ' + (H / 2) + ')" text-anchor="middle" direction="rtl">الاستجابات التراكمية</text>';
      Object.keys(rec).forEach(function (k) { var R = rec[k], pts = ['' + P + ',' + (H - P)]; R.r.forEach(function (t, i) { pts.push((P + t / 20000 * (W - P - 10)).toFixed(1) + ',' + (H - P - (i + 1) / maxY * (H - P - 10)).toFixed(1)); }); g += '<polyline fill="none" stroke="' + COL[k] + '" stroke-width="2" points="' + pts.join(' ') + '"/>'; R.w.forEach(function (i) { var t = R.r[i]; var x = P + t / 20000 * (W - P - 10), y = H - P - (i + 1) / maxY * (H - P - 10); g += '<line x1="' + x + '" y1="' + y + '" x2="' + (x + 6) + '" y2="' + (y + 6) + '" stroke="' + COL[k] + '" stroke-width="2"/>'; }); });
      el.querySelector('#rwG').innerHTML = g;
      el.querySelector('#rwL').innerHTML = Object.keys(rec).map(function (k) { return '<li><i style="background:' + COL[k] + '"></i><b dir="ltr">' + k + '</b>: <span class="num">' + rec[k].r.length + '</span> استجابة، <span class="num">' + rec[k].w.length + '</span> مكافأة</li>'; }).join('');
    }
    function start(k) {
      var s = SCH.find(function (x) { return x[0] === k; }); el.querySelector('#rwD').textContent = s[2]; var b = el.querySelector('#rwB'); b.disabled = false; rec[k] = { r: [], w: [] };
      el.querySelectorAll('[data-s]').forEach(function (x) { x.setAttribute('aria-pressed', x.dataset.s === k ? 'true' : 'false'); });
      var t0 = performance.now(), cnt = 0, need = k === 'VR' ? 1 + Math.floor(Math.random() * 9) : 5, last = 0, wait = k === 'VI' ? 1000 + Math.random() * 6000 : 4000;
      b.onclick = function () { var t = performance.now() - t0; if (t > 20000) return; var R = rec[k]; R.r.push(t); cnt++; var win = false;
        if (k === 'FR' || k === 'VR') { if (cnt >= need) { win = true; cnt = 0; need = k === 'VR' ? 1 + Math.floor(Math.random() * 9) : 5; } }
        else if (t - last >= wait) { win = true; last = t; wait = k === 'VI' ? 1000 + Math.random() * 6000 : 4000; }
        if (win) { R.w.push(R.r.length - 1); el.querySelector('#rwR').textContent = 'مكافأة (' + R.w.length + ')'; }
        plot(); };
      var tick = setInterval(function () { var t = performance.now() - t0, tt = el.querySelector('#rwT'); if (!tt) return clearInterval(tick); tt.textContent = Math.max(0, 20 - t / 1000).toFixed(0) + ' ث'; if (t > 20000) { clearInterval(tick); b.disabled = true; done(); } }, 200);
      plot();
    }
    function done() { var n = Object.keys(rec).length; el.querySelector('#rwX').innerHTML = '<div class="notice small"><b>إيه اللي المفروض يظهر؟</b>في تجارب سكنر: <b>VR</b> بيدّي أعلى معدل استجابة وأكثره ثباتًا، وأقوى مقاومة للانطفاء، وده سر ماكينات القمار وإشعارات السوشيال ميديا. <b>FR</b> بيدّي معدل عالي مع وقفة بعد كل مكافأة. <b>FI</b> بيدّي شكل «الصدفة» (scallop): بطء بعد المكافأة وتسارع قبل الموعد، زي المذاكرة قبل الامتحان. <b>VI</b> معدل متوسط ثابت، زي متابعة الرسايل.' + (n < 4 ? ' جرّب الأربع جداول وقارن.' : ' قارن خطوطك: هل ظهر النمط ده عندك؟') + ' وكروت العلماء هنا مش بالحظ: كل كارت بيتفتح لما تتقن درس معيّن، يعني شرط ثابت ومعروف من الأول.</div>'; }
    el.querySelectorAll('[data-s]').forEach(function (b) { b.onclick = function () { start(b.dataset.s); }; });
    el.querySelector('#rwQgo').onclick = function () {
      var right = 0, all = true;
      CHECK.forEach(function (q, i) { var c = el.querySelector('input[name="rwq' + i + '"]:checked'), fb = el.querySelector('[data-fb="' + i + '"]'); if (!c) { all = false; fb.hidden = true; return; } var ok = +c.value === q[2]; if (ok) right++; fb.hidden = false; fb.className = 'small ' + (ok ? 'ok' : 'no'); fb.textContent = ok ? '✓ صح' : '✗ الإجابة: ' + q[1][q[2]]; });
      var r = el.querySelector('#rwQr'); if (!all) { r.textContent = 'جاوب على الأسئلة الخمسة الأول.'; return; }
      st = load(); st.sched = Math.max(st.sched, right); save();
      r.textContent = right + ' من 5' + (right >= SCHED_NEED ? '. أتقنت أسئلة المعمل.' : '. محتاج ' + SCHED_NEED + ' علشان كارت سكنر؛ جرّب تاني وقت ما تحب.');
      var got = sync(true); if (got.length) { var c = el.querySelector('#rwC'); c.innerHTML = '<h3 style="margin:0">مجموعة كروت العلماء</h3>' + collectionHTML(); wire(c); }
    };
    plot();
  }
  if (typeof VIEWS !== 'undefined') VIEWS.schedules = labMount;
  else { var route = function () { if ((location.hash || '').slice(1) !== 'schedules') return; var v = document.getElementById('view'); if (v) labMount(v); }; addEventListener('hashchange', function () { setTimeout(route, 0); }); if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(route, 0); }); else setTimeout(route, 0); }
  return { onAnswer: onAnswer, isDue: isDue, dueCount: dueCount, inReview: inReview, collectionHTML: collectionHTML, summaryHTML: summaryHTML, sync: sync, count: count, cards: function () { return CARDS.map(function (c) { return { id: c[0], name: c[1], year: c[2], lesson: c[5], have: !!st.cards[c[0]], by: st.cards[c[0]] ? st.cards[c[0]].by : null }; }); }, labMount: labMount, _migrate: migrate };
})();
