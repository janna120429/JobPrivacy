/* JobPrivacy – interactive activities: quiz, checklist, simulator, scanner.
   All dynamic content is rendered with textContent (via JP.el) so user input
   and data are never interpreted as HTML. */
(function () {
  'use strict';

  var JP = window.JP;
  var el = JP.el;
  var clear = JP.clear;

  function setProgress(barId, wrapId, pct) {
    var bar = document.getElementById(barId);
    var wrap = document.getElementById(wrapId);
    if (bar) bar.style.width = pct + '%';
    if (wrap) wrap.setAttribute('aria-valuenow', String(Math.round(pct)));
  }

  /* =====================================================
     1. QUIZ
  ===================================================== */
  var QUIZ = [
    {
      text: 'HIRING NOW! Online data encoder, P2,500 per day, no experience needed.\nTo reserve your slot, message us your full name, home address, and a selfie holding your UMID. Limited slots, today only!',
      scam: true,
      why: 'Asking for a selfie with an ID and your address just to "reserve a slot" is far more than needed to evaluate an application. The pay is unrealistic for the work, and the "today only" pressure is a manipulation tactic.'
    },
    {
      text: 'You applied through a company\'s own careers page. Two days later you get an email from the HR address shown on the company\'s official website: "We would like to invite you to an interview on Friday at 2 PM. Please bring a valid ID for the in-person visit."',
      scam: false,
      why: 'This looks reasonable: you started the contact, the sender matches the official site, no fees are requested, and showing an ID in person is different from sending copies in advance. It is still wise to confirm the address independently.'
    },
    {
      text: 'GlobalWork Abroad offers a hotel staff job in Dubai. The interview is through Messenger only. You will fly on a tourist visa and the work visa "will be processed after arrival". A slot fee of P35,000 must be sent to a GCash number.',
      scam: true,
      why: 'This combines several illegal recruitment red flags: upfront fees, a tourist visa for work, and no verifiable job order. Check with the DMW before sharing anything or paying.'
    },
    {
      text: '"Congratulations, you are hired! Before we send the contract, click this link and log in with your Facebook account to verify your identity."',
      scam: true,
      why: 'A link that asks you to log in to a social media account is a phishing attempt. A real employer never needs your account password.'
    },
    {
      text: 'After you sign a job offer from a company you verified, HR sends an onboarding checklist asking for SSS, PhilHealth, Pag-IBIG, and TIN numbers. It is submitted through the company HR portal and links to a privacy notice explaining why the data is needed.',
      scam: false,
      why: 'After hiring, employers legitimately need these details for government contributions and taxes. Good signs: the stage is post-offer, the purpose is explained, and a privacy notice is provided.'
    },
    {
      text: 'Text message: "Hi! We saw your resume on a job site. Earn P500 by liking videos. Join our Telegram group. Deposit P1,000 first to unlock tasks and withdraw your earnings."',
      scam: true,
      why: 'This is a common task scam: you are asked to deposit money to "unlock" earnings. Real jobs do not require you to pay in order to work.'
    },
    {
      text: 'A recruiter on LinkedIn shares the agency\'s website, asks for your updated resume, and proposes a call next week. No fees or IDs are mentioned.',
      scam: false,
      why: 'This looks normal so far. The recruiter provides verifiable details and asks only for a resume. You should still look up the agency independently before sharing more.'
    },
    {
      text: 'A job board tells you: "Upload your complete resume to the public directory, including your full address and birthdate, so more employers can contact you!"',
      scam: true,
      why: 'Publicly posting a resume with your full address and birthdate exposes you to identity theft and unwanted contact. Share the minimum publicly and the details later, privately, with verified employers.'
    }
  ];

  var quizState = { index: 0, score: 0, answered: false };

  function renderQuiz() {
    var area = document.getElementById('quiz-area');
    var count = document.getElementById('quiz-count');
    if (!area) return;
    clear(area);

    if (quizState.index >= QUIZ.length) {
      setProgress('quiz-bar', 'quiz-progress', 100);
      count.textContent = 'Quiz complete';
      var pct = Math.round((quizState.score / QUIZ.length) * 100);
      var msg;
      if (pct >= 88) msg = 'Excellent. You spot red flags well. Share what you learned with friends who are job hunting.';
      else if (pct >= 63) msg = 'Good work. Review the red flags table on the Learn page for the ones you missed.';
      else msg = 'Keep practicing. Read the Learn page, then try again.';
      area.appendChild(el('p', { text: 'Your score' }));
      area.appendChild(el('p', { class: 'result-score', text: quizState.score + ' / ' + QUIZ.length }));
      area.appendChild(el('p', { text: msg }));
      var again = el('button', { class: 'btn solid', type: 'button', text: 'Try again' });
      again.addEventListener('click', function () {
        quizState = { index: 0, score: 0, answered: false };
        renderQuiz();
      });
      area.appendChild(again);
      return;
    }

    var q = QUIZ[quizState.index];
    quizState.answered = false;
    count.textContent = 'Question ' + (quizState.index + 1) + ' of ' + QUIZ.length;
    setProgress('quiz-bar', 'quiz-progress', (quizState.index / QUIZ.length) * 100);

    area.appendChild(el('div', { class: 'job-ad', text: q.text }));

    var choices = el('div', { class: 'choices' });
    var feedback = el('div', { 'aria-live': 'polite' });
    var buttons = [];

    function choose(saysScam) {
      if (quizState.answered) return;
      quizState.answered = true;
      var correct = saysScam === q.scam;
      if (correct) quizState.score += 1;
      buttons.forEach(function (b) { b.disabled = true; });
      var chosen = saysScam ? buttons[1] : buttons[0];
      var right = q.scam ? buttons[1] : buttons[0];
      right.classList.add('correct');
      if (!correct) chosen.classList.add('wrong');

      clear(feedback);
      var box = el('div', { class: 'feedback ' + (correct ? 'good' : 'bad') }, [
        el('strong', { text: correct ? 'Correct. ' : 'Not quite. ' }),
        el('span', { text: q.why })
      ]);
      feedback.appendChild(box);
      var next = el('button', {
        class: 'btn solid', type: 'button',
        text: quizState.index === QUIZ.length - 1 ? 'See results' : 'Next question'
      });
      next.style.marginTop = '0.75rem';
      next.addEventListener('click', function () {
        quizState.index += 1;
        renderQuiz();
        var first = document.querySelector('#quiz-area .job-ad, #quiz-area .result-score');
        if (first) first.scrollIntoView({ block: 'nearest' });
      });
      feedback.appendChild(next);
      next.focus();
    }

    var bSafe = el('button', { class: 'choice-btn', type: 'button', text: 'Looks safe to continue' });
    var bScam = el('button', { class: 'choice-btn', type: 'button', text: 'Red flag: suspicious' });
    bSafe.addEventListener('click', function () { choose(false); });
    bScam.addEventListener('click', function () { choose(true); });
    buttons = [bSafe, bScam];
    choices.appendChild(bSafe);
    choices.appendChild(bScam);
    area.appendChild(choices);
    area.appendChild(feedback);
  }

  /* =====================================================
     2. CHECKLIST
  ===================================================== */
  var CHECKS = [
    { t: 'I found the company\'s official website and contact details myself.', n: 'Do not rely only on links or numbers sent in a message.' },
    { t: 'I confirmed the job through an official channel.', n: 'For overseas work, check with the DMW. For local work, ask the company directly or your nearest DOLE office.' },
    { t: 'No fee was asked for applying, training, medical, or "slot reservation".', n: 'Upfront fees are a major red flag.' },
    { t: 'I am using a separate email address for job hunting.', n: 'This limits damage if the address ends up in a leaked list.' },
    { t: 'My resume shows only my city or municipality, not my full street address.', n: 'Share your full address only after you are hired.' },
    { t: 'My resume has no government ID numbers.', n: 'SSS, PhilHealth, Pag-IBIG, TIN, passport, and license numbers belong in post-hire paperwork.' },
    { t: 'I have not included my full birthdate unless it is truly required.', n: 'Age and similar details are treated as sensitive personal information under RA 10173.' },
    { t: 'No bank or e-wallet details are in my resume or messages.', n: 'Payroll details are collected after a confirmed job offer.' },
    { t: 'I have not sent photos of IDs or selfies with IDs before a confirmed offer.', n: 'Proportionality: collect only what is needed for the stage.' },
    { t: 'I asked how my data will be used, stored, and for how long.', n: 'You have the right to be informed. Look for a privacy notice.' },
    { t: 'If an ID copy is needed later, I will mark it with the purpose and date.', n: 'Example: "For [Company] employment only, [date]."' },
    { t: 'I saved screenshots of the job post and conversation.', n: 'You will need them if you have to report a problem.' },
    { t: 'I told a trusted person where and when the interview will happen.', n: 'Especially for in-person or overseas interviews.' },
    { t: 'My email and job site accounts use strong, unique passwords and two-factor authentication.', n: 'Your inbox is where verification codes and offers arrive.' }
  ];

  function initChecklist() {
    var list = document.getElementById('check-list');
    var reset = document.getElementById('check-reset');
    if (!list) return;

    CHECKS.forEach(function (c, i) {
      var id = 'chk-' + i;
      var input = el('input', { type: 'checkbox', id: id });
      var label = el('label', { for: id }, [
        document.createTextNode(c.t),
        el('span', { class: 'note', text: c.n })
      ]);
      label.style.fontWeight = '500';
      input.addEventListener('change', update);
      list.appendChild(el('li', {}, [input, label]));
    });

    function update() {
      var boxes = list.querySelectorAll('input[type="checkbox"]');
      var done = 0;
      boxes.forEach(function (b) { if (b.checked) done += 1; });
      var pct = (done / CHECKS.length) * 100;
      setProgress('check-bar', 'check-progress', pct);
      var s = document.getElementById('check-summary');
      var msg = done + ' of ' + CHECKS.length + ' done. ';
      if (done === CHECKS.length) msg += 'You are well prepared. Keep checking each new employer.';
      else if (done >= 10) msg += 'Almost there. Review the unchecked items before you apply.';
      else msg += 'Work through the remaining items before sharing personal information.';
      s.textContent = msg;
    }

    reset.addEventListener('click', function () {
      list.querySelectorAll('input[type="checkbox"]').forEach(function (b) { b.checked = false; });
      update();
    });
    update();
  }

  /* =====================================================
     3. SIMULATOR
  ===================================================== */
  var SIM = {
    start: {
      msgs: [{ who: 'Ms. Reyes (BrightPath Staffing)', text: 'Hi! We saw your resume online. We have a remote customer service opening, P35,000 per month, start next week. Are you interested?' }],
      opts: [
        { t: 'Yes, please send the company name, website, and job details so I can check.', next: 'verify', tag: 'good', fb: 'Good move. Asking for verifiable details early is the best first step.' },
        { t: 'Yes! My full address is 12 Mabini St., and I was born on May 5, 2001.', next: 'overshare', tag: 'bad', fb: 'That is more than needed at this stage. A full address and birthdate help identity thieves.' }
      ]
    },
    verify: {
      msgs: [
        { who: 'Ms. Reyes', text: 'We are BrightPath Global. The interview is by chat only. To reserve your slot, send a photo of your UMID and a selfie holding it. Slots close in one hour!' }
      ],
      opts: [
        { t: 'Send the photos now. I do not want to miss the slot.', next: 'fee', tag: 'bad', fb: 'Sharing ID photos this early is risky, and the one-hour deadline is pressure.' },
        { t: 'Say you will share IDs only after a confirmed offer and that you will verify the company first.', next: 'check', tag: 'good', fb: 'Right. IDs come after a confirmed offer, and you should verify before sharing more.' },
        { t: 'Ask her to confirm the details by email from the company domain.', next: 'check', tag: 'ok', fb: 'Reasonable. Asking for official channels tests whether the recruiter is real.' }
      ]
    },
    overshare: {
      msgs: [
        { who: 'Ms. Reyes', text: 'Great! Please also send your SSS and TIN numbers and your GCash number so we can set up your salary right away.' }
      ],
      opts: [
        { t: 'Send them. It sounds like I am hired.', next: 'end_bad_data', tag: 'bad', fb: 'No job offer or contract exists yet. Government IDs and payment details were handed to an unverified person.' },
        { t: 'Pause: say this is too early, stop sharing, and verify the company.', next: 'check', tag: 'good', fb: 'Stopping is the right call, even after a mistake. Check what you already shared.' },
        { t: 'Ask why they need these before an interview and what their privacy notice says.', next: 'check', tag: 'ok', fb: 'Asking about purpose is your right as a data subject, and the answer will tell you a lot.' }
      ]
    },
    fee: {
      msgs: [
        { who: 'Ms. Reyes', text: 'Thanks! Now send a P1,500 training fee to this GCash number to release your contract.' }
      ],
      opts: [
        { t: 'Pay the fee.', next: 'end_bad_money', tag: 'bad', fb: 'Paying up front for a job is a hallmark of illegal recruitment.' },
        { t: 'Refuse, stop replying, and keep screenshots as evidence.', next: 'end_ok', tag: 'good', fb: 'Good. Keep the evidence and report it next.' }
      ]
    },
    check: {
      msgs: [
        { who: 'You (later)', text: 'You search for BrightPath Global. You find no official website, and the social media page was created last week. The recruiter keeps pushing for a quick decision.' }
      ],
      opts: [
        { t: 'Block the number, keep screenshots, and report to the CICC (1326) or DOLE (1349).', next: 'end_good', tag: 'good', fb: 'This protects you and helps others. Authorities need reports to act.' },
        { t: 'Keep chatting. Maybe it is a new company.', next: 'fee', tag: 'bad', fb: 'No verifiable identity plus pressure should stop the conversation.' },
        { t: 'Just block and move on.', next: 'end_ok', tag: 'ok', fb: 'Safe for you, but a report helps protect other applicants.' }
      ]
    },
    end_good: { end: true, kind: 'good', title: 'Great outcome', body: 'You verified, protected your data, and reported the suspicious recruiter. Review the Resources page to know which agency to contact next time.' },
    end_ok: { end: true, kind: 'ok', title: 'Safe outcome', body: 'You avoided the main losses. Consider reporting so authorities can act, and check whether you shared anything you should secure.' },
    end_bad_money: { end: true, kind: 'bad', title: 'You lost money', body: 'Stop contact, keep records, contact your e-wallet or bank right away, and report to the CICC hotline 1326. Be careful of anyone offering to recover your money for a fee.' },
    end_bad_data: { end: true, kind: 'bad', title: 'Your data was exposed', body: 'Stop contact, keep records, watch your accounts, tell your e-wallet or bank, and consider reporting to the CICC (1326). If your data was misused, the National Privacy Commission can also receive complaints.' }
  };

  var simState = { good: 0, total: 0 };

  function renderSim(nodeId) {
    var chat = document.getElementById('sim-chat');
    var choices = document.getElementById('sim-choices');
    var fbBox = document.getElementById('sim-feedback');
    var endBox = document.getElementById('sim-end');
    if (!chat) return;
    var node = SIM[nodeId];
    if (!node) return;

    clear(choices);
    clear(fbBox);

    if (node.end) {
      clear(endBox);
      endBox.appendChild(el('div', { class: 'callout ' + (node.kind === 'good' ? 'ok' : node.kind === 'ok' ? 'warn' : 'danger') }, [
        el('h3', { text: node.title }),
        el('p', { text: node.body }),
        el('p', { text: 'Safe choices: ' + simState.good + ' of ' + simState.total })
      ]));
      var restart = el('button', { class: 'btn solid', type: 'button', text: 'Play again' });
      restart.addEventListener('click', startSim);
      endBox.appendChild(restart);
      return;
    }

    node.msgs.forEach(function (m) {
      chat.appendChild(el('div', { class: 'bubble them' }, [
        el('span', { class: 'who', text: m.who }),
        document.createTextNode(m.text)
      ]));
    });

    node.opts.forEach(function (o) {
      var b = el('button', { class: 'choice-btn', type: 'button', text: o.t });
      b.addEventListener('click', function () {
        chat.appendChild(el('div', { class: 'bubble you' }, [
          el('span', { class: 'who', text: 'You' }),
          document.createTextNode(o.t)
        ]));
        simState.total += 1;
        if (o.tag === 'good') simState.good += 1;
        clear(choices);
        var cls = o.tag === 'bad' ? 'bad' : 'good';
        fbBox.appendChild(el('div', { class: 'feedback ' + cls, text: o.fb }));
        var cont = el('button', { class: 'btn solid', type: 'button', text: 'Continue' });
        cont.style.marginTop = '0.75rem';
        cont.addEventListener('click', function () { renderSim(o.next); });
        fbBox.appendChild(cont);
        cont.focus();
      });
      choices.appendChild(b);
    });
  }

  function startSim() {
    simState = { good: 0, total: 0 };
    clear(document.getElementById('sim-chat'));
    clear(document.getElementById('sim-end'));
    renderSim('start');
  }

  /* =====================================================
     4. SCANNER (client-side only)
  ===================================================== */
  var MAX_LEN = 5000;

  var RULES = [
    { id: 'sss', level: 'high', label: 'Possible SSS number', re: /\b\d{2}-\d{7}-\d\b/g, tip: 'Remove ID numbers from your resume. Provide them only after you are hired.' },
    { id: 'tin', level: 'high', label: 'Possible TIN', re: /\b\d{3}-\d{3}-\d{3}(?:-\d{3,5})?\b/g, tip: 'Tax numbers are collected for payroll after hiring.' },
    { id: 'phil', level: 'high', label: 'Possible PhilHealth number', re: /\b\d{2}-\d{9}-\d\b/g, tip: 'Health insurance IDs are needed only post-hire.' },
    { id: 'pagibig', level: 'high', label: 'Possible Pag-IBIG number', re: /\b\d{4}-\d{4}-\d{4}\b/g, tip: 'Remove it and provide it only after a confirmed offer.' },
    { id: 'passport', level: 'high', label: 'Passport number', re: /passport\s*(?:no\.?|number|#)?\s*:?\s*[A-Z]{1,2}\d{6,8}[A-Z]?/gi, tip: 'Never put passport details on a resume.' },
    { id: 'bank', level: 'high', label: 'Bank or e-wallet detail', re: /\b(?:bank account|account (?:no\.?|number)|gcash|paymaya|maya)\b/gi, tip: 'Payment details do not belong on a resume.' },
    { id: 'pw', level: 'high', label: 'Mention of a password', re: /\bpassword\b/gi, tip: 'Never share passwords with anyone, including recruiters.' },
    { id: 'dob', level: 'medium', label: 'Birthdate or birthplace', re: /\b(?:date of birth|birth\s?date|birthday|birthplace|place of birth|born|dob)\b\s*:?\s*[^\n]{0,30}/gi, tip: 'Consider leaving out your full birthdate unless it is required.' },
    { id: 'addr', level: 'medium', label: 'Possible street-level address', re: /\b(?:blk|block|lot|purok|brgy\.?|barangay|street|st\.|ave\.?|avenue|subdivision|village)\b[^\n]{0,30}/gi, tip: 'Use only your city or municipality. Share your full address after hiring.' },
    { id: 'family', level: 'medium', label: 'Family member details', re: /\b(?:father|mother|spouse|wife|husband|parents?)\b['’]?s?\s*(?:name)?\s*:\s*[^\n]{0,30}/gi, tip: 'Family details are rarely needed to evaluate an application.' },
    { id: 'civil', level: 'low', label: 'Civil status or religion', re: /\b(?:civil status|marital status|religion)\b\s*:\s*[^\n]{0,20}/gi, tip: 'These are optional. You can ask why an employer needs them.' },
    { id: 'phone', level: 'low', label: 'Mobile number', re: /(?:\+?63|0)9\d{2}[\s-]?\d{3}[\s-]?\d{4}/g, tip: 'Normal to include one number. Consider a number you can replace if needed.' },
    { id: 'email', level: 'low', label: 'Email address', re: /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, tip: 'Use a dedicated job-hunting email address.' }
  ];

  var LEVEL_LABEL = { high: 'High risk', medium: 'Medium risk', low: 'Low risk' };

  function mask(s) {
    var t = s.replace(/\s+/g, ' ').trim();
    if (t.length > 28) t = t.slice(0, 28) + '...';
    if (t.length <= 6) return '••••';
    return t.slice(0, 2) + '••••••' + t.slice(-2);
  }

  var SAMPLE =
    'JUAN DELA CRUZ SAMPLE\n' +
    'Address: Blk 5 Lot 12, Sampaguita Village, Brgy. San Isidro, Sample City\n' +
    'Mobile: 0917 123 4567   Email: sample.applicant@example.com\n' +
    'Date of Birth: January 1, 2000   Civil Status: Single   Religion: Sample\n' +
    'SSS No: 34-5678901-2   TIN: 123-456-789-000\n' +
    'Father: Sample Dela Cruz   Mother: Sample Dela Cruz\n\n' +
    'OBJECTIVE\nCustomer support position.\n\n' +
    'EXPERIENCE\nChat support agent, 2023-2026.';

  function scan(text) {
    var findings = [];
    RULES.forEach(function (r) {
      var matches = text.match(r.re);
      if (matches && matches.length) {
        findings.push({
          level: r.level, label: r.label, tip: r.tip,
          count: matches.length, sample: mask(matches[0])
        });
      }
    });
    var order = { high: 0, medium: 1, low: 2 };
    findings.sort(function (a, b) { return order[a.level] - order[b.level]; });
    return findings;
  }

  function initScanner() {
    var form = document.getElementById('scan-form');
    var input = document.getElementById('scan-input');
    var err = document.getElementById('scan-error');
    var out = document.getElementById('scan-result');
    var counter = document.getElementById('scan-count');
    if (!form) return;

    input.addEventListener('input', function () { counter.textContent = String(input.value.length); });

    document.getElementById('scan-sample').addEventListener('click', function () {
      input.value = SAMPLE;
      counter.textContent = String(input.value.length);
      err.textContent = '';
    });
    document.getElementById('scan-clear').addEventListener('click', function () {
      input.value = '';
      counter.textContent = '0';
      err.textContent = '';
      clear(out);
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      clear(out);
      err.textContent = '';

      var raw = String(input.value || '');
      if (raw.length > MAX_LEN) {
        err.textContent = 'Please keep your text under ' + MAX_LEN + ' characters.';
        return;
      }
      var text = JP.cleanText(raw, MAX_LEN);
      if (text.length < 20) {
        err.textContent = 'Please paste at least a few lines of resume text, or use the sample.';
        return;
      }

      var findings = scan(text);
      if (!findings.length) {
        out.appendChild(el('div', { class: 'callout ok' }, [
          el('h3', { text: 'No obvious risky details found' }),
          el('p', { text: 'The scanner checks only common patterns. Still review your resume yourself using the checklist.' })
        ]));
        return;
      }

      var high = findings.filter(function (f) { return f.level === 'high'; }).length;
      var summaryClass = high ? 'danger' : 'warn';
      var summaryText = high
        ? 'Found ' + high + ' high-risk item type' + (high > 1 ? 's' : '') + '. Remove them before sharing this resume.'
        : 'No high-risk items, but a few details could be trimmed.';
      out.appendChild(el('div', { class: 'callout ' + summaryClass }, [
        el('h3', { text: 'Scan results' }),
        el('p', { text: summaryText })
      ]));

      findings.forEach(function (f) {
        out.appendChild(el('div', { class: 'scan-hit' + (f.level === 'low' ? ' low' : '') }, [
          el('strong', { text: LEVEL_LABEL[f.level] + ': ' + f.label }),
          el('span', { text: ' (found ' + f.count + ', example: ' + f.sample + ')' }),
          el('br'),
          el('span', { text: f.tip })
        ]));
      });
      out.appendChild(el('p', { class: 'field-help', text: 'Examples are partly hidden. Nothing was sent or saved.' }));
    });
  }

  /* ---------- Init ---------- */
  document.addEventListener('DOMContentLoaded', function () {
    renderQuiz();
    initChecklist();
    startSim();
    initScanner();
  });
})();
