// script.js
// 松本 → 東京（新宿） バス＆安心お宿 予約ナビ
// - 入力検証
// - 内容確認の生成
// - 外部サイト（バス／ホテル）への遷移

(function () {
  const bus = {
    date: document.getElementById('bus-date'),
    time: document.getElementById('bus-time'),
    from: document.getElementById('bus-from'),
    to: document.getElementById('bus-to'),
    people: document.getElementById('bus-people')
  };

  // 帰り便（往復時）
  const bus2 = {
    date: document.getElementById('bus2-date'),
    time: document.getElementById('bus2-time'),
    from: document.getElementById('bus2-from'),
    to: document.getElementById('bus2-to'),
    people: document.getElementById('bus2-people')
  };

  const hotel = {
    checkin: document.getElementById('hotel-checkin'),
    nights: document.getElementById('hotel-nights'),
    room: document.getElementById('hotel-room'),
    people: document.getElementById('hotel-people'),
    plan: document.getElementById('hotel-plan')
  };

  const summary = document.getElementById('summary');
  const previewBtn = document.getElementById('preview-btn');
  const reserveBtn = document.getElementById('reserve-btn');
  const reserveTargetInputs = document.querySelectorAll('input[name="reserve-target"]');
  const tripTypeInputs = document.querySelectorAll('input[name="trip-type"]');
  const tabs = {
    outbound: document.getElementById('tab-outbound'),
    ret: document.getElementById('tab-return')
  };
  const forms = {
    outbound: document.getElementById('bus-form'),
    ret: document.getElementById('bus-form-return')
  };

  // 今日以降のみ選択可能に
  const todayStr = (() => {
    const t = new Date();
    t.setHours(0, 0, 0, 0);
    const y = t.getFullYear();
    const m = String(t.getMonth() + 1).padStart(2, '0');
    const d = String(t.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  })();
  bus.date.min = todayStr;
  hotel.checkin.min = todayStr;
  if (bus2.date) bus2.date.min = todayStr;

  function getTextFromOption(selectEl) {
    const opt = selectEl.options[selectEl.selectedIndex];
    return opt ? opt.textContent : '';
  }

  function isRoundTrip() {
    const v = document.querySelector('input[name="trip-type"]:checked')?.value;
    return v === 'round';
  }

  function getReserveTarget() {
    return document.querySelector('input[name="reserve-target"]:checked')?.value || 'both';
  }

  function validateInputs() {
    const errs = [];
    const target = getReserveTarget();
    // 必須チェック
    if (target === 'both' || target === 'bus') {
      if (!bus.date.value) errs.push('バスの乗車日を入力してください。');
      if (!bus.time.value) errs.push('バスの乗車時間を入力してください。');
      if (!bus.from.value) errs.push('乗車場所を選択してください。');
      if (!bus.to.value) errs.push('降車場所を選択してください。');

      // 往復の場合のみ、帰り便の必須チェック
      if (isRoundTrip()) {
        if (!bus2.date.value) errs.push('【帰り】バスの乗車日を入力してください。');
        if (!bus2.time.value) errs.push('【帰り】バスの乗車時間を入力してください。');
        if (!bus2.from.value) errs.push('【帰り】乗車場所を選択してください。');
        if (!bus2.to.value) errs.push('【帰り】降車場所を選択してください。');
      }
    }

    if (target === 'both' || target === 'hotel') {
      if (!hotel.checkin.value) errs.push('ホテルのチェックイン日を入力してください。');
      if (!hotel.nights.value || Number(hotel.nights.value) < 1) errs.push('泊数は1以上を入力してください。');
      if (!hotel.room.value) errs.push('部屋タイプを選択してください。');
    }

    // 日付整合性チェック（バス日付 <= ホテルチェックイン）は不要のため削除

    // 未来日チェック
    if (target === 'both' || target === 'bus') {
      if (bus.date.value && bus.date.value < todayStr) {
        errs.push('バス乗車日は本日以降の日付を選択してください。');
      }
      if (isRoundTrip() && bus2.date.value && bus2.date.value < todayStr) {
        errs.push('【帰り】バス乗車日は本日以降の日付を選択してください。');
      }
    }
    if (target === 'both' || target === 'hotel') {
      if (hotel.checkin.value && hotel.checkin.value < todayStr) {
        errs.push('チェックイン日は本日以降の日付を選択してください。');
      }
    }

    return errs;
  }

  function renderSummary() {
    const errs = validateInputs();
    if (errs.length) {
      summary.innerHTML = `
        <ul class="errors">
          ${errs.map(e => `<li>${e}</li>`).join('')}
        </ul>
      `;
      summary.querySelector('.errors').style.color = '#ef4444';
      return false;
    }

    const busFromText = getTextFromOption(bus.from);
    const busToText = getTextFromOption(bus.to);
    const isRound = isRoundTrip();
    const bus2FromText = isRound ? getTextFromOption(bus2.from) : '';
    const bus2ToText = isRound ? getTextFromOption(bus2.to) : '';
    const roomText = getTextFromOption(hotel.room);
    const planText = (hotel.plan?.value || '').trim();

    const checkin = new Date(hotel.checkin.value);
    const checkout = new Date(checkin);
    checkout.setDate(checkout.getDate() + Number(hotel.nights.value || 1));

    const fmt = (dt) => `${dt.getFullYear()}-${String(dt.getMonth()+1).padStart(2,'0')}-${String(dt.getDate()).padStart(2,'0')}`;

    summary.innerHTML = `
      <div class="grid">
        <div>
          <h3>バス（行き）</h3>
          <ul>
            <li>乗車日: <strong>${bus.date.value}</strong> / 時間: <strong>${bus.time.value}</strong></li>
            <li>区間: <strong>${busFromText}</strong> → <strong>${busToText}</strong></li>
            <li>人数: <strong>${bus.people.value}</strong></li>
          </ul>
          ${isRound ? `
          <h3 style="margin-top:12px;">バス（帰り）</h3>
          <ul>
            <li>乗車日: <strong>${bus2.date.value}</strong> / 時間: <strong>${bus2.time.value}</strong></li>
            <li>区間: <strong>${bus2FromText}</strong> → <strong>${bus2ToText}</strong></li>
            <li>人数: <strong>${bus2.people.value || bus.people.value}</strong></li>
          </ul>
          ` : ''}
        </div>
        <div>
          <h3>ホテル（安心お宿 新宿）</h3>
          <ul>
            <li>チェックイン: <strong>${fmt(checkin)}</strong> / チェックアウト: <strong>${fmt(checkout)}</strong></li>
            <li>泊数: <strong>${hotel.nights.value}</strong> / 人数: <strong>${hotel.people.value}</strong></li>
            <li>部屋タイプ: <strong>${roomText}</strong></li>
            ${planText ? `<li>希望プラン: <strong>${planText}</strong></li>` : ''}
          </ul>
        </div>
      </div>
    `;
    return true;
  }

  function openInNewTab(url) {
    window.open(url, '_blank', 'noopener');
  }

  // ハイウェイバス：限定的な停留所コード対応（不明な組み合わせはフォールバック）
  // 注意：以下のコードはユーザー提供の例を元にした暫定実装です。
  // 路線・停留所コードはサイト側仕様変更で変わる可能性があります。
  const HIGHWAYBUS = {
    base: 'https://www.highwaybus.com/gp/reservation/rsvPlanList',
    defaults: {
      mode: 'search',
      route: '8',
      lineId: '150'
    },
    // UIのvalue -> 停留所コード（仮）
    stationCode: {
      // 東京側
      'shinjuku': '001',
      'busta-shinjuku': '001',
      // 松本側（例：ユーザー提示URLの onStationCd=235 を使用）
      'matsumoto-bt': '235',
      'matsumoto-ekimae': '235',
      'matsumoto-station': '235',
      // その他（未検証：不明のため未設定）
      // 'hirooka-nomura': '???',
      // 'matsumoto-inter-mae': '???',
      // 'shiojiri': '???',
      // 'tokyo-station': '???',
      // 'shibuya': '???'
    }
  };

  function formatHighwaybusDate(yyyy_mm_dd) {
    // '2025-09-28' -> '20250928'
    return yyyy_mm_dd ? yyyy_mm_dd.replace(/-/g, '') : '';
  }

  function buildHighwaybusDeepLink(seg) {
    // seg: { fromVal, toVal, date, people }
    const onCd = HIGHWAYBUS.stationCode[seg.fromVal];
    const offCd = HIGHWAYBUS.stationCode[seg.toVal];
    if (!onCd || !offCd) return null; // 未対応の停留所

    const p = new URLSearchParams();
    p.set('mode', HIGHWAYBUS.defaults.mode);
    p.set('route', HIGHWAYBUS.defaults.route);
    p.set('lineId', HIGHWAYBUS.defaults.lineId);
    // 近接停留所の自動選択は降車側のみ有効化（例URLに準拠）
    p.set('nearCheckOnStation', '');
    p.set('nearCheckOffStation', 'on');
    p.set('onStationCd', onCd);
    p.set('offStationCd', offCd);
    p.set('bordingDate', formatHighwaybusDate(seg.date));

    // 人数（性別不問で大人男性に合算）
    const adults = Math.max(1, Number(seg.people || 1));
    p.set('danseiNum', String(adults));
    p.set('zyoseiNum', '0');
    p.set('adultMen', String(adults));
    p.set('adultWomen', '0');
    p.set('childMen', '0');
    p.set('childWomen', '0');
    p.set('handicapAdultMen', '0');
    p.set('handicapAdultWomen', '0');
    p.set('handicapChildMen', '0');
    p.set('handicapChildWomen', '0');

    return `${HIGHWAYBUS.base}?${p.toString()}#infomationArea`;
  }

  // バス：ハイウェイバスドットコムのトップ（または検索ページ）と、site指定のGoogle検索URLを生成
  function buildBusUrls() {
    const fmtDate = (yyyy_mm_dd) => yyyy_mm_dd || '';
    const fmtTime = (hh_mm) => hh_mm || '';

    const ob = {
      from: getTextFromOption(bus.from),
      to: getTextFromOption(bus.to),
      date: fmtDate(bus.date.value),
      time: fmtTime(bus.time.value)
    };
    const isRound = isRoundTrip();
    const rb = isRound ? {
      from: getTextFromOption(bus2.from),
      to: getTextFromOption(bus2.to),
      date: fmtDate(bus2.date.value),
      time: fmtTime(bus2.time.value)
    } : null;

    const toQuery = (seg) => encodeURIComponent(`site:highwaybus.com ${seg.from} ${seg.to} ${seg.date} ${seg.time} 高速バス 予約`);

    // ディープリンク試行用（UI valueを参照するため原値も渡す）
    const obDeepLink = buildHighwaybusDeepLink({
      fromVal: bus.from.value,
      toVal: bus.to.value,
      date: bus.date.value,
      people: bus.people.value
    });
    const rbDeepLink = isRound ? buildHighwaybusDeepLink({
      fromVal: bus2.from.value,
      toVal: bus2.to.value,
      date: bus2.date.value,
      people: bus2.people.value || bus.people.value
    }) : null;

    return {
      highwaybus: `https://www.highwaybus.com/gp/index`,
      googleOutbound: `https://www.google.com/search?q=${toQuery(ob)}`,
      googleReturn: rb ? `https://www.google.com/search?q=${toQuery(rb)}` : null,
      deepOutbound: obDeepLink,
      deepReturn: rbDeepLink
    };
  }

  // 安心お宿（新宿）への導線
  function buildHotelUrls() {
    const date = hotel.checkin.value; // YYYY-MM-DD
    const nights = Number(hotel.nights.value || 1);
    const people = Number(hotel.people.value || 1);
    const plan = (hotel.plan?.value || '').trim();

    // 公式サイト（新宿）
    const official = `https://www.anshin-oyado.jp/shinjuku/`;

    // 検索補助（Google 一般／site 指定）
    const baseTerms = `安心お宿 新宿 予約 ${date} ${nights}泊 ${people}名`;
    const planTerm = plan ? ` ${plan}` : '';
    const q = encodeURIComponent(baseTerms + planTerm);
    const google = `https://www.google.com/search?q=${q}`;

    const siteQ = encodeURIComponent(`site:anshin-oyado.jp/shinjuku ${baseTerms}${planTerm}`);
    const googleSite = `https://www.google.com/search?q=${siteQ}`;

    // ディープリンク（未対応のため null。将来、予約エンジンのURL仕様が分かればここで生成）
    const deep = null;

    return { official, google, googleSite, deep };
  }

  function handleReserve() {
    if (!renderSummary()) return;

    const busUrls = buildBusUrls();
    const hotelUrls = buildHotelUrls();
    const target = getReserveTarget();

    // 予約対象に応じて開く
    if (target === 'both' || target === 'bus') {
      // バス：ディープリンクが作れた場合は優先して開く。未対応はトップ＋検索にフォールバック。
      if (busUrls.deepOutbound) {
        openInNewTab(busUrls.deepOutbound);
  }
  if (isRoundTrip()) {
    if (busUrls.deepReturn) {
      openInNewTab(busUrls.deepReturn);
    } else {
      openInNewTab(busUrls.highwaybus);
      if (busUrls.googleReturn) openInNewTab(busUrls.googleReturn);
    }
  }
}

if (target === 'both' || target === 'hotel') {
  // ホテル：ディープリンクが分かれば優先。なければ公式＋検索（一般＆site指定）
  if (hotelUrls.deep) {
    openInNewTab(hotelUrls.deep);
  } else {
    openInNewTab(hotelUrls.official);
    openInNewTab(hotelUrls.google);
    openInNewTab(hotelUrls.googleSite);
  }
}
}

// タブ切替
function setActiveTab(which) {
const isRet = which === 'ret';
tabs.outbound.classList.toggle('active', !isRet);
tabs.ret.classList.toggle('active', isRet);
forms.outbound.classList.toggle('hidden', isRet);
forms.ret.classList.toggle('hidden', !isRet);
forms.outbound.setAttribute('aria-hidden', String(isRet));
forms.ret.setAttribute('aria-hidden', String(!isRet));
}

tabs.outbound?.addEventListener('click', (e) => { e.preventDefault(); setActiveTab('out'); });
tabs.ret?.addEventListener('click', (e) => { e.preventDefault(); setActiveTab('ret'); });

reserveBtn.addEventListener('click', (e) => {
e.preventDefault();
handleReserve();
});

// 片道/往復切替
function applyTripTypeUI() {
if (isRoundTrip()) {
  // 初回は便宜上、逆方向を自動補完（未入力時のみ）
  if (!bus2.from.value && bus.to.value) bus2.from.value = bus.to.value;
  if (!bus2.to.value && bus.from.value) bus2.to.value = bus.from.value;
  if (!bus2.people.value && bus.people.value) bus2.people.value = bus.people.value;
  forms.ret.classList.remove('hidden');
} else {
  forms.ret.classList.add('hidden');
}
}
tripTypeInputs.forEach(r => r.addEventListener('change', () => {
applyTripTypeUI();
renderSummary();
}));
reserveTargetInputs.forEach(r => r.addEventListener('change', () => {
renderSummary();
}));

// イベント
previewBtn.addEventListener('click', (e) => {
e.preventDefault();
renderSummary();
});

// 初期表示でサマリー更新
applyTripTypeUI();
setActiveTab('out');
renderSummary();
  applyTripTypeUI();
  setActiveTab('out');
  renderSummary();
})();
