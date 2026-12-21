(() => {
  'use strict';
  const en = document.documentElement.lang === 'en';
  const t = (zh, eng) => en ? eng : zh;
  const find = (s, el = document) => el.querySelector(s);
  const all = (s, el = document) => [...el.querySelectorAll(s)];
  const make = (tag, text, cls) => {
    const el = document.createElement(tag);
    if (text) el.textContent = text;
    if (cls) el.className = cls;
    return el;
  };
  const button = (text, extra = '') => {
    const el = make('button', text, 'trip-ux-button' + (extra ? ' ' + extra : ''));
    el.type = 'button';
    return el;
  };
  const dates = all('#trip-day-cards a');
  const dateHeading = find('.trip-date-heading');
  if (dateHeading && dates.length) {
    const select = make('select', '', 'trip-ux-select');
    select.setAttribute('aria-label', t('跳到指定日期與城市', 'Jump to a date and city'));
    select.append(new Option(t('選日期', 'Choose date'), ''));
    for (const a of dates) {
      const info = [find('time', a), find('.trip-card-city', a)].map(el => el?.textContent.trim()).filter(Boolean);
      select.append(new Option(info.join(' · '), a.hash));
    }
    dateHeading.classList.add('trip-ux-date-ready');
    dateHeading.append(select);
    select.addEventListener('change', () => {
      if (!select.value) return;
      if (location.hash !== select.value) location.hash = select.value;
      const day = document.getElementById(select.value.slice(1));
      const title = find('h2', day);
      title.tabIndex = -1;
      title.focus({preventScroll:true});
      day.scrollIntoView({block:'start'});
    });
    const sync = () => {
      const selected = dates.some(a => a.hash === location.hash);
      select.value = selected ? location.hash : '';
    };
    sync();
    window.addEventListener('hashchange', sync);
    all('.day-step').forEach(step => {
      if (step.closest('.day')?.id.match(/^d\d+$/)) {
        const link = make('a', t('所有日期', 'All dates'), 'trip-ux-all');
        link.href = '#trip-day-cards';
        step.append(link);
      }
    });
  }
  const checklist = find('#trip-checklist');
  if (checklist) {
    const checks = all('input[data-trip-check]', checklist);
    if (checks.length) {
      const group = make('div', '', 'trip-ux-progress');
      const progress = make('progress');
      progress.max = checks.length;
      progress.setAttribute('aria-label', t('行前準備進度', 'Packing checklist progress'));
      const status = make('span');
      status.setAttribute('role', 'status');
      group.append(progress, status);
      find('h3', checklist).after(group);
      const update = () => {
        const count = checks.filter(el => el.checked).length;
        progress.value = count;
        status.textContent = t('已完成 ' + count + '／' + checks.length, count + ' of ' + checks.length + ' ready');
      };
      checklist.addEventListener('change', update);
      window.addEventListener('pageshow', update);
      update();
    }
  }
  // Keep corrected rates on this device, without changing what they mean or querying a third party.
  const currency = find('#quick-currency'), rate = find('#quick-rate');
  if (currency && rate) {
    const currencyKey = 'india2027-fx-currency-v1';
    const rateKey = () => 'india2027-fx-rate-v1:' + currency.value;
    const load = key => { try { return localStorage.getItem(key); } catch { return null; } };
    const save = (key, val) => { try { localStorage.setItem(key, val); } catch {} };
    const restoreRate = () => {
      const value = load(rateKey());
      if (value && Number.isFinite(Number(value)) && Number(value) > 0) {
        rate.value = value;
        rate.dispatchEvent(new Event('input'));
      }
    };
    const stored = load(currencyKey);
    if ([...currency.options].some(el => el.value === stored)) {
      currency.value = stored;
      currency.dispatchEvent(new Event('change'));
    }
    restoreRate();
    currency.addEventListener('change', () => {
      save(currencyKey, currency.value);
      restoreRate();
    });
    rate.addEventListener('change', () => save(rateKey(), rate.valueAsNumber > 0 ? rate.value : ''));
  }
  const dialog = make('dialog', '', 'trip-ux-dialog');
  if (typeof dialog.showModal !== 'function') return;
  dialog.setAttribute('aria-labelledby', 'trip-ux-dialog-title');
  const form = make('form');
  form.method = 'dialog';
  const close = button(t('關閉', 'Close'));
  close.type = 'submit';
  close.autofocus = true;
  form.append(close);
  const label = make('h2');
  label.id = 'trip-ux-dialog-title';
  const primary = make('p', '', 'trip-ux-primary');
  const detail = make('p', '', 'trip-ux-detail');
  const hint = make('p', '', 'trip-ux-hint');
  primary.lang = detail.lang = 'en';
  const copy = button(t('複製英文', 'Copy text'));
  const feedback = make('p', '', 'trip-ux-feedback');
  feedback.setAttribute('role', 'status');
  dialog.append(form,label,primary,detail,hint,copy,feedback);
  document.body.append(dialog);
  let copyValue = '', opener = null;
  const open = (title, line, second, note, source) => {
    label.textContent = title;
    primary.textContent = line;
    detail.textContent = second;
    detail.hidden = !second;
    hint.textContent = note;
    hint.hidden = !note;
    copyValue = [line, second].filter(Boolean).join('\n');
    feedback.textContent = '';
    opener = source;
    dialog.showModal();
  };
  dialog.addEventListener('close', () => {
    opener?.focus({preventScroll:true});
    opener = null;
  });
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(copyValue);
      feedback.textContent = t('已複製', 'Copied');
    } catch {
      feedback.textContent = t('無法自動複製，可長按上方文字手動複製。', 'Could not copy automatically. Touch and hold the text to copy it.');
    }
  });
  for (const card of all('#trip-stays .stay-card')) {
    const name = find('h3', card)?.textContent.trim();
    const address = find('dd', card)?.textContent.trim();
    if (!name || !address) continue;
    const show = button(t('出示英文地址', 'Show address'), 'trip-ux-show');
    (find('.stay-actions', card) || card).append(show);
    show.addEventListener('click', () => open(t('給司機或櫃檯看', 'Hotel address'), name, address, '', show));
  }
  const baggage = t('出示英文｜行李只掛 MCT', 'Show baggage request · MCT only');
  const attachBaggage = container => {
    if (!container) return;
    const show = button(baggage, 'trip-ux-show');
    container.append(show);
    show.addEventListener('click', () => open(
      t('1/29 德里報到 · WY246', 'Jan 29 · Delhi check-in · WY246'),
      'Could you please check our baggage to Muscat (MCT) only?',
      'We’re staying overnight in Muscat and need to collect it there.',
      t('請地勤確認可否安排，並核對每張行李條的最終目的地是 MCT。', 'Ask the agent to confirm and check that MCT is the final destination on every baggage tag.'),
      show
    ));
  };
  attachBaggage(find('#trip-flights [data-flight="WY246"]'));
  const dayFlight = all('#d8 .event b').find(el => el.textContent.includes('WY246'));
  attachBaggage(dayFlight?.parentElement);
})();
