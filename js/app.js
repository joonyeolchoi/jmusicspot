/**
 * JMusicSpot (日本のライブハウス＆音楽スポット検索)
 * SPA コントローラー
 *
 * 最新仕様:
 * - 多言語 (i18n) 11言語対応: 🇯🇵 日本語, 🇰🇷 한국어, 🇺🇸 English, 🇪🇸 Español, 🇨🇳 简体中文, 🇹🇼 繁體中文, 🇵🇹 Português, 🇷🇺 Русский, 🇫🇷 Français, 🇩🇪 Deutsch, 🇮🇹 Italiano
 * - マイリストの隣に「国旗＆言語名」ボタンを配置し、ワンクリックで全サイトを瞬時に切り替え
 * - 初回表示: 検索結果ではなく「🌸 おすすめ公演 (추천 공연)」を表示
 * - 明示的な「🔍 検索する」ボタン押下またはEnterキーで絞り込み検索を実行
 * - 多機能ソート: 公演日順 / チケット料金順 / 距離順
 * - 距離順の隣に「📍 現在地を提供 (현재 나의 위치 제공하기)」ボタンを設置 (Geolocation API)
 * - 検索バーはエリア（プルダウン）の下に配置
 */

document.addEventListener('DOMContentLoaded', () => {
  // 1. 状態管理 (State)
  const state = {
    currentLang: localStorage.getItem('jmusicspot_lang') || 'ja',
    area: 'all',
    genre: 'all',
    date: '', // 'YYYY-MM-DD' または 空文字
    keyword: '',
    sort: 'date', // 'date' | 'price' | 'distance'
    isSearchExecuted: false, // 初回はおすすめ公演モード (false)
    userCoords: null, // { lat: number, lng: number }
    savedIds: JSON.parse(localStorage.getItem('jmusicspot_saved_gigs') || '[]')
  };

  // 翻訳テキスト取得ヘルパー
  function t(key) {
    if (typeof I18N_DICT !== 'undefined') {
      const curDict = I18N_DICT[state.currentLang] || I18N_DICT['ja'];
      if (curDict && curDict[key] !== undefined) {
        return curDict[key];
      }
      if (I18N_DICT['ja'] && I18N_DICT['ja'][key] !== undefined) {
        return I18N_DICT['ja'][key];
      }
    }
    return key;
  }

  // 2. 言語切り替え処理 (i18n Apply)
  function setLanguage(langCode) {
    if (typeof I18N_LANGUAGES === 'undefined') return;

    const langObj = I18N_LANGUAGES.find(l => l.code === langCode);
    if (!langObj) return;

    state.currentLang = langCode;
    localStorage.setItem('jmusicspot_lang', langCode);

    // HTML lang 属性
    document.documentElement.lang = langCode;

    // 言語ボタン（国旗＋言語名）の表示更新
    const flagEl = document.getElementById('currentLangFlag');
    const nameEl = document.getElementById('currentLangName');
    if (flagEl) flagEl.textContent = langObj.flag;
    if (nameEl) nameEl.textContent = langObj.name;

    // ドロップダウン内アクティブ表示
    document.querySelectorAll('.lang-option').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.lang === langCode);
    });

    // 静的テキストの更新
    const setText = (id, text) => {
      const el = document.getElementById(id);
      if (el) el.textContent = text;
    };
    const setHtml = (id, html) => {
      const el = document.getElementById(id);
      if (el) el.innerHTML = html;
    };

    setText('t_myList', t('myList'));
    setText('t_brandSub', t('brandSub'));
    setText('t_heroBadge', t('heroBadge'));
    setText('t_heroPrefix', t('heroTitlePrefix'));
    setText('t_heroHighlight', t('heroTitleHighlight'));
    setText('t_heroSuffix', t('heroTitleSuffix'));
    setText('t_heroDesc', t('heroDesc'));

    setText('t_areaLabel', t('areaLabel'));
    setText('opt_area_all', t('allAreas'));
    setText('opt_area_shibuya', t('shibuya'));
    setText('opt_area_shimokitazawa', t('shimokitazawa'));
    setText('opt_area_shinjuku', t('shinjuku'));
    setText('opt_area_koenji', t('koenji'));
    setText('opt_area_roppongi', t('roppongi'));
    setText('opt_area_kansai', t('kansai'));

    setText('t_genreLabel', t('genreLabel'));
    setText('opt_genre_all', t('allGenres'));

    setText('t_dateLabel', t('dateLabel'));
    setText('t_activeFiltersLabel', t('activeFiltersLabel'));

    setText('t_filterReset', t('filterReset'));

    const searchInput = document.getElementById('searchInput');
    if (searchInput) searchInput.placeholder = t('searchPlaceholder');

    setText('t_searchBtn', t('searchBtn'));

    setText('t_sortDate', t('sortDate'));
    setText('t_sortPrice', t('sortPrice'));
    setText('t_sortDistance', t('sortDistance'));

    const locText = document.getElementById('locationBtnText');
    if (locText) {
      if (state.userCoords) {
        locText.textContent = t('locationActive');
      } else {
        locText.textContent = t('getLocationBtn');
      }
    }

    setText('t_guideTitle', t('guideSectionTitle'));
    setText('t_guideSub', t('guideSectionSub'));

    setText('t_footerText', t('footerText'));
    setText('t_footerSub', t('footerSub'));

    setText('t_navMenuTitle', t('menu'));
    setText('t_navHome', t('navHome'));
    setText('t_navAbout', t('navAbout'));
    setText('t_navContact', t('navContact'));

    setText('t_drawerTitle', t('drawerTitle'));
    setText('t_modalDescTitle', t('modalTitleDesc'));
    setText('t_modalNoteTitle', t('modalTitleNote'));
    setText('t_modalAccessTitle', t('modalTitleAccess'));
    setText('modalAddressLabel', t('modalAddressLabel'));
    setText('modalAccessLabel', t('modalAccessLabel'));
    setText('modalCapacityLabel', t('modalCapacityLabel'));
    setText('t_modalMapBtn', t('modalMapBtn'));

    // 動的コンテンツの再描画
    renderGigs();
    renderActiveChips();
    renderGuide();
    renderDrawer();
    updateSortButtonsUI();
  }

  // 3. 言語セレクター（ドロップダウン）開閉制御
  function initLanguageSelector() {
    const langWrap = document.getElementById('langSelectorWrap');
    const btnToggle = document.getElementById('btnLangToggle');
    const langDropdown = document.getElementById('langDropdown');

    if (!btnToggle || !langDropdown) return;

    btnToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = langDropdown.classList.contains('open');
      if (isOpen) {
        langDropdown.classList.remove('open');
        if (langWrap) langWrap.classList.remove('open');
        btnToggle.setAttribute('aria-expanded', 'false');
      } else {
        langDropdown.classList.add('open');
        if (langWrap) langWrap.classList.add('open');
        btnToggle.setAttribute('aria-expanded', 'true');
      }
    });

    document.querySelectorAll('.lang-option').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const code = btn.dataset.lang;
        setLanguage(code);
        langDropdown.classList.remove('open');
        if (langWrap) langWrap.classList.remove('open');
        btnToggle.setAttribute('aria-expanded', 'false');
      });
    });

    document.addEventListener('click', (e) => {
      if (langWrap && !langWrap.contains(e.target)) {
        langDropdown.classList.remove('open');
        langWrap.classList.remove('open');
        btnToggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // 5. 桜の花びら（Sakura）舞い散るキャンバスアニメーション
  function initSakuraCanvas() {
    const canvas = document.getElementById('sakuraCanvas');
    if (!canvas) return;
    const computedStyle = window.getComputedStyle(canvas);
    if (computedStyle.display === 'none' || computedStyle.visibility === 'hidden') return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let width, height;

    function resize() {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    }
    window.addEventListener('resize', resize);
    resize();

    const petals = [];
    const count = 35;

    for (let i = 0; i < count; i++) {
      petals.push({
        x: Math.random() * width,
        y: Math.random() * height,
        size: 7 + Math.random() * 8,
        speedX: -0.8 + Math.random() * 1.6,
        speedY: 0.8 + Math.random() * 1.4,
        rotation: Math.random() * 360,
        rotSpeed: -1.2 + Math.random() * 2.4,
        color: Math.random() > 0.3 ? 'rgba(255, 192, 203, ' : 'rgba(255, 220, 225, ',
        alpha: 0.25 + Math.random() * 0.45
      });
    }

    function animate() {
      ctx.clearRect(0, 0, width, height);

      petals.forEach(p => {
        p.x += p.speedX + Math.sin(p.y * 0.015) * 0.4;
        p.y += p.speedY;
        p.rotation += p.rotSpeed;

        if (p.y > height + 20) {
          p.y = -20;
          p.x = Math.random() * width;
        }
        if (p.x > width + 20) p.x = -20;
        if (p.x < -20) p.x = width + 20;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rotation * Math.PI) / 180);

        ctx.beginPath();
        ctx.moveTo(0, -p.size);
        ctx.bezierCurveTo(p.size * 0.75, -p.size * 0.5, p.size * 0.75, p.size * 0.5, 0, p.size);
        ctx.bezierCurveTo(-p.size * 0.75, p.size * 0.5, -p.size * 0.75, -p.size * 0.5, 0, -p.size);
        ctx.fillStyle = p.color + p.alpha + ')';
        ctx.fill();

        ctx.restore();
      });

      requestAnimationFrame(animate);
    }
    animate();
  }

  // 6. 二点間の球面距離計算 (Haversine Formula / km単位)
  function calculateDistanceKm(lat1, lon1, lat2, lon2) {
    const R = 6371; // 地球半径 (km)
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  // 7. ユーザー位置情報の取得 (Geolocation API)
  function requestUserLocation(autoSortDistance = true) {
    const btn = document.getElementById('btnGetLocation');
    const btnText = document.getElementById('locationBtnText');
    const btnIcon = document.getElementById('locationBtnIcon');

    if (!navigator.geolocation) {
      setFallbackLocation(autoSortDistance);
      return;
    }

    if (btnText) btnText.textContent = t('locationLoading');
    if (btnIcon) btnIcon.textContent = '⏳';

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        state.userCoords = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude
        };

        if (btn) btn.classList.add('active');
        if (btnText) btnText.textContent = t('locationActive');
        if (btnIcon) btnIcon.textContent = '✓';

        if (autoSortDistance) {
          state.sort = 'distance';
          updateSortButtonsUI();
        }
        renderGigs();
      },
      (err) => {
        console.warn('Geolocation failed or denied:', err);
        setFallbackLocation(autoSortDistance);
      },
      { timeout: 7000, enableHighAccuracy: true }
    );
  }

  function setFallbackLocation(autoSortDistance) {
    const btn = document.getElementById('btnGetLocation');
    const btnText = document.getElementById('locationBtnText');
    const btnIcon = document.getElementById('locationBtnIcon');

    // 東京中心部（東京駅: 35.6812, 139.7671）を基準
    state.userCoords = { lat: 35.6812, lng: 139.7671 };

    if (btn) btn.classList.add('active');
    if (btnText) btnText.textContent = t('locationFallback');
    if (btnIcon) btnIcon.textContent = '🗼';

    if (autoSortDistance) {
      state.sort = 'distance';
      updateSortButtonsUI();
    }
    renderGigs();
  }

  function updateSortButtonsUI() {
    const sortDate = document.getElementById('sortDate');
    const sortPrice = document.getElementById('sortPrice');
    const sortDistance = document.getElementById('sortDistance');

    if (sortDate) sortDate.classList.toggle('active', state.sort === 'date');
    if (sortPrice) sortPrice.classList.toggle('active', state.sort === 'price');
    if (sortDistance) sortDistance.classList.toggle('active', state.sort === 'distance');
  }

  // 7.5. 公演予想終了時間計算ヘルパー (START開始時間 + 2時間15分 / 135分)
  // 例: 19:30 -> 21:45
  function getEstimatedEndTime(startTimeStr) {
    if (!startTimeStr) return '';
    const match = String(startTimeStr).match(/(\d{1,2}):(\d{2})/);
    if (!match) return '';
    let hours = parseInt(match[1], 10);
    let mins = parseInt(match[2], 10);
    mins += 135; // 2時間15分
    hours += Math.floor(mins / 60);
    mins = mins % 60;
    hours = hours % 24;
    const hh = String(hours).padStart(2, '0');
    const mm = String(mins).padStart(2, '0');
    return `${hh}:${mm}`;
  }

  // 8. 公演リスト動的レンダリング
  function renderGigs() {
    const grid = document.getElementById('gigsGrid');
    const badgeEl = document.getElementById('resultsTypeBadge');
    const countTextEl = document.getElementById('resultsCountText');
    if (!grid) return;

    let list = [];

    // 初回（検索前）は「おすすめ公演」を表示
    if (!state.isSearchExecuted) {
      if (badgeEl) {
        badgeEl.textContent = t('recommendedBadge');
        badgeEl.classList.remove('search-mode');
      }
      list = GIGS_DATABASE.filter(g => g.recommended === true);
      if (countTextEl) {
        countTextEl.innerHTML = `${t('recommendedCountLabel')} <strong id="totalCount">${list.length}</strong>${t('unitCount')}`;
      }
    } else {
      // 検索実行後は条件に合わせた検索結果を表示
      if (badgeEl) {
        badgeEl.textContent = t('searchResultBadge');
        badgeEl.classList.add('search-mode');
      }

      list = GIGS_DATABASE.filter(item => {
        // エリア
        if (state.area !== 'all' && item.area !== state.area) return false;

        // ジャンル
        if (state.genre !== 'all' && !item.genre.toLowerCase().includes(state.genre.toLowerCase())) return false;

        // カレンダー日付 (YYYY-MM-DD)
        if (state.date && item.date !== state.date) return false;

        // キーワード検索（タイトル、出演者、ライブハウス名、エリア名）
        if (state.keyword.trim() !== '') {
          const kw = state.keyword.toLowerCase();
          const matchTitle = item.title.toLowerCase().includes(kw);
          const matchArtists = item.artists.some(a => a.toLowerCase().includes(kw));
          const matchHeadliner = item.headliner.toLowerCase().includes(kw);
          const matchVenue = item.venue.toLowerCase().includes(kw);
          const matchArea = item.areaName.toLowerCase().includes(kw);
          if (!matchTitle && !matchArtists && !matchHeadliner && !matchVenue && !matchArea) return false;
        }
        return true;
      });

      if (countTextEl) {
        countTextEl.innerHTML = `${t('searchResultCountLabel')} <strong id="totalCount">${list.length}</strong>${t('unitCount')}`;
      }
    }

    // 距離の計算（ユーザー位置が提供されている場合）
    list.forEach(gig => {
      if (state.userCoords && gig.lat && gig.lng) {
        gig._distance = calculateDistanceKm(
          state.userCoords.lat,
          state.userCoords.lng,
          gig.lat,
          gig.lng
        );
      } else {
        gig._distance = null;
      }
    });

    // ソート処理
    if (state.sort === 'date') {
      list.sort((a, b) => a.date.localeCompare(b.date));
    } else if (state.sort === 'price') {
      const getNum = str => parseInt(str.replace(/[^0-9]/g, '')) || 0;
      list.sort((a, b) => getNum(a.advPrice) - getNum(b.advPrice));
    } else if (state.sort === 'distance') {
      list.sort((a, b) => {
        const distA = a._distance != null ? a._distance : 999999;
        const distB = b._distance != null ? b._distance : 999999;
        return distA - distB;
      });
    }

    // 0件ヒット時の案内
    if (list.length === 0) {
      grid.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; padding: 50px 20px; background: rgba(30, 28, 26, 0.7); border: 1px dashed var(--border-wood); border-radius: 8px;">
          <div style="font-size: 38px; margin-bottom: 12px;">🌸</div>
          <h3 style="font-family: 'Noto Serif JP', serif; font-size: 18px; color: var(--color-paper); margin-bottom: 8px;">${t('noResultsTitle')}</h3>
          <p style="color: var(--color-paper-sub); font-size: 13px; line-height: 1.6; max-width: 500px; margin: 0 auto 18px;">
            ${t('noResultsDesc')}
          </p>
          <button id="btnEmptyReset" class="zen-btn vermilion" style="margin: 0 auto;">${t('noResultsBtn')}</button>
        </div>
      `;
      const emptyBtn = document.getElementById('btnEmptyReset');
      if (emptyBtn) emptyBtn.addEventListener('click', resetFilters);
      return;
    }

    grid.innerHTML = list.map(gig => {
      const isSaved = state.savedIds.includes(gig.id);
      const distBadgeHtml = gig._distance != null
        ? `<span class="card-distance-badge" title="Distance">📍 ${gig._distance < 10 ? gig._distance.toFixed(1) : Math.round(gig._distance)} km</span>`
        : '';
      const recommendBadgeHtml = gig.recommended
        ? `<span class="card-recommend-badge">${t('cardRecommendBadge')}</span>`
        : '';
      const statusBadgeHtml = gig.status === 'soldout'
        ? `<span class="card-status-badge soldout">${t('statusSoldout') || gig.statusText}</span>`
        : (gig.status === 'few' ? `<span class="card-status-badge few">${t('statusFew') || gig.statusText}</span>` : '');
      const estimatedEnd = getEstimatedEndTime(gig.startTime);
      const estEndTimeHtml = estimatedEnd
        ? `<span class="card-est-end" title="${t('estEnd')}">(~${estimatedEnd} ${t('estEnd')})</span>`
        : '';
      const hasPoster = Boolean(gig.poster);

      return `
        <article class="wa-card ${hasPoster ? 'has-poster' : 'no-poster'}" data-id="${gig.id}">
          ${hasPoster ? `
            <div class="card-poster-wrap">
              <img src="${gig.poster}" alt="${gig.title}" class="card-poster-img" loading="lazy" onerror="this.closest('.card-poster-wrap').style.display='none'">
              <span class="card-poster-genre">${gig.genre}</span>
            </div>
          ` : ''}

          <div class="card-inner">
            <!-- 1. 日程 (日付・曜日・状態・距離) -->
            <div class="card-priority-date">
              <div class="date-main-group">
                <span class="date-calendar-icon" aria-hidden="true">📅</span>
                <span class="date-string">${gig.date}</span>
                <span class="date-day-pill">(${gig.day})</span>
                ${distBadgeHtml}
              </div>
              <div class="date-badge-group">
                ${recommendBadgeHtml}
                ${statusBadgeHtml}
              </div>
            </div>

            <!-- 2. 公演タイトル -->
            <h3 class="card-priority-title" title="${gig.title}">${gig.title}</h3>

            <!-- 3. 出演アーティスト -->
            <div class="card-priority-artists">
              <span class="meta-section-label">${t('cardArtist') || '出演'}</span>
              <div class="artists-chip-list">
                ${gig.artists.map((art, idx) => `
                  <span class="artist-chip ${idx === 0 ? 'headliner' : ''}">${art}</span>
                `).join('')}
              </div>
            </div>

            <!-- 4. 会場＆地域 (ライブハウス名 / エリア) -->
            <div class="card-priority-venue">
              <div class="venue-main">
                <span class="venue-icon" aria-hidden="true">📍</span>
                <strong class="venue-name">${gig.venue}</strong>
              </div>
              <div class="venue-sub">
                <span class="venue-area-pill">${gig.areaName}</span>
                ${!hasPoster ? `<span class="venue-genre-pill">${gig.genre}</span>` : ''}
              </div>
            </div>

            <!-- 5. 時間 (OPEN / START / 終演予定) -->
            <div class="card-priority-time">
              <span class="time-icon" aria-hidden="true">🕒</span>
              <span class="time-main">OPEN <strong>${gig.openTime}</strong> / START <strong>${gig.startTime}</strong></span>
              ${estEndTimeHtml}
            </div>

            <!-- 6. チケット料金 (前売 / 当日) -->
            <div class="card-priority-price">
              <span class="meta-section-label">${t('cardTicket') || '料金'}</span>
              <div class="price-info">
                <span class="price-adv">${t('cardAdv')} <strong class="price-val">${gig.advPrice}</strong></span>
                ${gig.doorPrice ? `<span class="price-door">(${t('cardDoor')} ${gig.doorPrice})</span>` : ''}
              </div>
            </div>

            <!-- カードアクション (詳細・マイリスト保存) -->
            <div class="card-actions">
              <button class="btn-detail" data-id="${gig.id}">
                <span>${t('cardDetailBtn')}</span>
              </button>
              <button class="btn-bookmark ${isSaved ? 'saved' : ''}" data-id="${gig.id}" title="${t('myList')}">
                <span class="bookmark-star">${isSaved ? '★' : '☆'}</span>
                <span class="bookmark-text">${isSaved ? (t('saved') || '保存済') : (t('save') || '保存')}</span>
              </button>
            </div>
          </div>
        </article>
      `;
    }).join('');

    // 詳細＆お気に入りイベント設定
    grid.querySelectorAll('.btn-detail').forEach(btn => {
      btn.addEventListener('click', () => openModal(btn.dataset.id));
    });
    grid.querySelectorAll('.btn-bookmark').forEach(btn => {
      btn.addEventListener('click', () => toggleBookmark(btn.dataset.id));
    });
  }

  // 8.5 選択されたフィルターチップのレンダリング
  function renderActiveChips() {
    const wrap = document.getElementById('activeFilterChipsWrap');
    const list = document.getElementById('activeChipsList');
    const btnClearAll = document.getElementById('btnClearAllChips');
    if (!wrap || !list) return;

    const chips = [];

    // キーワード
    if (state.keyword && state.keyword.trim() !== '') {
      chips.push({
        type: 'keyword',
        label: `"${state.keyword}"`,
        icon: '🔍'
      });
    }

    // エリア
    if (state.area && state.area !== 'all') {
      const areaEl = document.getElementById(`opt_area_${state.area}`);
      const areaName = areaEl ? areaEl.textContent : state.area;
      chips.push({
        type: 'area',
        label: areaName,
        icon: '📍'
      });
    }

    // ジャンル
    if (state.genre && state.genre !== 'all') {
      chips.push({
        type: 'genre',
        label: state.genre,
        icon: '🎵'
      });
    }

    // 日程
    if (state.date && state.date !== '') {
      chips.push({
        type: 'date',
        label: state.date,
        icon: '📅'
      });
    }

    if (chips.length === 0) {
      wrap.style.display = 'none';
      list.innerHTML = '';
      return;
    }

    wrap.style.display = 'flex';
    list.innerHTML = chips.map(c => `
      <div class="active-chip" data-type="${c.type}">
        <span class="chip-icon">${c.icon}</span>
        <span class="chip-text">${c.label}</span>
        <button class="btn-remove-chip" data-type="${c.type}" aria-label="条件削除" title="削除">✕</button>
      </div>
    `).join('');

    // 各チップ削除ボタンイベント
    list.querySelectorAll('.btn-remove-chip').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const type = btn.dataset.type;
        removeFilterCondition(type);
      });
    });

    if (btnClearAll) {
      btnClearAll.textContent = t('clearAll') || '全解除';
      btnClearAll.onclick = resetFilters;
    }
  }

  function removeFilterCondition(type) {
    if (type === 'keyword') {
      const searchInput = document.getElementById('searchInput');
      if (searchInput) searchInput.value = '';
      state.keyword = '';
    } else if (type === 'area') {
      const areaSelect = document.getElementById('areaSelect');
      if (areaSelect) areaSelect.value = 'all';
      state.area = 'all';
    } else if (type === 'genre') {
      const genreSelect = document.getElementById('genreSelect');
      if (genreSelect) genreSelect.value = 'all';
      state.genre = 'all';
    } else if (type === 'date') {
      const dateInput = document.getElementById('dateInput');
      if (dateInput) dateInput.value = '';
      state.date = '';
    }
    executeSearch();
  }

  // 9. ユーザーが「検索する」ボタンを押したときの検索実行
  function executeSearch() {
    const areaSelect = document.getElementById('areaSelect');
    const genreSelect = document.getElementById('genreSelect');
    const dateInput = document.getElementById('dateInput');
    const searchInput = document.getElementById('searchInput');
    const btnClearKeyword = document.getElementById('btnClearKeyword');
    const btnClearDate = document.getElementById('btnClearDate');

    state.area = areaSelect ? areaSelect.value : 'all';
    state.genre = genreSelect ? genreSelect.value : 'all';
    state.date = dateInput ? dateInput.value : '';
    state.keyword = searchInput ? searchInput.value.trim() : '';

    // クリアボタン表示制御
    if (btnClearKeyword) {
      btnClearKeyword.style.display = state.keyword ? 'flex' : 'none';
    }
    if (btnClearDate) {
      btnClearDate.style.display = state.date ? 'flex' : 'none';
    }

    state.isSearchExecuted = true;
    renderGigs();
    renderActiveChips();
  }

  // 10. ライブハウスマナー＆観覧ガイド
  function renderGuide() {
    const container = document.getElementById('guideGrid');
    if (!container) return;

    const guides = (typeof I18N_DICT !== 'undefined' && I18N_DICT[state.currentLang] && I18N_DICT[state.currentLang].guides)
      || (typeof LIVEHOUSE_GUIDE !== 'undefined' ? LIVEHOUSE_GUIDE : []);

    container.innerHTML = guides.map(item => `
      <div class="guide-item-card">
        <div class="guide-icon">${item.icon}</div>
        <h4 class="guide-title">${item.title}</h4>
        <p class="guide-desc">${item.desc}</p>
      </div>
    `).join('');
  }

  // 11. 詳細モーダル (Modal)
  const modalBackdrop = document.getElementById('detailModal');
  const btnCloseModal = document.getElementById('btnCloseModal');

  function openModal(gigId) {
    const gig = GIGS_DATABASE.find(g => g.id === gigId);
    if (!gig || !modalBackdrop) return;

    const distInfo = gig._distance != null ? ` (約 ${gig._distance.toFixed(1)} km)` : '';
    const estimatedEnd = getEstimatedEndTime(gig.startTime);
    const estBadgeHtml = estimatedEnd
      ? `<span class="modal-est-end-badge">⏰ ~${estimatedEnd} (${t('estEnd')})</span>`
      : '';

    document.getElementById('modalArea').textContent = `📍 ${gig.areaName} • ${gig.venue}${distInfo}`;
    document.getElementById('modalTitle').textContent = gig.title;
    document.getElementById('modalDateTime').innerHTML = `
      <span>📅 ${gig.date} (${gig.day})</span>
      <span style="opacity:0.6; margin:0 4px;">•</span>
      <span>OPEN ${gig.openTime} / START <strong>${gig.startTime}</strong></span>
      ${estBadgeHtml}
    `;
    document.getElementById('modalPrice').textContent = `${t('cardAdv')} ${gig.advPrice} / ${t('cardDoor')} ${gig.doorPrice} [${gig.statusText}]`;
    document.getElementById('modalArtists').textContent = gig.artists.join(' / ');
    document.getElementById('modalDesc').textContent = gig.description;
    document.getElementById('modalVenueNote').textContent = gig.venueNote;
    document.getElementById('modalAddress').textContent = gig.address;
    document.getElementById('modalAccess').textContent = gig.access;
    document.getElementById('modalCapacity').textContent = gig.capacity;

    const mapBtn = document.getElementById('modalMapBtn');
    if (mapBtn) {
      mapBtn.href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(gig.address + ' ' + gig.venue)}`;
      mapBtn.innerHTML = `<span>${t('modalMapBtn')}</span>`;
    }

    const saveBtn = document.getElementById('modalSaveBtn');
    if (saveBtn) {
      const isSaved = state.savedIds.includes(gig.id);
      saveBtn.innerHTML = `<span>${isSaved ? t('modalRemoveBtn') : t('modalSaveBtn')}</span>`;
      saveBtn.onclick = () => {
        toggleBookmark(gig.id);
        const updated = state.savedIds.includes(gig.id);
        saveBtn.innerHTML = `<span>${updated ? t('modalRemoveBtn') : t('modalSaveBtn')}</span>`;
      };
    }

    modalBackdrop.classList.add('open');
  }

  if (btnCloseModal) {
    btnCloseModal.addEventListener('click', () => modalBackdrop.classList.remove('open'));
  }
  if (modalBackdrop) {
    modalBackdrop.addEventListener('click', (e) => {
      if (e.target === modalBackdrop) modalBackdrop.classList.remove('open');
    });
  }

  // 12. マイリスト (Drawer)
  const drawerBackdrop = document.getElementById('drawerBackdrop');
  const btnOpenDrawer = document.getElementById('btnOpenDrawer');
  const btnCloseDrawer = document.getElementById('btnCloseDrawer');

  function updateSavedBadge() {
    const badge = document.getElementById('savedBadge');
    if (badge) badge.textContent = state.savedIds.length;
  }

  function toggleBookmark(gigId) {
    if (state.savedIds.includes(gigId)) {
      state.savedIds = state.savedIds.filter(id => id !== gigId);
    } else {
      state.savedIds.push(gigId);
    }
    localStorage.setItem('jmusicspot_saved_gigs', JSON.stringify(state.savedIds));
    updateSavedBadge();
    renderGigs();
    renderDrawer();
  }

  function renderDrawer() {
    const container = document.getElementById('drawerList');
    if (!container) return;

    const savedItems = GIGS_DATABASE.filter(g => state.savedIds.includes(g.id));

    if (savedItems.length === 0) {
      container.innerHTML = `
        <div style="text-align: center; padding: 40px 10px; color: var(--color-paper-sub); font-size: 13px;">
          <div style="font-size: 32px; margin-bottom: 8px;">📑</div>
          ${t('drawerEmpty')}
        </div>
      `;
      return;
    }

    container.innerHTML = savedItems.map(g => {
      const estimatedEnd = getEstimatedEndTime(g.startTime);
      const estInfo = estimatedEnd ? ` <span style="color:#d4a373;">(~${estimatedEnd} ${t('estEnd')})</span>` : '';
      return `
      <div style="background: rgba(0,0,0,0.25); border: 1px solid var(--border-wood); border-radius: 6px; padding: 14px;">
        <div style="display:flex; justify-content:space-between; font-size: 11px; color: var(--color-gold); margin-bottom: 4px;">
          <span>${g.date} (${g.day})</span>
          <span>${g.areaName}</span>
        </div>
        <div style="font-family: 'Noto Serif JP', serif; font-size: 14px; color: var(--color-paper); font-weight: 600; margin-bottom: 4px;">
          ${g.title}
        </div>
        <div style="font-size: 12px; color: var(--color-paper-sub); margin-bottom: 10px;">
          📍 ${g.venue}
        </div>
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <span style="font-size: 11px; color: var(--color-paper-dim);">START ${g.startTime}${estInfo}</span>
          <button class="zen-btn" style="padding: 2px 8px; font-size: 11px; border-color: rgba(201, 58, 43, 0.4); color: #fca297;" onclick="window.removeSavedGig('${g.id}')">
            ${t('drawerDelete')}
          </button>
        </div>
      </div>
    `;
    }).join('');
  }

  window.removeSavedGig = (id) => toggleBookmark(id);

  if (btnOpenDrawer) {
    btnOpenDrawer.addEventListener('click', () => {
      renderDrawer();
      drawerBackdrop.classList.add('open');
    });
  }
  if (btnCloseDrawer) {
    btnCloseDrawer.addEventListener('click', () => drawerBackdrop.classList.remove('open'));
  }
  if (drawerBackdrop) {
    drawerBackdrop.addEventListener('click', (e) => {
      if (e.target === drawerBackdrop) drawerBackdrop.classList.remove('open');
    });
  }

  // 13. 햄버거 메뉴 (Nav Drawer: Home, About, Contact)
  const navBackdrop = document.getElementById('navBackdrop');
  const btnHamburger = document.getElementById('btnHamburger');
  const btnCloseNav = document.getElementById('btnCloseNav');
  const navHome = document.getElementById('navHome');
  const navAbout = document.getElementById('navAbout');
  const navContact = document.getElementById('navContact');
  const logoHome = document.getElementById('logoHome');

  function openNav() {
    if (navBackdrop) navBackdrop.classList.add('open');
  }
  function closeNav() {
    if (navBackdrop) navBackdrop.classList.remove('open');
  }

  if (btnHamburger) btnHamburger.addEventListener('click', openNav);
  if (btnCloseNav) btnCloseNav.addEventListener('click', closeNav);
  if (navBackdrop) {
    navBackdrop.addEventListener('click', (e) => {
      if (e.target === navBackdrop) closeNav();
    });
  }

  function goHome() {
    closeNav();
    resetFilters();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  if (navHome) navHome.addEventListener('click', goHome);
  if (logoHome) logoHome.addEventListener('click', (e) => { e.preventDefault(); goHome(); });

  // ABOUT モーダル
  const aboutModal = document.getElementById('aboutModal');
  const btnCloseAbout = document.getElementById('btnCloseAbout');
  const btnOkAbout = document.getElementById('btnOkAbout');

  if (navAbout) {
    navAbout.addEventListener('click', () => {
      closeNav();
      if (aboutModal) aboutModal.classList.add('open');
    });
  }
  function closeAbout() {
    if (aboutModal) aboutModal.classList.remove('open');
  }
  if (btnCloseAbout) btnCloseAbout.addEventListener('click', closeAbout);
  if (btnOkAbout) btnOkAbout.addEventListener('click', closeAbout);
  if (aboutModal) {
    aboutModal.addEventListener('click', (e) => {
      if (e.target === aboutModal) closeAbout();
    });
  }

  // CONTACT モーダル
  const contactModal = document.getElementById('contactModal');
  const btnCloseContact = document.getElementById('btnCloseContact');
  const btnSubmitContact = document.getElementById('btnSubmitContact');
  const contactFeedback = document.getElementById('contactFeedback');

  if (navContact) {
    navContact.addEventListener('click', () => {
      closeNav();
      if (contactModal) contactModal.classList.add('open');
    });
  }
  function closeContact() {
    if (contactModal) contactModal.classList.remove('open');
  }
  if (btnCloseContact) btnCloseContact.addEventListener('click', closeContact);
  if (contactModal) {
    contactModal.addEventListener('click', (e) => {
      if (e.target === contactModal) closeContact();
    });
  }

  if (btnSubmitContact) {
    btnSubmitContact.addEventListener('click', () => {
      const name = document.getElementById('contactName')?.value;
      const email = document.getElementById('contactEmail')?.value;
      const msg = document.getElementById('contactMessage')?.value;

      if (!name || !email || !msg) {
        if (contactFeedback) {
          contactFeedback.style.display = 'block';
          contactFeedback.style.background = 'rgba(201, 58, 43, 0.2)';
          contactFeedback.style.border = '1px solid var(--color-vermilion)';
          contactFeedback.style.color = '#fca297';
          contactFeedback.textContent = 'Please fill in all fields.';
        }
        return;
      }

      if (contactFeedback) {
        contactFeedback.style.display = 'block';
        contactFeedback.style.background = 'rgba(197, 160, 89, 0.2)';
        contactFeedback.style.border = '1px solid var(--color-gold)';
        contactFeedback.style.color = '#dfba73';
        contactFeedback.textContent = 'Thank you! Your message has been received.';
      }

      setTimeout(() => {
        closeContact();
        document.getElementById('contactForm')?.reset();
        if (contactFeedback) contactFeedback.style.display = 'none';
      }, 1600);
    });
  }

  // 14. 検索＆フィルターイベントバインド
  const btnExecuteSearch = document.getElementById('btnExecuteSearch');
  const searchInput = document.getElementById('searchInput');
  const btnClearKeyword = document.getElementById('btnClearKeyword');
  const dateInput = document.getElementById('dateInput');
  const btnClearDate = document.getElementById('btnClearDate');
  const areaSelect = document.getElementById('areaSelect');
  const genreSelect = document.getElementById('genreSelect');
  const btnReset = document.getElementById('btnResetFilters');

  if (btnExecuteSearch) {
    btnExecuteSearch.addEventListener('click', executeSearch);
  }

  if (searchInput) {
    searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        executeSearch();
      }
    });
    searchInput.addEventListener('input', () => {
      if (btnClearKeyword) {
        btnClearKeyword.style.display = searchInput.value.trim() ? 'flex' : 'none';
      }
    });
  }

  if (btnClearKeyword) {
    btnClearKeyword.addEventListener('click', () => {
      if (searchInput) searchInput.value = '';
      btnClearKeyword.style.display = 'none';
      state.keyword = '';
      executeSearch();
    });
  }

  if (dateInput) {
    dateInput.addEventListener('change', () => {
      if (btnClearDate) {
        btnClearDate.style.display = dateInput.value ? 'flex' : 'none';
      }
      executeSearch();
    });
  }

  if (btnClearDate) {
    btnClearDate.addEventListener('click', () => {
      if (dateInput) dateInput.value = '';
      btnClearDate.style.display = 'none';
      state.date = '';
      executeSearch();
    });
  }

  if (areaSelect) {
    areaSelect.addEventListener('change', executeSearch);
  }

  if (genreSelect) {
    genreSelect.addEventListener('change', executeSearch);
  }

  if (btnReset) {
    btnReset.addEventListener('click', resetFilters);
  }

  // 15. ソートボタン（公演日順・チケット料金順・距離順）
  const sortDate = document.getElementById('sortDate');
  const sortPrice = document.getElementById('sortPrice');
  const sortDistance = document.getElementById('sortDistance');
  const btnGetLocation = document.getElementById('btnGetLocation');

  if (sortDate) {
    sortDate.addEventListener('click', () => {
      state.sort = 'date';
      updateSortButtonsUI();
      renderGigs();
    });
  }

  if (sortPrice) {
    sortPrice.addEventListener('click', () => {
      state.sort = 'price';
      updateSortButtonsUI();
      renderGigs();
    });
  }

  if (sortDistance) {
    sortDistance.addEventListener('click', () => {
      if (!state.userCoords) {
        requestUserLocation(true);
      } else {
        state.sort = 'distance';
        updateSortButtonsUI();
        renderGigs();
      }
    });
  }

  // 「現在地を提供」ボタン
  if (btnGetLocation) {
    btnGetLocation.addEventListener('click', () => {
      requestUserLocation(true);
    });
  }

  // 16. フィルターリセット（おすすめ公演表示に戻す）
  function resetFilters() {
    state.area = 'all';
    state.genre = 'all';
    state.date = '';
    state.keyword = '';
    state.sort = 'date';
    state.isSearchExecuted = false; // おすすめ公演モードに復帰

    const aSelect = document.getElementById('areaSelect');
    const gSelect = document.getElementById('genreSelect');
    const dInput = document.getElementById('dateInput');
    const sInput = document.getElementById('searchInput');
    const clearKwBtn = document.getElementById('btnClearKeyword');
    const clearDtBtn = document.getElementById('btnClearDate');

    if (aSelect) aSelect.value = 'all';
    if (gSelect) gSelect.value = 'all';
    if (dInput) dInput.value = '';
    if (sInput) sInput.value = '';
    if (clearKwBtn) clearKwBtn.style.display = 'none';
    if (clearDtBtn) clearDtBtn.style.display = 'none';

    updateSortButtonsUI();
    renderGigs();
    renderActiveChips();
  }

  // 初期化実行
  initLanguageSelector();
  initSakuraCanvas();
  updateSavedBadge();
  setLanguage(state.currentLang); // 初回言語適用＆描画
});
