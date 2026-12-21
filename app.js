    (function () {
      'use strict';

      // Public browser identifiers only. Restrict the Picker key to cubelic-fan.com and the three APIs.
      const APP_CONFIG = {
        clientId: '888825162296-97bj7d0h0d9md7n1k33m2grr4a4qoafp.apps.googleusercontent.com',
        project: '888825162296',
        pickerKey: ''
      };

      const STORAGE_KEY = 'backstage.local.v1';
      const legacyKey = 'setlist_pwa_harajuku_minmin_v1';
      let migrationNotice='',localSeen=null;
      const emptyData=()=>({artistName:'',songs:[],events:[],rows:[],selectedEventId:''});
      const ACTIVE_KEY = 'backstage.active.v1';
      const draftKey = id => id ? 'backstage.sheet.' + id : STORAGE_KEY;

      /* ============================================================
       * 1. 初期データ（原宿眠眠 曲マスター 18件 & 過去公演 6件）
       * ============================================================ */
      const INITIAL_SONGS = [
        { song_id: 'SE01', type: 'SE', title: 'SE', aliases: 'OP SE', duration_sec: 30, intro_sec: 0, default_mic: '', default_audio: 'オケ出し', default_lighting: '暗転→板付き', default_note: '' },
        { song_id: 'SE02', type: 'SE', title: 'SE2', aliases: '', duration_sec: 30, intro_sec: 0, default_mic: '', default_audio: 'オケ出し', default_lighting: '暗転', default_note: 'ワンマン中盤用' },
        { song_id: 'S001', type: '曲', title: 'Summer Soda', aliases: '', duration_sec: 220, intro_sec: 14, default_mic: 'ハンド1', default_audio: '', default_lighting: '', default_note: '' },
        { song_id: 'S002', type: '曲', title: 'よいこのうさぎ', aliases: '', duration_sec: 210, intro_sec: 12, default_mic: 'ハンド1', default_audio: '', default_lighting: '', default_note: '' },
        { song_id: 'S003', type: '曲', title: '私たちの魔法', aliases: '', duration_sec: 235, intro_sec: 16, default_mic: 'ハンド1', default_audio: '', default_lighting: '', default_note: '' },
        { song_id: 'S004', type: '曲', title: 'Wake up!!', aliases: '', duration_sec: 215, intro_sec: 10, default_mic: 'ハンド1', default_audio: '', default_lighting: '', default_note: '' },
        { song_id: 'S005', type: '曲', title: 'RomanTickがとまらない', aliases: '', duration_sec: 225, intro_sec: 15, default_mic: 'ハンド1', default_audio: '', default_lighting: '', default_note: '' },
        { song_id: 'S006', type: '曲', title: 'Shining', aliases: '', duration_sec: 230, intro_sec: 18, default_mic: 'ハンド1', default_audio: '', default_lighting: '', default_note: '' },
        { song_id: 'S007', type: '曲', title: 'bubbles', aliases: '', duration_sec: 240, intro_sec: 12, default_mic: 'ハンド1', default_audio: '', default_lighting: '', default_note: '' },
        { song_id: 'S008', type: '曲', title: 'タイムマシンはいらない', aliases: '', duration_sec: 210, intro_sec: 14, default_mic: 'ハンド1', default_audio: '', default_lighting: '', default_note: '' },
        { song_id: 'S009', type: '曲', title: '東京は夜の七時', aliases: '', duration_sec: 245, intro_sec: 16, default_mic: 'ハンド1', default_audio: '', default_lighting: '', default_note: '' },
        { song_id: 'S010', type: '曲', title: '2Time Klaxon', aliases: '', duration_sec: 200, intro_sec: 8, default_mic: 'ハンド1', default_audio: '', default_lighting: '', default_note: '' },
        { song_id: 'S011', type: '曲', title: 'Twinkle Illusion', aliases: 'トゥインクルイリュージョン', duration_sec: 215, intro_sec: 15, default_mic: 'ハンド1', default_audio: '', default_lighting: '', default_note: '' },
        { song_id: 'S012', type: '曲', title: 'いいにおいのゆめ', aliases: '', duration_sec: 220, intro_sec: 10, default_mic: 'ハンド1', default_audio: '', default_lighting: '', default_note: '' },
        { song_id: 'S013', type: '曲', title: 'わ•が•ま•ま☆updating', aliases: 'わ•が•ま•ま⭐︎updating', duration_sec: 205, intro_sec: 8, default_mic: 'ハンド1', default_audio: '', default_lighting: '', default_note: '' },
        { song_id: 'S014', type: '曲', title: 'Hello!! New World', aliases: '', duration_sec: 230, intro_sec: 14, default_mic: 'ハンド1', default_audio: '', default_lighting: '', default_note: '' },
        { song_id: 'S015', type: '曲', title: 'ライ麦の崖をとびこえて', aliases: '', duration_sec: 225, intro_sec: 12, default_mic: 'ハンド1', default_audio: '', default_lighting: '', default_note: '' },
        { song_id: 'S016', type: '曲', title: 'いちご水のめまい', aliases: '', duration_sec: 215, intro_sec: 10, default_mic: 'ハンド1', default_audio: '', default_lighting: '', default_note: '' }
      ];

      function buildInitialState() {
        const songMap = new Map(INITIAL_SONGS.map(s => [s.song_id, s]));
        const mkRow = (eventId, idx, songId, overrides = {}) => {
          const s = songId ? songMap.get(songId) : null;
          return {
            event_id: eventId,
            row_id: `R${String(idx).padStart(2, '0')}`,
            order_no: idx,
            song_id: s ? s.song_id : '',
            type: overrides.type || (s ? s.type : 'MC'),
            title: overrides.title !== undefined ? overrides.title : (s ? s.title : 'MC'),
            duration_sec: overrides.duration_sec !== undefined ? overrides.duration_sec : (s ? s.duration_sec : 60),
            track_no: overrides.track_no || '',
            cue: overrides.cue !== undefined ? overrides.cue : (s && s.type === 'SE' ? '板付き' : (s ? '続けて' : '')),
            audio_req: overrides.audio_req !== undefined ? overrides.audio_req : (s ? s.default_audio : ''),
            lighting_req: overrides.lighting_req !== undefined ? overrides.lighting_req : (s ? s.default_lighting : ''),
            intro_sec: overrides.intro_sec !== undefined ? overrides.intro_sec : (s ? s.intro_sec : ''),
            mic: overrides.mic !== undefined ? overrides.mic : (s ? s.default_mic : 'ハンド1'),
            internal_memo: overrides.internal_memo || '',
            locked: Boolean(overrides.locked)
          };
        };

        const events = [
          { event_id: 'EV_20260613_01', date: '2026-06-13', venue: '@Himono Dining かまり', event_name: 'おとなり', slot_sec: 1800, copied_from: '', revision: 1, updated_at: '2026-06-13T12:00:00+09:00' },
          { event_id: 'EV_20260314_02', date: '2026-03-14', venue: '', event_name: '和田輪生誕パーティ2026 愛してTONIGHT新体制お披露目スペシャル', slot_sec: 1500, copied_from: '', revision: 1, updated_at: '2026-03-14T18:00:00+09:00' },
          { event_id: 'EV_20260314_01', date: '2026-03-14', venue: '', event_name: 'Tribu presents resonance', slot_sec: 1500, copied_from: '', revision: 1, updated_at: '2026-03-14T12:00:00+09:00' },
          { event_id: 'EV_20240706_01', date: '2024-07-06', venue: 'SHIBUYA DESEO', event_name: 'ワンマンライブ「Lovely Nonfiction」', slot_sec: 4800, copied_from: '', revision: 1, updated_at: '2024-07-06T19:00:00+09:00' },
          { event_id: 'EV_20240511_01', date: '2024-05-11', venue: 'DESEO mini', event_name: '原宿眠眠主催 ねむいフェス', slot_sec: 1500, copied_from: '', revision: 1, updated_at: '2024-05-11T15:00:00+09:00' },
          { event_id: 'EV_20240319_01', date: '2024-03-19', venue: '新宿SAMURAI', event_name: '原宿眠眠 pre. ねむいフェスvol.12', slot_sec: 2400, copied_from: '', revision: 1, updated_at: '2024-03-19T19:00:00+09:00' }
        ];

        const rows = [
          // 2026-06-13 おとなり
          mkRow('EV_20260613_01', 1, 'SE01', { track_no: '01', locked: true }),
          mkRow('EV_20260613_01', 2, 'S003', { track_no: '02', locked: true }),
          mkRow('EV_20260613_01', 3, 'S008', { track_no: '03' }),
          mkRow('EV_20260613_01', 4, 'S011', { track_no: '04', internal_memo: '元表記: トゥインクルイリュージョン' }),
          mkRow('EV_20260613_01', 5, 'S005', { track_no: '05' }),
          mkRow('EV_20260613_01', 6, 'S007', { track_no: '06' }),
          mkRow('EV_20260613_01', 7, 'S004', { track_no: '07' }),
          mkRow('EV_20260613_01', 8, 'S016', { track_no: '08' }),

          // 2026-03-14 和田輪生誕
          mkRow('EV_20260314_02', 1, 'SE01'),
          mkRow('EV_20260314_02', 2, 'S003'),
          mkRow('EV_20260314_02', 3, 'S004'),
          mkRow('EV_20260314_02', 4, null, { type: 'MC', title: 'MC', duration_sec: 60 }),
          mkRow('EV_20260314_02', 5, 'S010'),
          mkRow('EV_20260314_02', 6, 'S016'),
          mkRow('EV_20260314_02', 7, 'S009'),
          mkRow('EV_20260314_02', 8, null, { type: 'MC', title: 'MC（告知）', duration_sec: 60 }),

          // 2026-03-14 Tribu presents resonance
          mkRow('EV_20260314_01', 1, 'SE01'),
          mkRow('EV_20260314_01', 2, 'S015'),
          mkRow('EV_20260314_01', 3, 'S012'),
          mkRow('EV_20260314_01', 4, 'S002'),
          mkRow('EV_20260314_01', 5, 'S013'),
          mkRow('EV_20260314_01', 6, 'S016'),
          mkRow('EV_20260314_01', 7, null, { type: 'MC', title: 'MC', duration_sec: 60 }),

          // 2024-07-06 ワンマン
          mkRow('EV_20240706_01', 1, 'SE01'),
          mkRow('EV_20240706_01', 2, 'S004'),
          mkRow('EV_20240706_01', 3, 'S012'),
          mkRow('EV_20240706_01', 4, 'S005'),
          mkRow('EV_20240706_01', 5, null, { type: 'MC', title: 'MC', duration_sec: 120 }),
          mkRow('EV_20240706_01', 6, 'S013', { internal_memo: '新曲' }),
          mkRow('EV_20240706_01', 7, 'S006'),
          mkRow('EV_20240706_01', 8, 'S001'),
          mkRow('EV_20240706_01', 9, 'S007'),
          mkRow('EV_20240706_01', 10, null, { type: 'その他', title: 'VTRのコーナー 〜答えてみんみんちゃん〜', duration_sec: 300, mic: '' }),
          mkRow('EV_20240706_01', 11, 'SE02'),
          mkRow('EV_20240706_01', 12, 'S011'),
          mkRow('EV_20240706_01', 13, 'S002'),
          mkRow('EV_20240706_01', 14, 'S010'),
          mkRow('EV_20240706_01', 15, 'S008'),
          mkRow('EV_20240706_01', 16, null, { type: 'MC', title: 'MC', duration_sec: 120 }),
          mkRow('EV_20240706_01', 17, 'S014', { internal_memo: '新曲' }),
          mkRow('EV_20240706_01', 18, 'S003'),
          mkRow('EV_20240706_01', 19, 'S009'),
          mkRow('EV_20240706_01', 20, 'S014', { type: 'EC', cue: 'アンコール', internal_memo: 'アンコール' }),

          // 2024-05-11 ねむいフェス
          mkRow('EV_20240511_01', 1, 'SE01'),
          mkRow('EV_20240511_01', 2, 'S002'),
          mkRow('EV_20240511_01', 3, 'S011'),
          mkRow('EV_20240511_01', 4, 'S008'),
          mkRow('EV_20240511_01', 5, 'S010'),
          mkRow('EV_20240511_01', 6, 'S007'),

          // 2024-03-19 ねむいフェスvol.12
          mkRow('EV_20240319_01', 1, 'S003', { internal_memo: 'O.A' }),
          mkRow('EV_20240319_01', 2, 'S002', { internal_memo: 'O.A' }),
          mkRow('EV_20240319_01', 3, null, { type: 'MC', title: 'MC', duration_sec: 90 }),
          mkRow('EV_20240319_01', 4, 'SE01'),
          mkRow('EV_20240319_01', 5, 'S006'),
          mkRow('EV_20240319_01', 6, 'S004'),
          mkRow('EV_20240319_01', 7, 'S005'),
          mkRow('EV_20240319_01', 8, null, { type: 'MC', title: 'MC', duration_sec: 90 }),
          mkRow('EV_20240319_01', 9, 'S008', { internal_memo: '新曲初披露' }),
          mkRow('EV_20240319_01', 10, null, { type: 'MC', title: 'MC', duration_sec: 60 }),
          mkRow('EV_20240319_01', 11, 'S009')
        ];

        return {
          artistName: '原宿眠眠',
          songs: INITIAL_SONGS.map(s => Object.assign({}, s)),
          events,
          rows,
          selectedEventId: events[0].event_id
        };
      }

      /* ============================================================
       * 2. 状態管理 & ユーティリティ
       * ============================================================ */
      function loadState(id) {
        try {
          const current=localStorage.getItem(draftKey(id));
          const raw=current??(!id?localStorage.getItem(legacyKey):null);
          if(!id)localSeen=current;
          if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed && Array.isArray(parsed.songs) && Array.isArray(parsed.events) && Array.isArray(parsed.rows)) {
              if ((parsed.sheet?.id || '') !== (id || '')) throw new Error('保存先が一致しません');
              if(!id&&current===null){
                // Copy and verify before changing keys. Leave the old key intact for recovery.
                try{
                  localStorage.setItem(STORAGE_KEY,raw);
                  if(localStorage.getItem(STORAGE_KEY)!==raw)throw Error();
                  localSeen=raw;
                }catch{migrationNotice='端末データの移行に失敗しました。JSONで退避し、空き容量を確認してください。';}
              }
              return parsed;
            }
            throw Error('形式不明');
          }
        } catch (e) {
          if(!id)migrationNotice='端末データを読み取れません。元の保存内容を保護しています。';
          console.error('Failed to load state:', e);
        }
        return id ? null : emptyData();
      }

      let lastLocalWrite = '', rowUndo, undoTimeout;
      let draftWriteFailed = false;
      let pdfFile, pdfRevision = 0;
      function persistState(changed = true) {
        if (changed) {
          clearRowUndo();
          resetOrderCheck();
          pdfRevision++;
          pdfFile=null;
          $('pdf-share').hidden=true;
        }
        try {
          if (changed && state.sheet) {
          state.sheet.dirty = true;
          state.sheet.draftSince ||= new Date().toISOString();
          state.sheet.draftEdited = new Date().toISOString();
        }
          if(!state.sheet&&(migrationNotice||localStorage.getItem(STORAGE_KEY)!==localSeen))throw Error('別タブで端末データが更新されました');
          const encoded=JSON.stringify(state);
          localStorage.setItem(draftKey(state.sheet?.id),encoded);
          if(!state.sheet){localSeen=encoded;if(changed){lastLocalWrite=clockHM(Date.now());queueLocalBackup();}}
          draftWriteFailed = false;
          if(changed&&!navigator.onLine&&localStorage.getItem(draftKey(state.sheet?.id))===encoded)observeOffline('edit');
          updateStorageLabel();
          return true;
        } catch (e) {
          draftWriteFailed = true;
          updateStorageLabel();
          console.error('Failed to save state:', e);
          alert(state.sheet?'端末に保存できませんでした。詳細モードのシート出力からデータを退避してください。':'端末に保存できませんでした。上部の準備状況からJSONを保存し、ほかのタブや端末の空き容量を確認してください。');
          return false;
        }
      }

      function escapeHtml(str) {
        return String(str === null || str === undefined ? '' : str)
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;')
          .replace(/'/g, '&#39;');
      }

      function formatSec(sec) {
        const n = Math.round(Number(sec) || 0);
        const sign = n < 0 ? '-' : '';
        const abs = Math.abs(n);
        const m = Math.floor(abs / 60);
        const s = abs % 60;
        return `${sign}${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
      }

      function parseTimeToSec(str) {
        const s = String(str || '').trim().replace(/：/g, ':');
        if (!s) return 0;
        if (s.includes(':')) {
          const parts = s.split(':').map(p => parseInt(p, 10) || 0);
          if (parts.length === 2) return Math.max(0, parts[0] * 60 + parts[1]);
          if (parts.length === 3) return Math.max(0, parts[0] * 3600 + parts[1] * 60 + parts[2]);
        }
        const num = parseInt(s, 10);
        return isNaN(num) ? 0 : Math.max(0, num);
      }

      let toastTimer = null;
      function showToast(msg) {
        const el = document.getElementById('toast');
        const txt = document.getElementById('toast-msg');
        txt.textContent = msg;
        el.classList.remove('translate-y-20', 'opacity-0');
        el.classList.add('translate-y-0', 'opacity-100');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
          el.classList.add('translate-y-20', 'opacity-0');
          el.classList.remove('translate-y-0', 'opacity-100');
        }, 2600);
      }

      let lastSheet;
      try { lastSheet = localStorage.getItem(ACTIVE_KEY); } catch {}
      let state = loadState(lastSheet) || loadState();
      let activeTab = 'editor';
      let activeExportTab = 'songs';
      let museMode = false;
      let orderMode = false;
      let orderDraft = null;
      let aiParsed = null;
      let aiProposals = [];
      let session = null;
      let busy = false;
      // In-flight status is transient. Only an unverified write survives a reload.
      let sheetPhase = '';
      const phaseMessages = {
        preparing:'保存前にGoogleシートの変更を確認しています…',
        saving:'Googleシートに保存しています…',
        checking:'送信済み・照合中です。再保存せずにお待ちください。'
      };
      let conflict = null;
      const expandedRowIds = new Set();
      const expandedMasterIds = new Set();
      const compactScreen = matchMedia('(max-width: 767px)');
      let manualLayout = false;
      let mobileEditorView = compactScreen.matches ? 'card' : 'table';
      let showDetailColsOnMobile = false;

      const uses = {production:'本番用',test:'テスト用',unset:'未設定',local:'端末保存'};
      const profileKey = id => 'backstage.profile.' + id;
      function sheetProfile(id) {
        if (!id) return {purpose:'local'};
        let saved;
        try { saved = JSON.parse(localStorage.getItem(profileKey(id))); } catch {}
        return {
          purpose:['production','test'].includes(saved?.purpose) ? saved.purpose : 'unset',
          artist:typeof saved?.artist === 'string' ? saved.artist.trim() : ''
        };
      }

      // Only seed the display name on first use. Do not infer write permissions from a filename.
      function restoreProfile(draft) {
        const sheet = draft.sheet;
        if (!sheet) return;
        const profile = sheetProfile(sheet.id);
        const legacy = sheet.name.replace(/[_＿\s-]*(セットリスト|セトリ|setlist|舞台裏).*$/i,'').trim() || sheet.name;
        const seed = legacy.replace(/[_＿\s-]+(?:Muse連携テスト|テスト用|本番用)$/i,'').trim() || legacy;
        const prior = draft.artistName;
        draft.artistName = profile.artist || (prior && prior !== legacy ? prior : seed);
      }

      function fillProfile() {
        $('profile-result').hidden = true;
        $('profile-artist').value = state.artistName || '';
        $('purpose-box').hidden = !state.sheet;
        $('sheet-purpose').value = state.sheet ? sheetProfile(state.sheet.id).purpose : 'unset';
        $('profile-notice').hidden = true;
      }

      function profileEdited() {
        $('profile-result').hidden = true;
        const changed = $('profile-artist').value.trim() !== state.artistName ||
          (state.sheet && $('sheet-purpose').value !== sheetProfile(state.sheet.id).purpose);
        $('profile-notice').hidden = !changed;
        $('btn-sheets-push').disabled = busy || !!changed;
      }

      // Use app dialogs so the choices remain visible in embedded browsers.
      async function ask(title,review,note,approve,destructive=false) {
        const dialog = $('action-guard');
        if (dialog.open) return false;
        dialog.toggleAttribute('data-delete',destructive);
        $('action-title').textContent = title;
        $('action-review').textContent = review;
        $('action-note').textContent = note;
        $('action-approve').textContent = approve || '';
        $('action-approve').hidden = !approve;
        $('action-cancel').textContent = approve ? 'キャンセル' : '閉じる';
        return await chooseDialog(dialog,'action-cancel','action-approve') === 'continue';
      }

      function purposeWarning(name,purpose) {
        const label = name.normalize('NFKC');
        const looksTest = /テスト|検証用|(?:^|[^a-z])(?:test|demo|sandbox)(?:[^a-z]|$)/i.test(label);
        const looksLive = /本番|(?:^|[^a-z])(?:prod|production)(?:[^a-z]|$)/i.test(label);
        if (purpose === 'test' && (looksLive || !looksTest))
          return 'ファイル名からテスト用と確認できません。設定用途は「テスト用」です。本番ファイルの場合は送信せず、用途を変更してください。';
        if (purpose === 'production' && looksTest)
          return 'ファイル名にテスト用の表記があります。設定用途は「本番用」です。保存先と用途を確認してください。';
        return '';
      }

      function profileResult(text,error=false) {
        const result = $('profile-result');
        result.textContent = text;
        result.dataset.error = String(error);
        result.hidden = false;
        showToast(text);
      }

      async function saveProfile(name,purpose) {
        if (busy || $('action-guard').open) return;
        const artist = name.trim();
        if (!artist) {
          renderAll();
          return profileResult('アーティスト名を入力してください。',true);
        }
        const id = state.sheet?.id;
        if (id) {
          const current = sheetProfile(id);
          if (current.purpose !== 'test' && purpose === 'test') {
            const approved = await ask('ファイル用途を変更します',
              '保存先　' + state.sheet.name + '\n現在の用途　' + uses[current.purpose] + '\n変更後　テスト用',
              (purposeWarning(state.sheet.name,purpose) || 'テスト用のファイルに公演を追加する場合は、送信前の確認が省略されます。') +
              ' この操作で公演データは変わりません。','テスト用に変更する');
            if (!approved || id !== state.sheet?.id || current.purpose !== sheetProfile(id).purpose) {
              fillProfile();
              refreshPanel();
              return profileResult(approved ? '他の画面で設定が変わりました。用途を確認してください。' :
                '設定変更をキャンセルしました。用途は「' + uses[sheetProfile(id).purpose] + '」のままです。',approved);
            }
          }
          try {
            localStorage.setItem(profileKey(id),JSON.stringify({artist,purpose}));
            const stored = sheetProfile(id);
            if (stored.artist !== artist || stored.purpose !== purpose) throw new Error();
          } catch {
            profileEdited();
            return profileResult('設定の保存を確認できません。ブラウザの空き容量とサイトデータの許可を確認してください。',true);
          }
        }
        const old = state.artistName;
        state.artistName = artist;
        if (!id && !persistState()) {
          state.artistName = old;
          fillProfile();
          return profileResult('端末に設定を保存できませんでした。',true);
        }
        fillProfile();
        renderAll();
        refreshPanel();
        profileResult('このブラウザに設定を保存しました。' + (id ? '用途は「' + uses[purpose] + '」です。' : ''));
      }

      function countCues(rows) {
        const counts = {song_count:0,ec_count:0,se_count:0,mc_count:0,other_count:0};
        for (const r of rows) {
          const key = {曲:'song_count',EC:'ec_count',SE:'se_count',MC:'mc_count'}[r.type] || 'other_count';
          counts[key]++;
        }
        return counts;
      }

      function cueSummary(rows) {
        const c = countCues(rows);
        return ['全' + rows.length + '行','通常楽曲' + c.song_count + '曲',c.ec_count && 'EC' + c.ec_count + '曲',
          c.se_count && 'SE' + c.se_count + '回',c.mc_count && 'MC' + c.mc_count + '回',
          c.other_count && 'その他' + c.other_count + '件'].filter(Boolean).join('・');
      }

      // Call before changing any event or persisting a draft. Closing the dialog cancels.
      function eventKey(ev) {
        return JSON.stringify([ev.date,ev.venue,ev.event_name].map(value =>
          String(value ?? '').normalize('NFKC').toLowerCase().trim().replace(/\s+/g,' ')));
      }

      async function allowEvent(candidate,current=null,expected=null){
        const key=eventKey(candidate),[date,venue,name]=JSON.parse(key);
        if(current&&eventKey(current)===key)return true;
        const matches=[];
        for(const ev of state.events){
          if(current===ev)continue;
          const [day,place,title]=JSON.parse(eventKey(ev));
          if(day!==date)continue;
          const same=eventKey(ev)===key,data=snapshot(state,ev.event_id);
          const diff=expected?orderDifference(expected,data):'';
          if(!same&&(!expected||(!venue||place!==venue)&&(!name||title!==name)))continue;
          matches.push({ev,data,diff,exact:!!(expected&&same&&!diff),same});
        }
        if(!matches.length)return true;
        matches.sort((a,b)=>Number(b.exact)-Number(a.exact)||Number(b.same)-Number(a.same));
        const dialog=$('duplicate-guard');
        if(dialog.open)return false;
        const exact=matches.some(x=>x.exact);
        $('duplicate-title').textContent=exact?'登録済みの公演と一致しました':'同じ公演の可能性があります';
        $('duplicate-info').textContent=[candidate.date,candidate.venue||'会場未設定',candidate.event_name].join(' ／ ');
        $('duplicate-reason').textContent='既存公演は保存せず確認できます。閉じると新規登録を中止します。';
        $('duplicate-continue').textContent=current?'別公演として変更を続ける':'別公演として新規登録';
        $('separate-label').hidden=!expected;
        $('separate-show').checked=false;
        $('duplicate-continue').disabled=!!expected;
        $('separate-show').onchange=()=>$('duplicate-continue').disabled=!$('separate-show').checked;
        $('duplicate-list').replaceChildren(...matches.map(({ev,data,diff,exact,same},index)=>{
          const entry=v36Node('section','');
          entry.append(v36Node('strong',exact?'公演情報・曲順・時間・Track 一致':same?'公演情報が一致':'類似公演'),
            v36Node('p',[ev.event_name,ev.venue,ev.event_id,'rev.'+ev.revision,setlistSummary(data)].join(' ／ ')));
          if(expected&&!exact)entry.append(v36Node('p',diff?'入力 → 既存　'+diff.split('\n').slice(0,3).join(' ／ '):'曲順・時間・Track 一致'));
          const view=v36Node('button','保存せず再確認する');
          view.type='button';view.onclick=()=>openStage(ev,true);entry.append(view);
          if(state.sheet){
            const receipt=v36Node('button','既存の提出ZIPを確認する');receipt.type='button';receipt.onclick=()=>openArchive(ev);entry.append(receipt);
          }
          const button=v36Node('button','既存公演を開く　'+ev.event_id);
          button.type='button';button.onclick=()=>dialog.close(String(index));entry.append(button);
          return entry;
        }));
        const base=JSON.stringify([state.sheet?.id,state.events,state.rows]);
        const choice=await chooseDialog(dialog,'duplicate-cancel','duplicate-continue');
        if(choice==='continue'&&(!expected||$('separate-show').checked)){
          if(externalChange||base!==JSON.stringify([state.sheet?.id,state.events,state.rows])){
            showToast('公演データが変わりました。もう一度比較してください。');return false;
          }
          return true;
        }
        if(matches[choice]){
          state.selectedEventId=matches[choice].ev.event_id;
          activeTab='editor';
          if(museMode)history.replaceState(null,'',location.pathname);
          closeSidebar();persistState(false);renderAll();window.scrollTo(0,0);
        }else if(current)renderEditor();
        return false;
      }

      function chooseDialog(dialog, cancel, proceed) {
        return new Promise(resolve=>{
          dialog.returnValue = '';
          $(cancel).onclick = () => dialog.close('cancel');
          $(proceed).onclick = () => dialog.close('continue');
          dialog.onclose = () => resolve(dialog.returnValue);
          dialog.showModal();
        });
      }

      function parsedIdentity(current) {
        return {
          date:aiParsed.date || current?.date || new Date().toLocaleDateString('sv-SE'),
          venue:aiParsed.venue || current?.venue || '',
          event_name:aiParsed.event_name || current?.event_name || '新規公演'
        };
      }

      const fieldNames = {
        aliases:'別名',type:'区分',title:'曲名・内容',duration_sec:'時間',intro_sec:'イントロ秒',
        default_mic:'標準マイク',default_note:'標準備考',default_audio:'音響初期値',default_lighting:'照明初期値',
        date:'日付',venue:'会場',event_name:'公演名',slot_sec:'持ち時間',copied_from:'コピー元',
        revision:'更新版',updated_at:'更新日時',order_no:'行順',song_id:'曲ID',track_no:'Track No',
        cue:'きっかけ',audio_req:'音響',lighting_req:'照明',mic:'マイク',internal_memo:'内部メモ',locked:'固定'
      };

      function changesForSave(remote, next, compareOnly=false) {
        // Compare the same typed columns on both sides; rows are scoped to their event.
        const from = tables(remote), to = tables(next);
        const editedShows = new Set();
        const details = [];
        function delta(i, key) {
          const map = rows => new Map(rows.slice(1).map(r=>[key(r),r]));
          const a = map(from[i]), b = map(to[i]);
          const d = {before:a.size,after:b.size,added:0,updated:0,deleted:0};
          const describe = (action,row) => {
            const prior = a.get(key(row));
            const fields = action === '更新' ? headers[i].filter((_,k)=>String(prior[k] ?? '') !== String(row[k] ?? '')) : [];
            if (compareOnly) action = {'削除':'端末のみ（シート未登録）','追加':'Googleシートのみ（端末に未反映）','更新':'端末とGoogleシートで内容が異なる'}[action];
            details.push([tabs[i],action,row[0],i === 2 ? '行 ' + row[2] + ' (' + row[1] + ')' : '',fields.map(f=>fieldNames[f] ? fieldNames[f]+' ('+f+')' : f).join(', ')].filter(Boolean).join('　'));
          };
          for (const [id,row] of b) {
            if (!a.has(id)) d.added++;
            else if (headers[i].some((_,k)=>String(a.get(id)[k] ?? '') !== String(row[k] ?? ''))) d.updated++;
            else continue;
            describe(a.has(id) ? '更新' : '追加',row);
            if (i) editedShows.add(row[0]);
          }
          for (const [id,row] of a) if (!b.has(id)) {
            d.deleted++;
            describe('削除',row);
            if (i) editedShows.add(row[0]);
          }
          return d;
        }
        const songs = delta(0,r=>r[0]);
        const events = delta(1,r=>r[0]);
        const rows = delta(2,r=>JSON.stringify([r[0],r[1]]));
        const totals = {songs,events,rows};
        if (compareOnly) {
          const comparison = Object.fromEntries(Object.entries(totals).map(([k,v])=>[k,{
            device:v.before,sheet:v.after,device_only:v.deleted,sheet_only:v.added,changed:v.updated
          }]));
          const text = Object.values(comparison).map((v,i)=>tabs[i]+'　端末のみ '+v.device_only+
            ' ／ シートのみ '+v.sheet_only+' ／ 内容違い '+v.changed).join('\n');
          return {totals:comparison,text,details,eventIds:[...editedShows]};
        }
        const previous = new Map(remote.events.map(ev=>[ev.event_id,ev]));
        const now = new Map(next.events.map(ev=>[ev.event_id,ev]));
        const list = Array.from(editedShows,id=>{
          const ev = now.get(id) || previous.get(id);
          return [!now.has(id) ? '削除' : !previous.has(id) ? '新規' : '更新',ev.date,ev.event_name,ev.venue,id].join('　');
        });
        const summary = (title,d) => title + '　追加 ' + d.added + ' ／ 更新 ' + d.updated + ' ／ 削除 ' + d.deleted +
          '　（' + d.before + ' → ' + d.after + '）';
        const text = [summary('公演',events),summary('明細',rows),summary('曲マスター',songs),'',...list].join('\n').trim();
        return {totals,text,details,eventIds:[...editedShows],needsReview:Object.values(totals).some(d=>d.updated || d.deleted)};
      }

      function deletionWarning(changes) {
        const removed = Object.values(changes.totals).map((g,i)=>g.deleted ? tabs[i]+' '+g.deleted+'件' : '').filter(Boolean);
        return removed.length ? 'Googleシートから削除予定　'+removed.join(' ／ ') : '';
      }

      // Check every ID against the pre-write baseline and the exact reviewed payload.
      // Only counts and field names can enter the receipt, never previous cell contents.
      function verifyWrite(before,planned,actual) {
        const observed=changesForSave(before,actual);
        const unintended=changesForSave(planned,actual,true);
        const source=tables(before), target=tables(planned), result=tables(actual);
        const groups=tabs.map((table,i)=>{
          const index=rows=>new Map(rows.slice(1).map(row=>[
            JSON.stringify(row.slice(0,i===2?2:1)), JSON.stringify(headers[i].map((_,c)=>String(row[c]??'')))
          ]));
          const old=index(source[i]), goal=index(target[i]), got=index(result[i]);
          let preserved=0, protectedCount=0, unexpected=0;
          for (const id of new Set([...old.keys(),...goal.keys(),...got.keys()])) {
            if (goal.get(id)!==got.get(id)) unexpected++;
            if (old.has(id) && old.get(id)===goal.get(id)) {
              protectedCount++;
              if (got.get(id)===old.get(id)) preserved++;
            }
          }
          return {table,before:old.size,unchanged_planned:protectedCount,preserved,unexpected};
        });
        const unexpected=groups.reduce((n,g)=>n+g.unexpected,0);
        const text=['保存前から維持するデータの確認',
          ...groups.map(g=>g.table+'　'+g.preserved+' / '+g.unchanged_planned+(g.table==='公演明細'?'行':'件')+'維持'),
          '予定外の変更 '+unexpected+'件　／　'+(unexpected?'要確認':'保存予定と一致')].join('\n');
        return {matched:unexpected===0,groups,unexpected,text,actual:observed.totals,
          planned:changesForSave(before,planned).totals,unexpected_details:unintended.details};
      }

      async function reviewDestination(remote,next,purpose,force,changes) {
        const kind = uses[purpose];
        $('save-title').textContent = kind + 'スプレッドシートへの保存';
        $('save-target').textContent = 'アーティスト　' + next.artistName + '\n保存先　' + remote.name;
        $('save-target').textContent += '\nファイル用途　' + kind + '　／　ID末尾 ' + state.sheet.id.slice(-8);
        const risk = purposeWarning(remote.name,purpose);
        $('target-warning').hidden = !risk;
        $('target-warning').textContent = risk;
        $('save-changes').textContent = ['Googleシートへの反映予定',changes.text,...changes.details].join('\n');
        $('delete-warning').textContent=deletionWarning(changes);
        $('delete-warning').hidden=!$('delete-warning').textContent;
        $('save-warning').textContent = (force ? '競合したシートの3タブを上書きします。' : '') +
          (purpose === 'unset' ? '用途が未設定です。保存先を確認してください。用途は「シート連携」で設定できます。' :
          '保存先と変更内容を確認してください。更新にはリビジョンのみの変更も含みます。');
        $('save-approve').textContent = purpose === 'production' ? '本番に保存する' : 'このシートに保存する';
        return await chooseDialog($('save-guard'),'save-cancel','save-approve') === 'continue';
      }


      function getCurrentEvent() {
        let ev = state.events.find(e => e.event_id === state.selectedEventId);
        if (!ev && state.events.length > 0) {
          ev = state.events[0];
          state.selectedEventId = ev.event_id;
        }
        return ev || null;
      }

      function getEventRows(eventId) {
        return state.rows
          .filter(r => r.event_id === eventId)
          .sort((a, b) => (a.order_no || 0) - (b.order_no || 0));
      }

      function normalizeRowOrders(eventId) {
        const rows = getEventRows(eventId);
        rows.forEach((r, idx) => {
          r.order_no = idx + 1;
        });
      }

      /* ============================================================
       * 3. レンダリング関数群
       * ============================================================ */
      function renderSongDatalist() {
        const dl = document.getElementById('song-title-datalist');
        dl.innerHTML = state.songs.map(s => `<option value="${escapeHtml(s.title)}">${escapeHtml(s.song_id)} (${formatSec(s.duration_sec)})</option>`).join('');
      }

      function renderTabs() {
        workspaceView();
        if(activeTab==='ai-paste'&&inPlanner())planMode(true);
        document.querySelectorAll('.nav-tab').forEach(btn => {
          const isActive = btn.dataset.tab === activeTab;
          if (isActive) btn.setAttribute('aria-current','page');
          else btn.removeAttribute('aria-current');
          if (btn.dataset.navStyle === 'mobile') {
            btn.className = 'nav-tab flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition-colors ' +
              (isActive ? 'text-indigo-600 bg-indigo-50/60' : 'text-slate-500 hover:text-slate-800');
          } else {
            btn.className = 'nav-tab px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap transition-colors ' +
              (isActive ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100');
          }
        });
        document.querySelectorAll('.tab-panel').forEach(sec => {
          sec.classList.toggle('hidden', sec.id !== `tab-${activeTab}`);
        });
      }

      // Local search only. Never infer which shows changed from the sheet-wide dirty flag.
      let historySource, historyBase;
      const searchText=value=>String(value??'').normalize('NFKC').toLowerCase();
      // Keep recent searches in the current tab and separate between sheets and demos.
      const recentKey=()=>'backstage.recent.'+(state.sheet?.id||(state.demo?'demo':'local'));
      function recentQueries(){
        try{
          const items=JSON.parse(sessionStorage.getItem(recentKey())||'[]');
          return items.filter(t=>typeof t==='string'&&t.length<=120).slice(0,5);
        }catch{return [];}
      }
      function refreshHints(){
        const seen=new Set(),options=[];
        for (const [label,items] of [['最近の検索',recentQueries()],['会場',state.events.map(e=>e.venue)],
            ['曲名',state.rows.filter(r=>r.type==='曲'||r.type==='EC').map(r=>r.title)]]){
          for(const text of items)if(text&&!seen.has(searchText(text))){
            seen.add(searchText(text));options.push(new Option(label,text));
          }
        }
        $('event-hints').replaceChildren(...options);
        $('clear-recent').hidden=!recentQueries().length;
      }
      function keepQuery(){
        const term=$('event-query').value.trim();
        if(!term||!$('event-list').querySelector('button'))return;
        try{sessionStorage.setItem(recentKey(),JSON.stringify([term,...recentQueries().filter(t=>searchText(t)!==searchText(term))].slice(0,5)));}catch{}
        refreshHints();
      }
      $('event-query').addEventListener('change',keepQuery);
      $('event-query').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing)keepQuery();});
      $('clear-recent').onclick=()=>{try{sessionStorage.removeItem(recentKey());}catch{} refreshHints();};
      function clearFilters(){
        $('event-period').value='';
        $('event-query').value=$('event-slot').value='';
        $('event-order').value='desc';
        $('event-drafts').checked=false;
      }
      for(const key of ['event-query','event-period','event-slot','event-order','event-drafts']){
        $(key).addEventListener(key==='event-query'?'input':'change',()=>{
          renderSidebar();$('event-list').scrollTop=0;
        });
      }
      $('event-clear').onclick=()=>{clearFilters();renderSidebar();$('event-query').focus();};
      function rememberHistoryBase(source){
        historyBase={id:state.sheet.id,hash:state.sheet.hash,data:structuredClone({
          events:source.events,rows:source.rows,songs:source.songs
        })};
      }
      function renderSidebar() {
        const list = document.getElementById('event-list');
        const s=state.sheet, source=recentKey();
        if(source!==historySource){clearFilters();historySource=source;historyBase=null;}
        if(s&&!s.dirty&&!s.pendingCheck&&historyBase?.hash!==s.hash)rememberHistoryBase(state);
        const slots=$('event-slot'),old=slots.value,order=$('event-order').value;
        const times=[...new Set(state.events.map(e=>Number(e.slot_sec)).filter(n=>n>0))].sort((a,b)=>a-b);
        if(slots.dataset.times!==times.join(',')){
          slots.dataset.times=times.join(',');
          slots.replaceChildren(new Option('全時間',''),...times.map(n=>new Option(n%60?formatSec(n):n/60+'分',n)));
          slots.value=times.includes(Number(old))?old:'';
        }
        refreshHints();
        const period=$('event-period').value;
        const now=new Date(),today=now.toLocaleDateString('sv-SE');
        const month=period==='last'?new Date(now.getFullYear(),now.getMonth()-1,1).toLocaleDateString('sv-SE').slice(0,7):today.slice(0,7);
        const terms=searchText($('event-query').value).trim().split(/\s+/).filter(Boolean);
        const drafts=$('event-drafts');
        drafts.disabled=!s;
        const unknown=drafts.checked&&s?.dirty&&(s.pendingCheck||historyBase?.hash!==s.hash||conflict);
        const edited=drafts.checked&&s?.dirty&&!unknown?new Set(changesForSave(historyBase.data,state,true).eventIds):null;
        const titleIndex=new Map();
        if(terms.length)for(const r of state.rows){
          if(!titleIndex.has(r.event_id))titleIndex.set(r.event_id,[]);
          titleIndex.get(r.event_id).push(r.title);
        }
        const sorted=state.events.filter(ev=>{
          if(period&&(period==='future'?(!ev.date||ev.date<today):!ev.date?.startsWith(month)))return false;
          if(drafts.checked&&!edited?.has(ev.event_id))return false;
          if(slots.value&&Number(slots.value)!==Number(ev.slot_sec))return false;
          if(!terms.length)return true;
          const date=ev.date||'',titles=titleIndex.get(ev.event_id)||[];
          const haystack=searchText([ev.event_name,ev.venue,date,date.replaceAll('-','/'),date.replace('-','年').replace('-','月')+'日',date.replace(/-0?([0-9]{1,2})-0?([0-9]{1,2})$/,'年$1月$2日'),ev.event_id,...titles].join(' '));
          return terms.every(term=>haystack.includes(term));
        }).sort((a,b)=>(order==='asc'?1:-1)*String(a.date||'').localeCompare(String(b.date||'')));
        $('event-count').textContent=unknown?'判定待ち':sorted.length+' / '+state.events.length+'件';
        $('event-clear').hidden=!(terms.length||period||slots.value||drafts.checked||order==='asc');
        if(!sorted.length){
          list.textContent=unknown?(conflict?'競合内容を確認してください。':'未同期の対象を確認するには、進行表で「シートと照合」を実行してください。'):
            drafts.checked?'条件に合う未同期公演はありません。':'条件に合う公演はありません。';
          return;
        }
        list.innerHTML = sorted.map(ev => {
          const isSelected = ev.event_id === state.selectedEventId;
          const rows = getEventRows(ev.event_id);
          const total = rows.reduce((a, r) => a + (Number(r.duration_sec) || 0), 0);
          return `
            <button
              data-select-event="${escapeHtml(ev.event_id)}" aria-current="${isSelected}"
              class="w-full text-left p-2.5 rounded-xl border transition-all ${isSelected ? 'bg-indigo-50 border-indigo-300 shadow-sm' : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50'}"
            >
              <div class="flex items-center justify-between gap-1 text-[11px] font-mono">
                <span class="${isSelected ? 'text-indigo-700 font-bold' : 'text-slate-500'}">${escapeHtml(ev.date || '日付未設定')}</span>
                <span class="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">${formatSec(total)} / ${formatSec(ev.slot_sec)}</span>
              </div>
              <div class="text-xs font-bold text-slate-900 mt-1 line-clamp-2">${escapeHtml(ev.event_name || '（無題の公演）')}</div>
              <div class="text-[11px] text-slate-500 mt-0.5 truncate">${escapeHtml(ev.venue || '会場未設定')} · ${rows.length}行</div>
            </button>
          `;
        }).join('');
      }

      // Sheet order_no includes every row. Display numbers count songs only.
      function runningOrderLabels(rows) {
        let songNo = 0;
        return rows.map(({type}) => type === '曲' ? String(++songNo) :
          ['MC', 'SE', 'EC'].includes(type) ? type : 'その他');
      }

      function renderSummaryAndBar(ev, rows, labels, doc=document) {
        const $=id=>doc.getElementById(id);
        $('sum-counts').textContent = cueSummary(rows);
        const total = rows.reduce((a, r) => a + (Number(r.duration_sec) || 0), 0);
        const slot = Number(ev.slot_sec) || 0;
        const diff = slot - total;

        doc.getElementById('sum-total').textContent = formatSec(total);
        doc.getElementById('sum-slot').textContent = formatSec(slot);

        const diffLabel = doc.getElementById('sum-diff-label');
        const diffVal = doc.getElementById('sum-diff');
        if (diff >= 0) {
          diffLabel.textContent = '余裕時間';
          diffVal.textContent = formatSec(diff);
          diffVal.className = 'text-xl font-bold font-mono text-emerald-600';
        } else {
          diffLabel.textContent = '超過時間';
          diffVal.textContent = `+${formatSec(Math.abs(diff))}`;
          diffVal.className = 'text-xl font-bold font-mono text-rose-600';
        }

        if (doc === document) {
          $('live-time').textContent = (diff < 0 ? '超過 ' : '余裕 ') + formatSec(Math.abs(diff));
          $('live-time').dataset.over = String(diff < 0);
        }
        // 帯グラフ描画
        const bar = doc.getElementById('timeline-bar');
        const denom = Math.max(slot, total, 1);
        const colorMap = {
          '曲': 'bg-indigo-500',
          'SE': 'bg-amber-400',
          'MC': 'bg-emerald-400',
          'EC': 'bg-rose-500',
          'その他': 'bg-slate-400'
        };
        // Reserve the unused slot even when a short MC needs more room for its label.
        bar.style.setProperty('--remaining', (Math.max(0, slot - total) / denom * 100) + '%');
        bar.innerHTML = rows.map((r, idx) => {
          const sec = Number(r.duration_sec) || 0;
          if (sec <= 0) return '';
          const pct = (sec / denom) * 100;
          const type = Object.hasOwn(colorMap, r.type) ? r.type : 'その他';
          const label = labels[idx];
          const title = type==='SE' ? escapeHtml(materialTitle(r)) : r.title === type ? '' : escapeHtml(r.title);
          const description = [label, title, formatSec(sec), r.track_no?'Track '+escapeHtml(r.track_no):''].filter(Boolean).join('　');
          const cls = colorMap[type] + (type === '曲' ? '' : ' bar-special') + (type === 'その他' ? ' bar-special-other' : '');
          return `<div role="listitem" aria-label="${description}" class="${cls} h-full border-r border-white/50 flex items-center justify-center text-[10px] font-semibold text-white overflow-hidden whitespace-nowrap" style="width:${pct.toFixed(2)}%" title="${description}"><span class="bar-number">${label}</span>${title ? '<span class="bar-title">' + title + '</span>' : ''}</div>`;
        }).join('');

        // バリデーションチェック
        const warnings = [];
        const missingDuration = rows.filter(r => !Number(r.duration_sec) || Number(r.duration_sec) <= 0);
        if (missingDuration.length > 0) {
          warnings.push(`尺が未入力（0秒）の行があります：${missingDuration.map(r => r.title || `行${r.order_no}`).join('、')}`);
        }
        const missingTitle = rows.filter(r => !String(r.title || '').trim());
        if (missingTitle.length > 0) {
          warnings.push(`曲名が空の行が ${missingTitle.length} 件あります。`);
        }
        if (diff < 0) {
          warnings.push(`持ち時間を ${formatSec(Math.abs(diff))} 超過しています（曲は自動削除しません）。`);
        }

        const banner = doc.getElementById('validation-banner');
        if (warnings.length > 0) {
          banner.classList.remove('hidden');
          banner.innerHTML = warnings.map(w => `<div>⚠ ${escapeHtml(w)}</div>`).join('');
        } else {
          banner.classList.add('hidden');
          banner.innerHTML = '';
        }
      }

      // Material identity and playback numbers are separate from order_no and song numbering.
      function materialTitle(r) {
        if (r.type!=='SE') return r.title;
        const id=r.song_id || r.song?.song_id || '';
        const name=(r.title || '').trim();
        if (!id) return name && name!=='SE' ? name : '素材未設定';
        return name && name!=='SE' && name!==id ? id+'（'+name+'）' : id;
      }
      const usesTrack=r=>['曲','SE','EC'].includes(r.type);
      const trackKey=n=>String(n??'').normalize('NFKC').trim().replace(/^0+(?=\d)/,'').toUpperCase();
      // A shared number is intentional only when every cue has the same known asset.
      function trackAnalysis(rows) {
        const byNumber=new Map(),conflicts=[],reuse=[];
        let targets=0,assigned=0;
        rows.forEach((r,i)=>{
          const key=trackKey(r.track_no);
          if (usesTrack(r)) {targets++; if (key) assigned++;}
          if (!key) return;
          if (!byNumber.has(key)) byNumber.set(key,[]);
          byNumber.get(key).push({r,id:r.song_id||r.song?.song_id,no:r.order_no??i+1});
        });
        for (const group of byNumber.values()) {
          if (group.length<2) continue;
          const first=group[0];
          if (first.id && group.every(x=>x.id===first.id)) {
            reuse.push('同素材の再使用 '+first.r.track_no+'（'+group.map(x=>x.no+'行').join('・')+'）');
          } else {
            conflicts.push('Track '+first.r.track_no+'　異なる素材の重複注意\n'+group.map(({r,no,id})=>
              no+'行目　'+r.type+'　'+(r.title||'名称なし')+'（'+(id||'ID未設定')+'）　Track '+r.track_no).join('\n'));
          }
        }
        return {targets,assigned,missing:targets-assigned,distinct:new Set(rows.filter(usesTrack).map(r=>trackKey(r.track_no)).filter(Boolean)).size,conflicts,reuse};
      }
      function trackSummary(rows) {
        const a=trackAnalysis(rows);
        return ['Track No 設定済み '+a.assigned+' / '+a.targets+'行','未設定 '+a.missing+'行',
          '番号 '+a.distinct+'種類',...a.reuse,...a.conflicts].join('　');
      }
      async function approveTracks(events,operation) {
        const warnings=events.flatMap(ev=>{
          const conflicts=trackAnalysis(getEventRows(ev.event_id)).conflicts;
          return conflicts.length?[ev.date+'　'+ev.event_name,...conflicts]:[];
        });
        if (!warnings.length) return true;
        const dialog=$('action-guard');
        dialog.classList.add('track-risk');
        try {
          return await ask('異なる音源に同じTrack Noがあります',warnings.join('\n'),
            '音源を確認してください。中止して番号を直すか、意図した割り当ての場合のみ今回の'+operation+'を許可してください。',
            '重複を確認して'+operation+'へ進む');
        } finally {dialog.classList.remove('track-risk');}
      }
      const optionIds=['first','digits','se','ec','keep','reuse'];
      function trackOptions(values) {
        const current={};
        for (const key of optionIds) {
          const el=$('track-'+key),prop=el.type==='checkbox'?'checked':'value';
          if (values && typeof values[key]===typeof el[prop]) el[prop]=values[key];
          current[key]=el[prop];
        }
        return current;
      }
      function trackPrefsKey(ev) {
        return 'backstage.track.v20.'+JSON.stringify([state.sheet?.id||'',ev.event_id]);
      }
      function readTracks(ev) {
        try {return JSON.parse(localStorage.getItem(trackPrefsKey(ev)))||{};} catch {return {};}
      }
      function storeTracks(ev,prefs) {
        try {localStorage.setItem(trackPrefsKey(ev),JSON.stringify(prefs));return true;}
        catch {return false;}
      }
      // Undo changes only Track No and requires the exact same row identities and assignment.
      function trackSnapshot(rows) {
        return rows.map(r=>[r.row_id,r.type,r.song_id||'',r.track_no||'']);
      }
      function undoAvailable(rows,undo) {
        return Array.isArray(undo?.before) && undo.before.length===rows.length &&
          JSON.stringify(undo.after)===JSON.stringify(trackSnapshot(rows)) &&
          undo.before.every((r,i)=>Array.isArray(r) && typeof r[3]==='string' && r[0]===rows[i].row_id);
      }
      function annotateRows(rows,...roots) {
        for (const root of roots) root.querySelectorAll('[data-row-id]').forEach((el,i)=>{
          const row=rows[i], name=(i+1)+'行目 '+(row.type==='EC'?'EC ':'')+(materialTitle(row)||row.type);
          const track=el.querySelector('[data-field=track_no]');
          track?.setAttribute('aria-label',name+' のTrack No');
          for (const btn of el.querySelectorAll('button')) {
            const action=btn.dataset.move;
            if (btn.hasAttribute('data-toggle-detail')) {
              const opened=expandedRowIds.has(row.row_id);
              const caption=btn.querySelector('.truncate');
              caption.textContent='詳細　'+caption.textContent.trim().replace(/^詳細：/,'');
              btn.setAttribute('aria-expanded',String(opened));
              btn.setAttribute('aria-label',name+' の詳細を'+(opened?'閉じる':'開く'));
            } else if (action || btn.hasAttribute('data-delete-row')) {
              btn.setAttribute('aria-label',name+' を'+(action?(action==='up'?'上':'下')+'へ移動':'削除'));
            }
          }
          if (row.type==='SE') {
            const box=el.querySelector('[data-field=title]').closest('.full-title');
            const hint=document.createElement('small');
            hint.textContent='素材　'+materialTitle(row);
            box.insertBefore(hint,box.lastChild);
          }
        });
      }
      function numberTracks(rows) {
        const start=$('track-first').valueAsNumber, digits=Number($('track-digits').value);
        if (!Number.isInteger(start) || start<1 || start>9999) throw new Error('開始番号は1〜9999の整数で指定してください。');
        const target=r=>r.type==='曲' || (r.type==='EC' && $('track-ec').checked) || (r.type==='SE' && $('track-se').checked);
        const keep=r=>!target(r) || ($('track-keep').checked && trackKey(r.track_no));
        const used=new Set(),byId=new Map();
        for (const r of rows.filter(keep)) {
          if (!trackKey(r.track_no)) continue;
          used.add(trackKey(r.track_no));
          if (target(r) && r.song_id && !byId.has(r.song_id)) byId.set(r.song_id,r.track_no);
        }
        let num=start;
        return rows.map(r=>{
          if (keep(r)) return r;
          let track=r.song_id && $('track-reuse').checked && byId.get(r.song_id);
          if (!track) {
            while (used.has(String(num))) num++;
            track=String(num++).padStart(digits,'0');
            used.add(trackKey(track));
            if (r.song_id) byId.set(r.song_id,track);
          }
          return {...r,track_no:track};
        });
      }
      $('track-open').onclick=()=>{
        const ev=getCurrentEvent(),rows=getEventRows(ev.event_id),dialog=$('track-dialog');
        const key=draftKey(state.sheet?.id),saved=localStorage.getItem(key),base=JSON.stringify(rows);
        const prefs=readTracks(ev),form=$('track-options'),apply=$('track-apply');
        const notice=$('track-origin');
        const reset=()=>{
          form.reset();
          notice.textContent='標準設定を表示中です。反映するまで前回の設定は変わりません。';
        };
        function restore(){
          reset();
          if (prefs.options) {
            trackOptions(prefs.options);
            notice.textContent=prefs.undone?'番号は採番前に戻りました。前回反映した設定を保持しています。':'この公演で前回反映した設定を使用中です。';
          } else notice.textContent='標準設定を使用中です。反映した設定を公演別にこの端末に記録します。';
        }
        form.onsubmit=e=>e.preventDefault();
        $('track-default').onclick=()=>{reset();preview();};
        $('track-previous').disabled=!prefs.options;
        $('track-previous').onclick=()=>{restore();preview();};
        $('track-undo').disabled=!undoAvailable(rows,prefs.undo);
        $('track-undo').onclick=()=>commit(rows.map((r,i)=>({...r,track_no:prefs.undo.before[i][3]})),true);
        function describe(plan) {
          const changes=plan.filter((r,i)=>r.track_no!==rows[i].track_no).length;
          const lines=plan.map((r,i)=>[i+1+'行',materialTitle(r)||r.type,
            (rows[i].track_no||'—')+(r.track_no===rows[i].track_no?'':' → '+(r.track_no||'未設定'))].join('　'));
          return [ev.event_name,trackSummary(plan),changes+'行を変更',...lines].join('\n');
        }
        async function commit(plan,undo) {
          const options=trackOptions();
          if (!await ask(undo?'直前の採番を取り消しますか？':'Track Noを反映しますか？',describe(plan),
            undo?'番号だけを戻し、前回反映した設定は保持します。Googleには送信しません。':'この公演の端末データだけを変更します。Googleには送信しません。',undo?'採番前の番号に戻す':'Track Noを反映')) return;
          if (!dialog.open || busy || externalChange || state.selectedEventId!==ev.event_id ||
              key!==draftKey(state.sheet?.id) || localStorage.getItem(key)!==saved ||
              JSON.stringify(getEventRows(ev.event_id))!==base || JSON.stringify(trackOptions())!==JSON.stringify(options)) {
            dialog.close();showToast('データが変わりました。採番を確認し直してください。');return;
          }
          const original=state;
          const tracks=new Map(plan.map(r=>[r.row_id,r.track_no]));
          state={...state,sheet:state.sheet && {...state.sheet},rows:state.rows.map(r=>
            r.event_id===ev.event_id && tracks.has(r.row_id)?{...r,track_no:tracks.get(r.row_id)}:r)};
          if (!persistState()) {state=original;return;}
          const stored=storeTracks(ev,undo?{options:prefs.options,undone:true}:{options,undo:{
            before:trackSnapshot(rows),after:trackSnapshot(plan)}});
          dialog.close();renderAll();
          showToast(!stored?'番号を反映しましたが採番設定を記録できませんでした':undo?'採番前の番号に戻しました。設定は保持しています':'Track Noを端末に反映しました');
        }
        function preview() {
          apply.disabled=true;
          apply.onclick=null;
          try {
            const plan=numberTracks(rows);
            $('track-preview').textContent=describe(plan);
            $('track-preview').dataset.risk=String(!!trackAnalysis(plan).conflicts.length);
            apply.disabled=!plan.some((r,i)=>r.track_no!==rows[i].track_no);
            apply.onclick=()=>commit(plan,false);
          } catch(e){$('track-preview').textContent=e.message;}
        }
        form.oninput=()=>{notice.textContent='設定を編集中です。変更する行を確認してください。';preview();};
        restore();preview();dialog.showModal();
      };
      function editorTitleAttrs(row) {
        // The type badge already names a default MC or SE. Preserve the stored title.
        const same = row.type !== '曲' && row.title === row.type;
        const hint = row.type === 'MC' ? '内容（任意）' : same ? '名称（任意）' : '曲名を入力 / 選択';
        return `value="${same ? '' : escapeHtml(row.title)}" placeholder="${hint}" aria-label="${row.type === 'MC' ? 'MCの内容' : '曲名・名称'}"`;
      }

      function editorTypePicker(row, badge, card) {
        const types = ['曲','SE','MC','EC','その他'];
        const type = types.includes(row.type) ? row.type : 'その他';
        const options = types.map(t => `<option value="${t}" ${t === type ? 'selected' : ''}>${t}</option>`).join('');
        const select = `<select data-field="type" aria-label="区分を変更（現在は${type}）">${options}</select>`;
        // In cards the badge is itself the selector. In the table the badge stays in the fixed column.
        const caption = type === '曲' ? '曲' : card ? badge : '変更';
        return `<label class="type-picker" title="区分を変更">${caption}${select}</label>`;
      }

      function renderEditor(ev=getCurrentEvent(),doc=document) {
        const $=id=>doc.getElementById(id);
        if (doc===document) {resetRowGestures();resetOrderCheck();refreshClockLink(ev);checkRowUndo();}
        $('btn-copy-setlist').disabled = $('btn-copy-json').disabled = $('btn-report-check').disabled = !ev;
        if (!ev) return;

        doc.getElementById('ed-event-id').textContent = ev.event_id;
        doc.getElementById('ed-revision').textContent = `rev.${ev.revision || 1}`;
        doc.getElementById('ed-copied-from').textContent = ev.copied_from ? `複製元: ${ev.copied_from}` : '';
        doc.getElementById('ed-date').value = ev.date || '';
        doc.getElementById('ed-venue').value = ev.venue || '';
        doc.getElementById('ed-name').value = ev.event_name || '';
        for (const id of ['ed-name','ed-venue']) {
          const input=$(id);
          input.nextElementSibling.textContent=input.value;
        }
        doc.getElementById('ed-slot').value = formatSec(ev.slot_sec);

        // スマホ用1行サマリー更新
        const mTitle = doc.getElementById('ed-mobile-title');
        const mMeta = doc.getElementById('ed-mobile-meta');
        if (mTitle) mTitle.textContent = ev.event_name || '（無題の公演）';
        if (mMeta) mMeta.textContent = [ev.date || '日付未定',ev.venue || '会場未定'].join('　');

        const rows = getEventRows(ev.event_id);
        const labels = runningOrderLabels(rows);
        const tracks=trackAnalysis(rows);
        $('track-summary').dataset.status=tracks.conflicts.length?'conflict':tracks.missing?'missing':'ok';
        $('track-summary').textContent=trackSummary(rows);
        $('track-compact').textContent=tracks.targets ? tracks.assigned+' / '+tracks.targets+' 設定済み' : '';
        $('track-compact').title=trackSummary(rows);
        $('track-short').textContent=tracks.targets ? '採番 '+tracks.assigned+'/'+tracks.targets : '採番';
        $('track-open').disabled=!rows.some(usesTrack);
        renderSummaryAndBar(ev, rows, labels,doc);
        const badges = labels.map(label => `<span class="row-label" data-label="${label}">${label}</span>`);
        const tbody = doc.getElementById('editor-tbody');
        const mobileList = doc.getElementById('editor-mobile-list');

        if (rows.length === 0) {
          tbody.innerHTML = `<tr><td colspan="12" class="py-8 text-center text-sm text-slate-400">進行表が空です。「＋ 曲」などから行を追加してください。</td></tr>`;
          mobileList.innerHTML = `<div class="py-8 px-4 text-center text-xs text-slate-400">進行表が空です。上の「＋ 曲」などから行を追加してください。</div>`;
          return;
        }

        tbody.innerHTML = rows.map((r, idx) => `
          <tr class="hover:bg-slate-50/70 transition-colors ${r.locked ? 'bg-indigo-50/30' : 'bg-white'}" data-row-id="${escapeHtml(r.row_id)}">
            <td class="sticky-col ${r.locked ? 'bg-indigo-50' : 'bg-white'} py-1.5 px-1.5">
              <div class="flex items-center gap-1">
                <div class="flex flex-col items-center shrink-0">
                  <button data-move="up" ${idx === 0 ? 'disabled' : ''} class="text-[9px] leading-none px-1 py-0.5 rounded hover:bg-slate-200 disabled:opacity-25 text-slate-500" title="上へ">▲</button>
                  ${badges[idx]}
                  <button data-move="down" ${idx === rows.length - 1 ? 'disabled' : ''} class="text-[9px] leading-none px-1 py-0.5 rounded hover:bg-slate-200 disabled:opacity-25 text-slate-500" title="下へ">▼</button>
                </div>
                <input type="text" list="song-title-datalist" data-field="title" ${editorTitleAttrs(r)} class="excel-input font-semibold text-slate-900 text-xs sm:text-sm min-w-[120px]" />
              </div>
            </td>
            <td class="py-1.5 px-1">
              <input type="text" data-field="duration_sec" value="${formatSec(r.duration_sec)}" class="excel-input font-mono text-right text-xs sm:text-sm" />
            </td>
            <td class="py-1.5 px-1">
              ${editorTypePicker(r, badges[idx], false)}
            </td>
            <td class="col-detail py-1.5 px-1 text-center">
              <label class="row-lock"><input type="checkbox" data-field="locked" aria-label="この行を固定" ${r.locked ? 'checked' : ''} class="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer" /></label>
            </td>
            <td class="col-detail py-1.5 px-1">
              <input type="text" data-field="track_no" value="${escapeHtml(r.track_no)}" placeholder="未設定" class="excel-input font-mono text-center text-xs" />
            </td>
            <td class="col-detail py-1.5 px-1">
              <input type="text" data-field="cue" value="${escapeHtml(r.cue)}" placeholder="続けて" class="excel-input text-xs sm:text-sm" />
            </td>
            <td class="col-detail py-1.5 px-1">
              <input type="text" data-field="audio_req" value="${escapeHtml(r.audio_req)}" placeholder="—" class="excel-input text-xs sm:text-sm" />
            </td>
            <td class="col-detail py-1.5 px-1">
              <input type="text" data-field="lighting_req" value="${escapeHtml(r.lighting_req)}" placeholder="—" class="excel-input text-xs sm:text-sm" />
            </td>
            <td class="col-detail py-1.5 px-1">
              <input type="number" min="0" data-field="intro_sec" value="${r.intro_sec === '' || r.intro_sec === null || r.intro_sec === undefined ? '' : escapeHtml(r.intro_sec)}" placeholder="秒" class="excel-input font-mono text-right text-xs text-slate-500" />
            </td>
            <td class="col-detail py-1.5 px-1">
              <input type="text" data-field="mic" value="${escapeHtml(r.mic)}" placeholder="ハンド1" class="excel-input text-xs text-slate-600" />
            </td>
            <td class="col-detail py-1.5 px-1 bg-amber-50/40">
              <input type="text" data-field="internal_memo" value="${escapeHtml(r.internal_memo)}" placeholder="配布外" aria-label="今回のメモ（配布表に非表示）" class="excel-input text-xs text-amber-900" />
            </td>
            <td class="py-1.5 px-1 text-center">
              <button data-delete-row="${escapeHtml(r.row_id)}" class="p-1 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors" title="行を削除">✕</button>
            </td>
          </tr>
        `).join('');

        // カード描画
        mobileList.innerHTML = rows.map((r, idx) => {
          const isOpen = expandedRowIds.has(r.row_id);
          const hasDetails = Boolean(r.track_no || r.cue || r.audio_req || r.lighting_req || r.internal_memo);
          return `
            <div class="p-3 space-y-2.5 ${r.locked ? 'bg-indigo-50/40' : 'bg-white'}" data-row-id="${escapeHtml(r.row_id)}">
              <!-- 上段：順番・移動・固定・削除 -->
              <div class="flex items-center justify-between gap-2">
                <div class="flex items-center gap-1.5">
                  ${r.type === '曲' ? badges[idx] : ''}
                  ${editorTypePicker(r, badges[idx], true)}
                  <label class="inline-flex items-center gap-1 text-[11px] text-slate-600 pl-1 cursor-pointer select-none">
                    <input type="checkbox" data-field="locked" ${r.locked ? 'checked' : ''} class="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500" />
                    <span>固定</span>
                  </label>
                </div>
                <div class="flex items-center gap-1">
                  <button data-move="up" ${idx === 0 ? 'disabled' : ''} class="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 disabled:opacity-30 text-slate-600 text-xs flex items-center justify-center" title="上へ">▲</button>
                  <button data-move="down" ${idx === rows.length - 1 ? 'disabled' : ''} class="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 disabled:opacity-30 text-slate-600 text-xs flex items-center justify-center" title="下へ">▼</button>
                  <button data-delete-row="${escapeHtml(r.row_id)}" class="w-8 h-8 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs flex items-center justify-center" title="削除">✕</button>
                </div>
              </div>

              <!-- 中段：曲名＋時間 -->
              <div class="grid grid-cols-12 gap-2">
                <div class="col-span-8">
                  <input type="text" list="song-title-datalist" data-field="title" ${editorTitleAttrs(r)} class="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none" />
                </div>
                <div class="col-span-4">
                  <input type="text" data-field="duration_sec" value="${formatSec(r.duration_sec)}" placeholder="03:30" class="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm font-mono text-right font-semibold text-slate-800 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none" />
                </div>
              </div>

              <!-- 詳細トグル -->
              <div>
                <button
                  type="button"
                  data-toggle-detail="${escapeHtml(r.row_id)}"
                  class="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-slate-100/80 hover:bg-slate-100 text-[11px] font-semibold text-slate-600 transition-colors"
                >
                  <span class="truncate">
                    ${hasDetails
                      ? `詳細：${[r.track_no ? 'Tr.' + r.track_no : '', r.cue, r.audio_req, r.lighting_req, r.internal_memo ? 'メモ有' : ''].filter(Boolean).map(escapeHtml).join(' / ')}`
                      : '音響・照明・きっかけ・メモを編集'}
                  </span>
                  <span class="shrink-0 ml-2">${isOpen ? '▲ 閉じる' : '▼ 開く'}</span>
                </button>
                ${isOpen ? `
                  <div class="mt-2 pt-2 border-t border-slate-100 grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <label class="block text-[10px] font-semibold text-slate-500 mb-0.5">Track No</label>
                      <input type="text" data-field="track_no" value="${escapeHtml(r.track_no)}" placeholder="未設定" class="w-full rounded-lg border border-slate-300 px-2 py-1.5 font-mono text-xs" />
                    </div>
                    <div>
                      <label class="block text-[10px] font-semibold text-slate-500 mb-0.5">きっかけ</label>
                      <input type="text" data-field="cue" value="${escapeHtml(r.cue)}" placeholder="続けて" class="w-full rounded-lg border border-slate-300 px-2 py-1.5 text-xs" />
                    </div>
                    <div>
                      <label class="block text-[10px] font-semibold text-slate-500 mb-0.5">音響リクエスト</label>
                      <input type="text" data-field="audio_req" value="${escapeHtml(r.audio_req)}" placeholder="—" class="w-full rounded-lg border border-slate-300 px-2 py-1.5 text-xs" />
                    </div>
                    <div>
                      <label class="block text-[10px] font-semibold text-slate-500 mb-0.5">照明リクエスト</label>
                      <input type="text" data-field="lighting_req" value="${escapeHtml(r.lighting_req)}" placeholder="—" class="w-full rounded-lg border border-slate-300 px-2 py-1.5 text-xs" />
                    </div>
                    <div>
                      <label class="block text-[10px] font-semibold text-slate-500 mb-0.5">イントロ（秒）</label>
                      <input type="number" min="0" data-field="intro_sec" value="${r.intro_sec === '' || r.intro_sec === null || r.intro_sec === undefined ? '' : escapeHtml(r.intro_sec)}" placeholder="秒" class="w-full rounded-lg border border-slate-300 px-2 py-1.5 font-mono text-xs" />
                    </div>
                    <div>
                      <label class="block text-[10px] font-semibold text-slate-500 mb-0.5">マイク</label>
                      <input type="text" data-field="mic" value="${escapeHtml(r.mic)}" placeholder="ハンド1" class="w-full rounded-lg border border-slate-300 px-2 py-1.5 text-xs" />
                    </div>
                    <div class="col-span-2">
                      <label class="block text-[10px] font-semibold text-amber-700 mb-0.5">今回のメモ（スタッフ配布表には非表示）</label>
                      <input type="text" data-field="internal_memo" value="${escapeHtml(r.internal_memo)}" placeholder="内部メモ" class="w-full rounded-lg border border-amber-300 bg-amber-50/40 px-2 py-1.5 text-xs text-amber-900" />
                    </div>
                  </div>
                ` : ''}
              </div>
            </div>
          `;
        }).join('');
        wrapTitles(tbody,mobileList);
        annotateRows(rows,tbody,mobileList);
        // Keep the underlying editor and detail fields for Muse and for wider screens.
        [...mobileList.children].forEach((card,i)=>{
          const row=rows[i],title=materialTitle(row)||row.type,opened=expandedRowIds.has(row.row_id);
          const summary=v36Node('button','','compact-row');
          summary.type='button';summary.dataset.compactRow=row.row_id;
          summary.setAttribute('aria-expanded',String(opened));
          summary.setAttribute('aria-label',(i+1)+'行目 '+labels[i]+' '+title+' '+formatSec(row.duration_sec)+(row.locked?' 固定':'')+(opened?' を閉じる':' を編集'));
          const num=v36Node('span',labels[i],'row-label');
          num.dataset.label=labels[i];
          summary.append(num,v36Node('strong',title===labels[i]?'':title),v36Node('time',formatSec(row.duration_sec)),v36Node('span',opened?'⌃':'⌄','expand-sign'));
          const strip=v36Node('section','','row-strip');
          const grip=v36Node('button','','row-grip');
          grip.type='button';grip.disabled=rows.length<2;grip.dataset.position='';
          grip.setAttribute('aria-label',(i+1)+'行目 '+title+' の移動先を指定。長押しで並べ替え');
          const remove=v36Node('button','削除','swipe-delete');
          remove.type='button';remove.hidden=true;remove.dataset.deleteRow=row.row_id;
          remove.setAttribute('aria-label',(i+1)+'行目 '+row.type+' '+title+' を削除');
          strip.append(grip,summary,remove);
          card.append(strip);
          const move=v36Node('button','行を移動','position-action');
          move.type='button';move.dataset.position='';move.disabled=rows.length<2;
          move.setAttribute('aria-label',(i+1)+'行目 '+title+' の移動先を指定（先頭・末尾も選択可）');
          card.firstElementChild.lastElementChild.prepend(move);
          const badge=tbody.children[i].querySelector('.row-label');
          const jump=move.cloneNode(false);jump.title='行を移動（先頭・末尾も選択可）';badge.replaceWith(jump);jump.append(badge);
        });
      }

      // Keep the existing single-line editor and datalist, wrap the full title at rest.
      function wrapTitles(...roots) {
        for (const root of roots) for (const field of root.querySelectorAll('input[data-field=title],input[data-mfield=title],input[data-mfield=aliases],input[data-mfield=default_note],input[data-field=internal_memo],input[data-field=lighting_req],input[data-field=audio_req]')) {
          const box=document.createElement('span'), caption=document.createElement('span');
          box.className='full-title';
          if(['lighting_req','audio_req'].includes(field.dataset.field))box.classList.add('request-text');
          caption.setAttribute('aria-hidden','true');
          const update=()=>{caption.textContent=field.value;};
          field.before(box);
          box.append(field,caption);
          update();
          field.addEventListener('input',update);
          field.addEventListener('change',update);
        }
      }

      function renderMaster() {
        const heading = document.getElementById('master-artist-heading');
        if (heading) heading.textContent = `曲マスター（${state.artistName || '未設定'}）`;
        const tbody = document.getElementById('master-tbody');
        const mobileList = document.getElementById('master-mobile-list');
        tbody.innerHTML = state.songs.map((s, idx) => `
          <tr class="hover:bg-slate-50/70" data-song-idx="${idx}">
            <td class="py-1.5 px-2 font-mono text-xs text-slate-500">${escapeHtml(s.song_id)}</td>
            <td class="py-1.5 px-1">
              <select data-mfield="type" class="excel-input text-xs font-semibold">
                <option value="曲" ${s.type === '曲' ? 'selected' : ''}>曲</option>
                <option value="SE" ${s.type === 'SE' ? 'selected' : ''}>SE</option>
                <option value="その他" ${s.type === 'その他' ? 'selected' : ''}>その他</option>
              </select>
            </td>
            <td class="py-1.5 px-1"><input type="text" data-mfield="title" value="${escapeHtml(s.title)}" class="excel-input font-medium" /></td>
            <td class="py-1.5 px-1"><input type="text" data-mfield="aliases" value="${escapeHtml(s.aliases)}" placeholder="別名(カンマ区切り)" class="excel-input text-xs" /></td>
            <td class="py-1.5 px-1"><input type="text" data-mfield="duration_sec" value="${formatSec(s.duration_sec)}" class="excel-input font-mono text-right" /></td>
            <td class="py-1.5 px-1"><input type="number" min="0" data-mfield="intro_sec" value="${s.intro_sec === '' || s.intro_sec === undefined ? '' : escapeHtml(s.intro_sec)}" class="excel-input font-mono text-right" /></td>
            <td class="py-1.5 px-1"><input type="text" data-mfield="default_mic" value="${escapeHtml(s.default_mic)}" class="excel-input text-xs" /></td>
            <td class="py-1.5 px-1"><input type="text" data-mfield="default_audio" value="${escapeHtml(s.default_audio)}" class="excel-input text-xs" /></td>
            <td class="py-1.5 px-1"><input type="text" data-mfield="default_lighting" value="${escapeHtml(s.default_lighting)}" class="excel-input text-xs" /></td>
            <td class="py-1.5 px-1"><input type="text" data-mfield="default_note" value="${escapeHtml(s.default_note)}" class="excel-input text-xs" /></td>
          </tr>
        `).join('');

        // スマホ用 曲マスターカード描画
        mobileList.innerHTML = state.songs.map((s, idx) => {
          const isOpen = expandedMasterIds.has(s.song_id);
          return `
            <div class="p-3 bg-white space-y-2" data-song-idx="${idx}">
              <div class="flex items-center justify-between gap-2">
                <div class="flex items-center gap-1.5">
                  <span class="font-mono text-[11px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 font-semibold">${escapeHtml(s.song_id)}</span>
                  <select data-mfield="type" class="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-semibold text-slate-700">
                    <option value="曲" ${s.type === '曲' ? 'selected' : ''}>曲</option>
                    <option value="SE" ${s.type === 'SE' ? 'selected' : ''}>SE</option>
                    <option value="その他" ${s.type === 'その他' ? 'selected' : ''}>その他</option>
                  </select>
                </div>
                <button
                  type="button"
                  data-toggle-master="${escapeHtml(s.song_id)}"
                  class="text-[11px] font-semibold text-indigo-600 px-2 py-1 rounded-lg bg-indigo-50"
                >
                  ${isOpen ? '▲ 閉じる' : '▼ 初期値・別名'}
                </button>
              </div>
              <div class="grid grid-cols-12 gap-2">
                <div class="col-span-8">
                  <input type="text" data-mfield="title" value="${escapeHtml(s.title)}" class="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm font-semibold text-slate-900" />
                </div>
                <div class="col-span-4">
                  <input type="text" data-mfield="duration_sec" value="${formatSec(s.duration_sec)}" class="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm font-mono text-right font-semibold" />
                </div>
              </div>
              ${isOpen ? `
                <div class="pt-2 border-t border-slate-100 grid grid-cols-2 gap-2 text-xs">
                  <div class="col-span-2">
                    <label class="block text-[10px] font-semibold text-slate-500 mb-0.5">別名（カンマ区切り）</label>
                    <input type="text" data-mfield="aliases" value="${escapeHtml(s.aliases)}" placeholder="表記揺れ" class="w-full rounded-lg border border-slate-300 px-2 py-1.5 text-xs" />
                  </div>
                  <div>
                    <label class="block text-[10px] font-semibold text-slate-500 mb-0.5">イントロ秒</label>
                    <input type="number" min="0" data-mfield="intro_sec" value="${s.intro_sec === '' || s.intro_sec === undefined ? '' : escapeHtml(s.intro_sec)}" class="w-full rounded-lg border border-slate-300 px-2 py-1.5 font-mono text-xs" />
                  </div>
                  <div>
                    <label class="block text-[10px] font-semibold text-slate-500 mb-0.5">標準マイク</label>
                    <input type="text" data-mfield="default_mic" value="${escapeHtml(s.default_mic)}" class="w-full rounded-lg border border-slate-300 px-2 py-1.5 text-xs" />
                  </div>
                  <div>
                    <label class="block text-[10px] font-semibold text-slate-500 mb-0.5">音響初期値</label>
                    <input type="text" data-mfield="default_audio" value="${escapeHtml(s.default_audio)}" class="w-full rounded-lg border border-slate-300 px-2 py-1.5 text-xs" />
                  </div>
                  <div>
                    <label class="block text-[10px] font-semibold text-slate-500 mb-0.5">照明初期値</label>
                    <input type="text" data-mfield="default_lighting" value="${escapeHtml(s.default_lighting)}" class="w-full rounded-lg border border-slate-300 px-2 py-1.5 text-xs" />
                  </div>
                  <div class="col-span-2">
                    <label class="block text-[10px] font-semibold text-slate-500 mb-0.5">標準備考（配布外）</label>
                    <input type="text" data-mfield="default_note" value="${escapeHtml(s.default_note)}" class="w-full rounded-lg border border-slate-300 px-2 py-1.5 text-xs" />
                  </div>
                </div>
              ` : ''}
            </div>
          `;
        }).join('');
        wrapTitles(tbody,mobileList);
      }

      function renderHandout(ev=getCurrentEvent(),doc=document) {
        const $=id=>doc.getElementById(id);
        if (!ev) return;
        const rows = getEventRows(ev.event_id);
        const total = rows.reduce((a, r) => a + (Number(r.duration_sec) || 0), 0);

        const warning=outputPolicy().warning;
        const notice=$('handout-warning');
        if(notice){notice.hidden=!warning;notice.textContent=warning;}
        const heading=doc.querySelector('.handout-table thead th:nth-child(2)');
        if(heading)heading.dataset.warning=warning;
        $('ho-counts').textContent = cueSummary(rows);
        const left = ev.slot_sec - total;
        $('ho-duration').textContent = '合計 ' + formatSec(total) + ' ／ ' + formatSec(ev.slot_sec) +
          (left < 0 ? '　超過 ' : '　余裕 ') + formatSec(Math.abs(left));
        doc.getElementById('ho-title').textContent = state.artistName || 'SETLIST';
        doc.getElementById('ho-meta').textContent = `${ev.date || '日付未定'}　${ev.venue || '会場未定'}`;
        doc.getElementById('ho-event-name').textContent = ev.event_name || '';

        const tbody = doc.getElementById('ho-tbody');
        const labels=runningOrderLabels(rows);
        const rowsHtml = rows.map((r,i) => `
          <tr data-kind="${escapeHtml(r.type)}">
            <td class="ho-no">${labels[i]}</td>
            <td class="border border-slate-400 py-2 px-3 font-semibold text-slate-900">${escapeHtml(r.type==='SE' ? materialTitle(r) : r.title===labels[i] && r.type!=='曲' ? '—' : r.title)}</td>
            <td class="border border-slate-400 py-2 px-3 font-mono text-right">${formatSec(r.duration_sec)}</td>
            <td class="border border-slate-400 py-2 px-3 font-mono text-center">${escapeHtml(r.track_no || '—')}</td>
            <td class="border border-slate-400 py-2 px-3">${escapeHtml(r.cue || '—')}</td>
            <td class="border border-slate-400 py-2 px-3">${escapeHtml(r.audio_req || '—')}</td>
            <td class="border border-slate-400 py-2 px-3">${escapeHtml(r.lighting_req || '—')}</td>
          </tr>
        `).join('');

        const totalHtml = `
          <tr class="bg-slate-100 font-bold">
            <td class="ho-no"></td><td class="border border-slate-400 py-2 px-3">TOTAL（持ち時間 ${formatSec(ev.slot_sec)}）</td>
            <td class="border border-slate-400 py-2 px-3 font-mono text-right">${formatSec(total)}</td>
            <td class="border border-slate-400 py-2 px-3 text-center">—</td>
            <td class="border border-slate-400 py-2 px-3">—</td>
            <td class="border border-slate-400 py-2 px-3">—</td>
            <td class="border border-slate-400 py-2 px-3">—</td>
          </tr>
        `;
        tbody.innerHTML = rowsHtml + totalHtml;
        if (doc===document) applyHandoutOptions();
        else for (const input of doc.querySelectorAll('#pdf-tools [data-column]'))
          for (const row of doc.querySelector('.handout-table').rows) row.cells[1+Number(input.dataset.column)].hidden=!input.checked;
      }

      function buildTableRowsForExport(tabKey, data = state) {
        if (tabKey === 'songs') {
          const header = ['song_id', 'type', 'title', 'aliases', 'duration_sec', 'intro_sec', 'default_note', 'default_mic', 'default_audio', 'default_lighting'];
          const body = data.songs.map(s => [s.song_id, s.type, s.title, s.aliases, s.duration_sec, s.intro_sec, s.default_note, s.default_mic, s.default_audio, s.default_lighting]);
          return [header, ...body];
        }
        if (tabKey === 'events') {
          const header = ['event_id', 'date', 'venue', 'event_name', 'slot_sec', 'copied_from', 'revision', 'updated_at'];
          const body = data.events.map(e => [e.event_id, e.date, e.venue, e.event_name, e.slot_sec, e.copied_from, e.revision, e.updated_at]);
          return [header, ...body];
        }
        const header = ['event_id', 'row_id', 'order_no', 'song_id', 'type', 'title', 'duration_sec', 'track_no', 'cue', 'audio_req', 'lighting_req', 'intro_sec', 'mic', 'internal_memo', 'locked'];
        const body = data.rows.map(r => [r.event_id, r.row_id, r.order_no, r.song_id, r.type, r.title, r.duration_sec, r.track_no, r.cue, r.audio_req, r.lighting_req, r.intro_sec, r.mic, r.internal_memo, r.locked ? 'TRUE' : 'FALSE']);
        return [header, ...body];
      }

      function renderExport() {
        document.querySelectorAll('.export-tab-btn').forEach(btn => {
          const isActive = btn.dataset.exportTab === activeExportTab;
          btn.className = 'export-tab-btn px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ' +
            (isActive ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200');
        });
        const table = buildTableRowsForExport(activeExportTab);
        const tsv = table.map(row => row.map(v => String(v === null || v === undefined ? '' : v).replace(/\t|\r|\n/g, ' ')).join('\t')).join('\n');
        document.getElementById('export-preview').value = tsv;
      }

      function renderAll() {
        if (museMode) updateMuseSource();
        const artistInput = document.getElementById('artist-name-input');
        const artistInputMobile = document.getElementById('artist-name-input-mobile');
        if (artistInput && document.activeElement !== artistInput) {
          artistInput.value = state.artistName || '';
        }
        if (artistInputMobile && document.activeElement !== artistInputMobile) {
          artistInputMobile.value = state.artistName || '';
        }
        renderSongDatalist();
        renderTabs();
        renderSidebar();workspaceView();
        renderEditor();
        renderMaster();
        renderHandout();
        renderExport();
      }

      // ヘッダー＆サイドバーのアーティスト名編集
      function handleArtistNameChange(e) {
        saveProfile(e.target.value,sheetProfile(state.sheet?.id).purpose);
      }
      document.getElementById('artist-name-input').addEventListener('change', handleArtistNameChange);
      document.getElementById('artist-name-input-mobile').addEventListener('change', handleArtistNameChange);

      // スマホ用：公演情報の折りたたみ＆進行表（表／カード・詳細列）切替
      document.getElementById('btn-toggle-event-meta').addEventListener('click', e => {
        const fields = document.getElementById('ed-meta-fields');
        const isHidden = fields.classList.toggle('hidden');
        fields.classList.toggle('grid', !isHidden);
        e.currentTarget.setAttribute('aria-expanded', String(!isHidden));
        e.currentTarget.textContent = isHidden ? '公演情報を編集' : '閉じる';
      });

      function updateMobileEditorViewUI() {
        const tableWrap = document.getElementById('editor-table-wrap');
        const cardWrap = document.getElementById('editor-mobile-list');
        const btnTable = document.getElementById('btn-view-table');
        const btnCard = document.getElementById('btn-view-card');
        const detailWrap = document.getElementById('wrap-toggle-detail-cols');
        const tableEl = document.getElementById('editor-table');

        btnTable.setAttribute('aria-pressed', String(mobileEditorView === 'table'));
        btnCard.setAttribute('aria-pressed', String(mobileEditorView === 'card'));
        if (mobileEditorView === 'table') {
          tableWrap.classList.remove('hidden');
          tableWrap.classList.add('block');
          cardWrap.classList.add('hidden');
          btnTable.className = 'px-2.5 py-1 rounded-md bg-white text-indigo-700 shadow-sm transition-colors';
          btnCard.className = 'px-2.5 py-1 rounded-md text-slate-600 transition-colors';
          detailWrap.classList.remove('hidden');
        } else {
          tableWrap.classList.add('hidden');
          tableWrap.classList.remove('block');
          cardWrap.classList.remove('hidden');
          btnCard.className = 'px-2.5 py-1 rounded-md bg-white text-indigo-700 shadow-sm transition-colors';
          btnTable.className = 'px-2.5 py-1 rounded-md text-slate-600 transition-colors';
          detailWrap.classList.add('hidden');
        }
        tableEl.classList.toggle('table-compact', !showDetailColsOnMobile);
        document.getElementById('column-status').textContent = showDetailColsOnMobile ? '詳細列表示中' : '主要列表示中';
      }

      compactScreen.addEventListener('change', () => {
        if (manualLayout) return;
        mobileEditorView = compactScreen.matches ? 'card' : 'table';
        updateMobileEditorViewUI();
      });
      document.getElementById('btn-view-table').addEventListener('click', () => {
        manualLayout = true;
        mobileEditorView = 'table';
        updateMobileEditorViewUI();
      });
      document.getElementById('btn-view-card').addEventListener('click', () => {
        manualLayout = true;
        mobileEditorView = 'card';
        updateMobileEditorViewUI();
      });
      document.getElementById('chk-show-detail-cols').addEventListener('change', e => {
        showDetailColsOnMobile = e.target.checked;
        updateMobileEditorViewUI();
      });
      updateMobileEditorViewUI();

      /* ============================================================
       * 4. ナビゲーション & サイドバー操作
       * ============================================================ */
      document.querySelectorAll('.nav-tab').forEach(btn => {
        btn.addEventListener('click', () => {
          activeTab = btn.dataset.tab;
          if (museMode && activeTab !== 'ai-paste') history.replaceState(null, '', location.pathname);
          if (museMode && !inPlanner() && activeTab === 'ai-paste') history.replaceState(null, '', museRoot());
          window.scrollTo(0, 0);
          renderTabs();
          if (activeTab === 'handout'&&getCurrentEvent()) {renderHandout();renderSafety();}
          if (activeTab === 'export') renderExport();
          if (activeTab === 'master') renderMaster();
        });
      });

      const sidebar = document.getElementById('sidebar');
      const backdrop = document.getElementById('sidebar-backdrop');
      // Keep the time balance in view while working further down the setlist.
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(([entry])=>{
          $('live-time').hidden=entry.boundingClientRect.bottom >= (entry.rootBounds?.top ?? 0);
        },{rootMargin:'-57px 0px 0px 0px'}).observe($('sum-diff'));
      }
      const drawerScreen = matchMedia('(max-width: 1023px)');
      drawerScreen.addEventListener('change', closeSidebar);
      closeSidebar();
      function closeSidebar() {
        sidebar.inert = drawerScreen.matches;
        $('btn-toggle-sidebar').setAttribute('aria-expanded','false');
        sidebar.classList.add('-translate-x-full');
        backdrop.classList.add('hidden');
      }
      document.getElementById('btn-toggle-sidebar').addEventListener('click', () => {
        $('btn-toggle-sidebar').setAttribute('aria-expanded','true');
        sidebar.inert = false;
        sidebar.classList.remove('-translate-x-full');
        backdrop.classList.remove('hidden');
        $('btn-close-sidebar').focus({preventScroll:true});
      });
      document.getElementById('btn-close-sidebar').addEventListener('click', () => {
        closeSidebar();
        $('btn-toggle-sidebar').focus();
      });
      backdrop.addEventListener('click', closeSidebar);
      document.addEventListener('keydown',e=>{
        if(e.key==='Escape' && !backdrop.classList.contains('hidden') && !document.querySelector('dialog[open]')){
          closeSidebar();$('btn-toggle-sidebar').focus();
        }
      });

      document.getElementById('event-list').addEventListener('click', e => {
        const btn = e.target.closest('button[data-select-event]');
        if (!btn) return;
        state.selectedEventId = btn.dataset.selectEvent;
        persistState(false);
        renderAll();
        closeSidebar();
      });

      document.getElementById('btn-new-event').addEventListener('click', async () => {
        const today = new Date().toLocaleDateString('sv-SE');
        if (!await allowEvent({date:today,venue:'',event_name:'新規公演'})) return;
        const id = `EV_${today.replace(/-/g, '')}_${crypto.randomUUID().slice(0, 8)}`;
        state.events.unshift({
          event_id: id,
          date: today,
          venue: '',
          event_name: '新規公演',
          slot_sec: 1500,
          copied_from: '',
          revision: 1,
          updated_at: new Date().toISOString()
        });
        state.selectedEventId = id;
        persistState();
        activeTab = 'editor';
        renderAll();
        closeSidebar();
        showToast('新規公演を作成しました');
      });

      document.getElementById('btn-duplicate-event').addEventListener('click', async () => {
        const src = getCurrentEvent();
        if (!src) return;
        const today = new Date().toLocaleDateString('sv-SE');
        if (!await allowEvent({date:today,venue:src.venue,event_name:src.event_name+'（コピー）'})) return;
        const newId = `EV_${today.replace(/-/g, '')}_${crypto.randomUUID().slice(0, 8)}`;
        state.events.unshift({
          event_id: newId,
          date: today,
          venue: src.venue,
          event_name: `${src.event_name}（コピー）`,
          slot_sec: src.slot_sec,
          copied_from: src.event_id,
          revision: 1,
          updated_at: new Date().toISOString()
        });
        const srcRows = getEventRows(src.event_id);
        srcRows.forEach((r, i) => {
          state.rows.push(Object.assign({}, r, {
            event_id: newId,
            row_id: `R${String(i + 1).padStart(2, '0')}`,
            order_no: i + 1
          }));
        });
        state.selectedEventId = newId;
        persistState();
        activeTab = 'editor';
        renderAll();
        closeSidebar();
        showToast('公演を複製しました（元公演は変更されません）');
      });

      /* ============================================================
       * 5. 進行表エディタのイベント処理
       * ============================================================ */
      for (const id of ['ed-name','ed-venue']) {
        const input=$(id);
        input.addEventListener('input',()=>{input.nextElementSibling.textContent=input.value;});
      }
      ['ed-date', 'ed-venue', 'ed-name', 'ed-slot'].forEach(id => {
        document.getElementById(id).addEventListener('change', async e => {
          const ev = getCurrentEvent();
          if (!ev) return;
          const key = {'ed-date':'date','ed-venue':'venue','ed-name':'event_name'}[id];
          if (key) {
            const value = e.target.value;
            if (!await allowEvent({...ev,[key]:value},ev)) return;
            ev[key] = value;
          }
          if (id === 'ed-slot') {
            ev.slot_sec = parseTimeToSec(e.target.value);
            e.target.value = formatSec(ev.slot_sec);
          }
          persistState();
          renderSidebar();
          renderEditor();
        });
      });

      document.getElementById('btn-save-event').addEventListener('click', () => {
        if (busy) return;
        clearRowUndo();
        const ev = getCurrentEvent();
        if (!ev) return;
        const expected = snapshot(state,ev.event_id);
        if (state.sheet) {
          if (!onlineSession()) {
            if (persistState(false) && confirmDeviceOrder(expected,ev)) showToast('端末に下書きを保存しました。オンラインで再接続して保存してください');
            if (navigator.onLine) openSheets();
            return;
          }
          run(() => saveSheet());
          return;
        }
        const previous = {...ev};
        ev.revision++;
        ev.updated_at = new Date().toISOString();
        if (!persistState()) return Object.assign(ev,previous);
        renderEditor();
        if (confirmDeviceOrder(expected,ev)) showToast('この端末に保存しました');
      });

      // 行追加ボタン
      document.querySelectorAll('.btn-add-row').forEach(btn => {
        btn.addEventListener('click', () => {
          const ev = getCurrentEvent();
          if (!ev) return;
          const rowType = btn.dataset.addRow || '曲';
          const existing = getEventRows(ev.event_id);
          const nextOrder = existing.length + 1;
          const isSe = rowType === 'SE';
          const isMc = rowType === 'MC';
          const isEc = rowType === 'EC';
          const defaultSe = isSe ? state.songs.find(s => s.type === 'SE') : null;
          state.rows.push({
            event_id: ev.event_id,
            row_id: 'R' + crypto.randomUUID(),
            order_no: nextOrder,
            song_id: defaultSe ? defaultSe.song_id : '',
            type: rowType,
            title: defaultSe ? defaultSe.title : (isMc ? 'MC' : ''),
            duration_sec: defaultSe ? defaultSe.duration_sec : (isMc ? 60 : 210),
            track_no: '',
            cue: isSe ? '板付き' : (isEc ? 'アンコール' : (isMc ? '' : '続けて')),
            audio_req: defaultSe ? (defaultSe.default_audio || '') : '',
            lighting_req: defaultSe ? (defaultSe.default_lighting || '') : '',
            intro_sec: defaultSe ? defaultSe.intro_sec : '',
            mic: isMc ? 'ハンド1' : (defaultSe ? (defaultSe.default_mic || '') : 'ハンド1'),
            internal_memo: '',
            locked: false
          });
          if(mobileEditorView==='card'&&compactScreen.matches&&!document.body.hasAttribute('data-advanced'))
            expandedRowIds.add(state.rows.at(-1).row_id);
          persistState();
          renderEditor();
          renderSidebar();
          const last=visibleRow(nextOrder-1);
          if(last){
            last.scrollIntoView({block:'center',inline:'nearest'});
            last.querySelector(isMc?'[data-field=duration_sec]':'[data-field=title]')?.focus({preventScroll:true});
          }
          showToast(`${rowType}の行を追加しました`);
        });
      });

      // 進行表テーブル＆スマホカード内の編集・並べ替え・削除（共通ハンドラ）
      function handleEditorChange(e) {
        const container = e.target.closest('[data-row-id]');
        if (!container) return;
        const ev = getCurrentEvent();
        const row = state.rows.find(r => r.event_id === ev.event_id && r.row_id === container.dataset.rowId);
        if (!row) return;
        const field = e.target.dataset.field;
        if (!field) return;

        if (field==='track_no' && row.type==='MC' && e.target.value.trim()) {
          e.target.value=row.track_no||'';showToast('MCはTrack Noの対象外です');return;
        }
        if (field === 'locked') {
          row.locked = e.target.checked;
        } else if (field === 'duration_sec') {
          row.duration_sec = parseTimeToSec(e.target.value);
          e.target.value = formatSec(row.duration_sec);
        } else if (field === 'title') {
          row.title = ['MC','SE'].includes(row.type) && !e.target.value.trim() ? row.type : e.target.value;
          // 曲マスターに一致したら標準値をコピー（EC区分はそのまま維持）
          const matched = ['MC','SE'].includes(row.type) && row.title === row.type ? null :
            state.songs.find(s => s.title === row.title || (row.type==='SE' && s.type==='SE' && s.song_id===row.title));
          if (!matched && row.type!=='SE') row.song_id = '';
          if (matched?.type==='SE' && matched.song_id===row.title) row.title=matched.title;
          if (matched) {
            row.song_id = matched.song_id;
            if (row.type !== 'EC') row.type = matched.type;
            row.duration_sec = matched.duration_sec;
            row.intro_sec = matched.intro_sec;
            if (!row.mic) row.mic = matched.default_mic || '';
            if (!row.audio_req) row.audio_req = matched.default_audio || '';
            if (!row.lighting_req) row.lighting_req = matched.default_lighting || '';
          }
        } else {
          if (field==='type' && e.target.value==='MC' && trackKey(row.track_no)) {
            e.target.value=row.type;showToast('Track Noを空欄にしてからMCに変更してください');return;
          }
          if (field==='type' && row.type!==e.target.value && (row.type==='SE' || e.target.value==='SE')) row.song_id='';
          row[field] = field==='track_no' ? e.target.value.trim() : e.target.value;
        }
        persistState();
        renderEditor();
        renderSidebar();
      }

      function rowStamp(ev){
        return JSON.stringify([state.sheet?.id,state.sheet?.hash,ev,getEventRows(ev.event_id)]);
      }
      function beforeRowEdit(ev){
        const s=state.sheet;
        return {ev,rows:state.rows.slice(),order:state.rows.map(r=>r.order_no),
          sync:s&&{dirty:s.dirty,draftSince:s.draftSince,draftEdited:s.draftEdited}};
      }
      function clearRowUndo(){
        clearTimeout(undoTimeout);rowUndo=null;$('row-undo').hidden=true;
      }
      function checkRowUndo(){
        if(!rowUndo)return false;
        if(!canUndoRow(rowUndo.ev===getCurrentEvent(),rowUndo.after===JSON.stringify(state),
            externalChange||draftWriteFailed,Date.now(),rowUndo.until)){
          clearRowUndo();return false;
        }
        return true;
      }
      function offerRowUndo(undo,text){
        if(draftWriteFailed||externalChange)return;
        clearRowUndo();
        noteRowEdit(undo.rows.length===state.rows.length?"move":"delete");
        rowUndo={...undo,after:JSON.stringify(state),until:Date.now()+12000};
        $('undo-message').textContent=text;
        $('row-undo').hidden=false;undoTimeout=setTimeout(clearRowUndo,12000);
      }
      $('row-revert').onclick=()=>{
        if(busy||!checkRowUndo())return showToast('元に戻せません。現在の曲順をご確認ください');
        const undo=rowUndo;
        clearRowUndo();
        try{
          if(localStorage.getItem(draftKey(state.sheet?.id))!==undo.after)throw Error();
        }catch{return showToast('保存先が変わったため取り消しを中止しました');}
        state.rows=undo.rows;
        state.rows.forEach((row,i)=>row.order_no=undo.order[i]);
        if(state.sheet)Object.assign(state.sheet,undo.sync);
        resetOrderCheck();pdfRevision++;pdfFile=null;$('pdf-share').hidden=true;
        const saved=persistState(false);
        if(saved&&!state.sheet){lastLocalWrite=clockHM(Date.now());queueLocalBackup();updateSaveGuide();}
        renderAll();
        if(saved){noteRowEdit('undo');showToast('元の曲順に戻しました');}
      };
      function reposition(ev,rows,from,to){
        if(busy||from===to||!rows[from]||!rows[to])return;
        const undo=beforeRowEdit(ev);
        if(!moveRow(rows,from,to))return;
        persistState();renderEditor();renderSidebar();
        markMoved(visibleRow(to));
        visibleRow(to)?.scrollIntoView({block:'nearest',inline:'nearest'});
        offerRowUndo(undo,(from+1)+'行目を'+(to+1)+'行目に移動');
      }
      function visibleRow(index){
        const list=$(mobileEditorView==='card'?'editor-mobile-list':'editor-tbody');
        return list.querySelectorAll('[data-row-id]')[index];
      }
      // Compact cards only. The text keeps the browser's native vertical scroll.
      function installRowGestures(list,lab=null){
        let current=null, revealed=null, skipClick=false, multi=false;
        function closeSwipe(){
          if(!revealed)return;
          revealed.style.removeProperty('min-height');
          revealed.classList.remove('swiped');
          revealed.querySelector('.swipe-delete').hidden=true;
          revealed=null;
        }
        function valid(g){
          if(lab)return labDialog.open&&!lab.pending&&g.card.isConnected&&g.rows===lab.rows&&g.bar.getClientRects().length;
          return !busy&&!externalChange&&!draftWriteFailed&&g.card.isConnected&&
            g.bar.getClientRects().length&&g.event===getCurrentEvent()&&
            g.stamp===rowStamp(g.event)&&!document.querySelector('dialog[open]');
        }
        function finish(){
          const g=current;
          if(!g)return;
          current=null;
          clearTimeout(g.timer);
          cancelAnimationFrame(g.frame);
          g.preview?.remove();g.ghost?.remove();
          g.target?.classList.remove('insert-before','insert-after');
          g.card.classList.remove('drag-source');
          g.bar.style.removeProperty('--pull');
          g.bar.classList.remove('swiping');
          if(g.control.hasPointerCapture(g.id))g.control.releasePointerCapture(g.id);
        }
        function cancel(reason){
          if(current){
            skipClick=true;
            if(!lab&&current.preview&&typeof reason==='string')showToast('移動を中止しました。枠内で移動先を確認して離してください。');
            lab?.cancel(current,typeof reason==='string'?reason:reason?.type||'操作中断');
          }
          finish();
          closeSwipe();
        }
        // A drag only changes visual feedback until the pointer is released.
        function draw(g){
          if(!g.card.isConnected||!g.bar.getClientRects().length||busy)return cancel();
          const area=lab?list.getBoundingClientRect():{top:0,bottom:innerHeight,height:innerHeight};
          const edge=lab?Math.min(72,area.height/5):Math.min(144,area.height/5);
          const speed=g.y<area.top+edge?g.y-area.top-edge:Math.max(0,g.y-area.bottom+edge);
          const now=performance.now(),dt=Math.min(40,now-(g.tick??now));
          g.tick=now;
          const rect=list.getBoundingClientRect();
          const inside=g.x>=rect.left-10&&g.x<=rect.right+10&&g.y>=rect.top-12&&g.y<=rect.bottom+12;
          // Fractional pixels keep the slow zone usable on high refresh rate screens.
          const direction=inside&&Math.abs(g.y-g.startY)>8?Math.sign(speed):0;
          if(direction!==g.direction){g.direction=direction;g.edgeAt=now;g.fraction=0;}
          if(direction&&dt>0){
            const ratio=Math.min(1,Math.abs(speed)/edge);
            const ramp=Math.min(1,(now-g.edgeAt)/220);
            const remaining=lab?(direction<0?list.scrollTop:list.scrollHeight-list.clientHeight-list.scrollTop):
              (direction<0?scrollY:document.documentElement.scrollHeight-innerHeight-scrollY);
            const brake=Math.max(.36,Math.min(1,remaining/110));
            const distance=(36+950*ratio**1.55*ramp*brake)*dt/1000+g.fraction;
            g.fraction=distance%1;
            const scroller=lab?list:window;
            const before=lab?list.scrollTop:scrollY;
            scroller.scrollBy({top:direction*Math.floor(distance),behavior:'instant'});
            if(before!==(lab?list.scrollTop:scrollY)){g.scrolled=true;g.scrollMs=(g.scrollMs||0)+dt;}
          }
          const cards=list.children;
          let to=g.from;
          if(inside){
            to=0;
            for(let i=0;i<cards.length;i++){
              if(i===g.from)continue;
              const r=cards[i].getBoundingClientRect();
              // Keep the previous slot while hovering within four pixels of a boundary.
              const margin=g.to==null||!g.inside?0:to<g.to?-4:4;
              if(g.y<r.top+r.height/2+margin)break;
              to++;
            }
            const first=cards[0].getBoundingClientRect(),last=cards[cards.length-1].getBoundingClientRect();
            // Enlarge only the outer targets once the list has reached the end.
            // A small hysteresis prevents an accidental jump when lifting a finger.
            const nearStart=lab?list.scrollTop<=1:first.top>=area.top-2;
            const nearEnd=lab?list.scrollHeight-list.clientHeight-list.scrollTop<=1:last.bottom<=area.bottom+2;
            const reach=(height,locked)=>Math.min(area.height*.34,height*(cards.length>5?1.12:.85)+(locked?9:0));
            if(g.from>0&&nearStart&&g.y<=first.top+reach(first.height,g.to===0))to=0;
            else if(g.from<cards.length-1&&nearEnd&&g.y>=last.bottom-reach(last.height,g.to===cards.length-1))to=cards.length-1;
          }
          if(g.to!==to||inside!==g.inside){
            g.target?.classList.remove('insert-before','insert-after');
            g.to=to;g.inside=inside;
            g.target=cards[to];
            if(to!==g.from)g.target.classList.add(to<g.from?'insert-before':'insert-after');
            g.preview.replaceChildren(v36Node('span',inside?g.title:'離すと移動をキャンセル'));
            if(inside){
              g.preview.append(v36Node('b',' → '+(to+1)+'行目'));
              const rest=g.rows.filter((_,i)=>i!==g.from);
              const name=r=>lab?labLabel(r):(r.type==='EC'?'EC ':'')+(materialTitle(r)||r.type);
              const text=(to?'前　'+name(rest[to-1]):'先頭')+' ／ '+(rest[to]?'次　'+name(rest[to]):'末尾');
              g.preview.firstChild.append(v36Node('small',text));
              g.ghost.textContent=(to===0?'先頭　':to===cards.length-1?'末尾　':'')+(to+1)+'　'+name(g.rows[g.from]);
            }
          }
          const pinned=inside&&to!==g.from&&(to===0||to===cards.length-1);
          g.preview.classList.toggle('end-slot',pinned);
          g.ghost.classList.toggle('end-slot',pinned);
          g.preview.classList.toggle('cancel-zone',!inside);
          const slot=g.target.getBoundingClientRect(),line=to<g.from?slot.top:slot.bottom;
          g.ghost.hidden=!inside||to===g.from||line<area.top||line>area.bottom;
          if(!g.ghost.hidden){
            const offset=lab?labDialog.getBoundingClientRect():{top:0,left:0};
            g.ghost.style.top=(Math.max(area.top,Math.min(area.bottom-28,line-14))-offset.top+(lab?labDialog.scrollTop:0))+'px';
            g.ghost.style.left=(slot.left-offset.left+Math.min(60,slot.width/5))+'px';
            g.ghost.style.maxWidth=Math.max(60,slot.width-72)+'px';
          }
          if(!lab)g.preview.classList.toggle('near-top',g.y<115);
          g.frame=requestAnimationFrame(()=>draw(g));
        }
        document.addEventListener('pointerdown',e=>{
          skipClick=false;
          multi=!e.isPrimary||!!current;
          if(multi){cancel('複数入力');return;}
          if(revealed&&!revealed.contains(e.target))closeSwipe();
        },true);
        list.addEventListener('pointerdown',e=>{
          const control=e.target.closest('.row-grip,.compact-row');
          if(multi||!control||!e.isPrimary||e.button!==0||control.disabled||busy||lab?.pending)return;
          const bar=control.closest('.row-strip'),card=bar.closest('[data-row-id]');
          const event=lab||getCurrentEvent();
          if(!event)return;
          const rows=lab?lab.rows:getEventRows(event.event_id),from=rows.findIndex(r=>r.row_id===card.dataset.rowId);
          if(from<0)return;
          const grip=control.classList.contains('row-grip');
          const g=current={event,rows,from,pressed:performance.now(),input:e.pointerType,stamp:lab?null:rowStamp(event),grip,bar,card,control,id:e.pointerId,
            startX:e.clientX,startY:e.clientY,x:e.clientX,y:e.clientY,open:bar===revealed};
          control.setPointerCapture(g.id);
          if(grip){
            closeSwipe();
            g.timer=setTimeout(()=>{
              if(!valid(g))return cancel();
              skipClick=true;
              const row=rows[from],title=lab?labLabel(row):materialTitle(row)||row.type;
              g.title=(from+1)+'行目 '+(lab||row.type==='曲'||title===row.type?'':row.type+' ')+title;
              g.preview=v36Node('div','','drag-preview');
              (lab?$('lab-destination'):document.body).append(g.preview);
              g.ghost=v36Node('div','','insert-ghost');
              g.ghost.setAttribute('aria-hidden','true');
              (lab?labDialog:document.body).append(g.ghost);
              card.classList.add('drag-source');
              draw(g);
            },370);
          }
        });
        list.addEventListener('contextmenu',e=>{
          if(e.target.closest('.row-grip'))e.preventDefault();
        });
        list.addEventListener('pointermove',e=>{
          const g=current;
          if(!g||g.id!==e.pointerId)return;
          g.x=e.clientX;g.y=e.clientY;
          if(g.preview){
            cancelAnimationFrame(g.frame);
            draw(g);
            return;
          }
          const dx=g.x-g.startX,dy=g.y-g.startY;
          if(!g.swipe){
            const kind=motionKind(g.grip,dx,dy);
            if(kind==='wait')return;
            if(kind==='cancel')return cancel(g.grip?'長押し前に移動':'縦・斜め操作');
            skipClick=g.swipe=true;
            g.bar.classList.add('swiping');
          }
          g.bar.style.setProperty('--pull',Math.max(-80,Math.min(0,(g.open?-80:0)+dx))+'px');
        });
        list.addEventListener('pointerup',e=>{
          const g=current;
          if(!g||g.id!==e.pointerId)return;
          if(!valid(g))return cancel();
          if(g.preview){
            // Commit only the displayed slot. A release outside still cancels.
            const rect=list.getBoundingClientRect();
            if(e.clientX<rect.left-10||e.clientX>rect.right+10||e.clientY<rect.top-12||e.clientY>rect.bottom+12)return cancel('枠外');
            if(!g.inside||Math.abs(e.clientY-g.y)>24)return cancel('移動先未確定');
            finish();
            if(g.inside&&dropAllowed(g.from,g.to,g.rows.length)){
              if(lab)lab.move(g.from,g.to,e.pointerType,g);
              else reposition(g.event,g.rows,g.from,g.to);
            }else if(lab){
              notePractice('noop',g.rows[g.from],{...dragObservation(g),reason:'同じ位置'});
            }
            return;
          }
          finish();
          if(g.swipe||g.open){
            skipClick=true;
            closeSwipe();
            const dx=e.clientX-g.startX,dy=e.clientY-g.startY;
            if(g.swipe&&motionKind(false,dx,dy)==='swipe'&&revealDelete(g.open,dx)){
              lab?.reveal(e.pointerType,g.card.dataset.rowId);
              revealed=g.bar;
              revealed.style.minHeight=Math.ceil(g.bar.getBoundingClientRect().height)+'px';
              revealed.querySelector('.swipe-delete').hidden=false;
              revealed.classList.add('swiped');
            }else if(lab)notePractice(g.open?'dismiss':'rejected',g.rows[g.from],{input:g.input,dx,dy,reason:g.open?'表示を閉じる':'移動量・方向'});

          }
        });
        // Ignore the compatibility click after a gesture, never a fresh tap or keyboard event.
        document.addEventListener('click',e=>{
          if(skipClick&&e.detail>0){skipClick=false;e.preventDefault();e.stopImmediatePropagation();return;}
          if(revealed)closeSwipe();
        },true);
        for(const name of ['pointercancel','lostpointercapture'])
          list.addEventListener(name,e=>{if(e.pointerId===current?.id)cancel(name);});
        list.addEventListener('scroll',()=>{if(!current?.preview)closeSwipe();},{passive:true});
        window.addEventListener('blur',cancel);
        window.addEventListener('resize',cancel);
        document.addEventListener('visibilitychange',cancel);
        document.addEventListener('keydown',e=>{if(e.key==='Escape')cancel();});
        window.addEventListener('scroll',()=>{if(!current?.preview)closeSwipe();},{passive:true});
        return cancel;
      }
      const resetRowGestures=installRowGestures($('editor-mobile-list'));

      async function handleEditorClick(e) {
        const ev = getCurrentEvent();
        if (!ev) return;

        const jump=e.target.closest('[data-position]');
        if(jump){
          const rows=getEventRows(ev.event_id),from=rows.findIndex(r=>r.row_id===jump.closest('[data-row-id]').dataset.rowId);
          if(from<0||busy)return;
          const stamp=rowStamp(ev);
          // Define gaps in the list after taking out the moving row.
          const inputs=rows.map((r,i)=>{
            const title=(materialTitle(r)||'').trim();
            const name=r.type==='曲'||r.type==='SE'?title||'曲名未設定':
              [r.type,title!==r.type?title:''].filter(Boolean).join(' ');
            const detail='（'+formatSec(r.duration_sec)+'・元の'+(i+1)+'行目）';
            return {name,detail};
          });
          const [moving]=inputs.splice(from,1);
          $('move-source').textContent='移動する行　'+moving.name+moving.detail;
          const dest=$('move-to');
          dest.replaceChildren(...rows.map((_,i)=>{
            const prior=inputs[i-1];
            const label=i?prior.name+' の次'+prior.detail:'先頭';
            return new Option((from===i?'現在・':'')+label,i);
          }));
          dest.value=String(from);
          dest.onchange=()=>{
            const i=Number(dest.value);
            $('move-apply').disabled=from===i;
            $('move-preview').textContent=from===i?'移動先を選んでください':
              '移動後 '+(i+1)+'行目　'+(inputs[i-1]?.name||'先頭')+' → '+moving.name+' → '+(inputs[i]?.name||'末尾');
          };
          $('move-first').onclick=()=>{dest.value='0';dest.onchange();};
          $('move-last').onclick=()=>{dest.value=String(rows.length-1);dest.onchange();};
          dest.onchange();
          if(await chooseDialog($('move-dialog'),'move-cancel','move-apply')==='continue'){
            if(busy||ev!==getCurrentEvent()||stamp!==rowStamp(ev))return showToast('公演が変わったため移動を中止しました');
            reposition(ev,rows,from,Number(dest.value));
          }
          return;
        }
        const detailBtn = e.target.closest('button[data-toggle-detail],button[data-compact-row]');
        if (detailBtn) {
          const rid = detailBtn.dataset.toggleDetail||detailBtn.dataset.compactRow;
          if (expandedRowIds.has(rid)) expandedRowIds.delete(rid);
          else expandedRowIds.add(rid);
          renderEditor();
          const compact=detailBtn.hasAttribute('data-compact-row');
          const target = Array.from($('editor-mobile-list').querySelectorAll(compact?'[data-compact-row]':'[data-toggle-detail]')).find(btn=>(btn.dataset.toggleDetail||btn.dataset.compactRow)===rid);
          target?.focus({preventScroll:true});
          return;
        }

        const delBtn = e.target.closest('button[data-delete-row]');
        if (delBtn) {
          const rid = delBtn.dataset.deleteRow;
          const rows=getEventRows(ev.event_id), index=rows.findIndex(row=>row.row_id===rid);
          const row=rows[index];
          if(!row || busy)return;
          const title=materialTitle(row)||row.type;
          const label=row.type==='曲'?runningOrderLabels(rows)[index]+'曲目':row.type;
          const review=[(index+1)+'行目',label,title===label?'':title,formatSec(row.duration_sec)].filter(Boolean).join('　');
          if(!await ask('進行表からこの行を削除しますか？',review,
            'この公演の進行表から1行削除します。曲マスターには影響しません。','この行を削除',true))return;
          if(busy || ev!==getCurrentEvent() || getEventRows(ev.event_id)[index]!==row)
            return showToast('公演または曲順が変わりました。削除を中止しました。');
          const undo=beforeRowEdit(ev);
          expandedRowIds.delete(rid);
          state.rows = state.rows.filter(r => !(r.event_id === ev.event_id && r.row_id === rid));
          normalizeRowOrders(ev.event_id);
          persistState();
          renderEditor();
          renderSidebar();
          offerRowUndo(undo,(index+1)+'行目を削除しました');
          return;
        }

        const moveBtn = e.target.closest('button[data-move]');
        if (moveBtn) {
          const container = moveBtn.closest('[data-row-id]');
          const rows = getEventRows(ev.event_id);
          const idx = rows.findIndex(r => r.row_id === container.dataset.rowId);
          const dir = moveBtn.dataset.move === 'up' ? -1 : 1;
          const targetIdx = idx + dir;
          if (idx >= 0 && targetIdx >= 0 && targetIdx < rows.length) {
            reposition(ev,rows,idx,targetIdx);
            const moved=visibleRow(targetIdx);
            moved?.scrollIntoView({block:'nearest',inline:'nearest'});
            const nextButton=moved?.querySelector('[data-move="'+moveBtn.dataset.move+'"]:enabled') || moved?.querySelector('[data-move]:enabled');
            nextButton?.focus({preventScroll:true});
          }
        }
      }

      document.getElementById('editor-tbody').addEventListener('change', handleEditorChange);
      document.getElementById('editor-tbody').addEventListener('click', handleEditorClick);
      document.getElementById('editor-mobile-list').addEventListener('change', handleEditorChange);
      document.getElementById('editor-mobile-list').addEventListener('click', handleEditorClick);

      /* ============================================================
       * 6. 曲マスター編集
       * ============================================================ */
      function handleMasterChange(e) {
        const container = e.target.closest('[data-song-idx]');
        if (!container) return;
        const song = state.songs[Number(container.dataset.songIdx)];
        const field = e.target.dataset.mfield;
        if (!song || !field) return;

        if (field === 'duration_sec') {
          song.duration_sec = parseTimeToSec(e.target.value);
          e.target.value = formatSec(song.duration_sec);
        } else if (field === 'intro_sec') {
          song.intro_sec = e.target.value === '' ? '' : Math.max(0, parseInt(e.target.value, 10) || 0);
        } else {
          song[field] = e.target.value;
        }
        persistState();
        renderSongDatalist();
        showToast('曲マスターを更新しました');
      }

      document.getElementById('master-tbody').addEventListener('change', handleMasterChange);
      document.getElementById('master-mobile-list').addEventListener('change', handleMasterChange);
      document.getElementById('master-mobile-list').addEventListener('click', e => {
        const btn = e.target.closest('button[data-toggle-master]');
        if (!btn) return;
        const sid = btn.dataset.toggleMaster;
        if (expandedMasterIds.has(sid)) expandedMasterIds.delete(sid);
        else expandedMasterIds.add(sid);
        renderMaster();
      });

      document.getElementById('btn-add-master').addEventListener('click', () => {
        let nextNum = 1;
        const ids = new Set(state.songs.map(s => s.song_id));
        while (ids.has('S' + String(nextNum).padStart(3, '0'))) nextNum++;
        state.songs.push({
          song_id: `S${String(nextNum).padStart(3, '0')}`,
          type: '曲',
          title: '新曲',
          aliases: '',
          duration_sec: 210,
          intro_sec: 12,
          default_mic: 'ハンド1',
          default_audio: '',
          default_lighting: '',
          default_note: ''
        });
        persistState();
        renderMaster();
        renderSongDatalist();
        showToast('曲マスターに1件追加しました');
      });

      /* ============================================================
       * 7. スタッフ配布表（印刷） & シート出力（TSV/CSV）
       * ============================================================ */
      document.getElementById('btn-print-handout').addEventListener('click', async () => {
        if(!state.artistName.trim()||!getCurrentEvent())return showToast('公演と名義を設定してください');
        if (!await approveTracks([getCurrentEvent()],'印刷')) return;
        renderHandout();
        window.print();
      });

      document.querySelectorAll('.export-tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          activeExportTab = btn.dataset.exportTab;
          renderExport();
        });
      });

      document.getElementById('btn-copy-tsv').addEventListener('click', () => {
        const ta = document.getElementById('export-preview');
        ta.select();
        document.execCommand('copy');
        showToast('TSVをクリップボードにコピーしました');
      });

      document.getElementById('btn-download-csv').addEventListener('click', () => {
        const table = buildTableRowsForExport(activeExportTab);
        const csv = '\uFEFF' + table.map(row =>
          row.map(v => `"${String(v === null || v === undefined ? '' : v).replace(/"/g, '""')}"`).join(',')
        ).join('\r\n');
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `setlist_${activeExportTab}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        showToast(`setlist_${activeExportTab}.csv をダウンロードしました`);
      });

      /* ============================================================
       * 8. 候補探索（0/1ナップサックDP ＋ 過去セトリかぶり防止）
       * ============================================================ */
      let lastDpProposals = [];

      /**
       * 直近N公演（現在編集中の公演を除く）での曲の使用状況を集計する
       * 直近1公演目=重み3, 2公演目=重み2, 3公演目=重み1 でペナルティ付与
       */
      function computeRecentSongStats(excludeEventId, limit = 3) {
        const recentEvents = [...state.events]
          .filter(e => e.event_id !== excludeEventId)
          .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')))
          .slice(0, limit);

        const penaltyBySongId = new Map();
        const countBySongId = new Map();

        recentEvents.forEach((ev, idx) => {
          const weight = limit - idx; // 最新ほどペナルティ大
          const rows = getEventRows(ev.event_id);
          const seenInEvent = new Set();
          rows.forEach(r => {
            if ((r.type === '曲' || r.type === 'EC') && r.song_id && !seenInEvent.has(r.song_id)) {
              seenInEvent.add(r.song_id);
              penaltyBySongId.set(r.song_id, (penaltyBySongId.get(r.song_id) || 0) + weight);
              countBySongId.set(r.song_id, (countBySongId.get(r.song_id) || 0) + 1);
            }
          });
        });

        return { recentEvents, penaltyBySongId, countBySongId };
      }

      /**
       * 0/1ナップサックDPで余裕時間に収まる曲の組み合わせを探索し、
       * 「余裕時間」および任意で「直近セトリとのかぶりにくさ」で順位付けする
       */
      function findBestSongCombos({ capacity, pool, preferFresh, recentStats, maxProposals = 10 }) {
        const sortedPool = [...pool].sort((a, b) => {
          if (preferFresh) {
            const pa = recentStats.penaltyBySongId.get(a.song_id) || 0;
            const pb = recentStats.penaltyBySongId.get(b.song_id) || 0;
            if (pa !== pb) return pa - pb;
          }
          return a.song_id.localeCompare(b.song_id);
        });

        const dp = new Map([[0, [[]]]]);
        const perSumLimit = preferFresh ? 20 : 10;

        for (const item of sortedPool) {
          const w = Number(item.duration_sec);
          if (w > capacity) continue;
          const entries = Array.from(dp.entries()).sort((a, b) => b[0] - a[0]);
          for (const [sum, combos] of entries) {
            const nextSum = sum + w;
            if (nextSum > capacity) continue;
            if (!dp.has(nextSum)) dp.set(nextSum, []);
            const target = dp.get(nextSum);
            for (const c of combos) {
              if (target.length >= perSumLimit) break;
              target.push([...c, item]);
            }
          }
        }

        const candidates = [];
        for (const [sum, combos] of dp.entries()) {
          if (sum <= 0) continue;
          const remain = capacity - sum;
          for (const items of combos) {
            const penalty = items.reduce((acc, s) => acc + (recentStats.penaltyBySongId.get(s.song_id) || 0), 0);
            const overlapSongs = items.filter(s => (recentStats.countBySongId.get(s.song_id) || 0) > 0).length;
            // 総合スコア：残り秒数 + かぶりペナルティ×30秒（小さいほど上位）
            const score = preferFresh ? (remain + penalty * 30) : remain;
            const key = items.map(x => x.song_id).sort().join(',');
            candidates.push({ sum, remain, items, penalty, overlapSongs, score, key });
          }
        }

        candidates.sort((a, b) => {
          if (a.score !== b.score) return a.score - b.score;
          if (a.remain !== b.remain) return a.remain - b.remain;
          if (a.penalty !== b.penalty) return a.penalty - b.penalty;
          return a.key.localeCompare(b.key);
        });

        return candidates.slice(0, maxProposals);
      }

      function runDpSearch() {
        const ev = getCurrentEvent();
        if (!ev) return;
        const rows = getEventRows(ev.event_id);
        const usedIds = new Set(rows.map(r => r.song_id).filter(Boolean));
        const usedTitles = new Set(rows.map(r => r.title));
        const total = rows.reduce((a, r) => a + (Number(r.duration_sec) || 0), 0);
        const rawRemain = (Number(ev.slot_sec) || 0) - total;
        const bufferSec = Math.max(0, parseInt(document.getElementById('dp-buffer-sec').value, 10) || 0);
        const preferFresh = document.getElementById('dp-prefer-fresh').checked;
        const capacity = rawRemain - bufferSec;

        const recentStats = computeRecentSongStats(ev.event_id, 3);
        const recentInfoEl = document.getElementById('dp-recent-info');
        recentInfoEl.textContent = recentStats.recentEvents.length > 0
          ? `参照対象：直近${recentStats.recentEvents.length}公演`
          : '参照できる過去公演なし';

        document.getElementById('dp-remaining-raw').textContent = rawRemain >= 0 ? formatSec(rawRemain) : `超過 ${formatSec(Math.abs(rawRemain))}`;
        const container = document.getElementById('dp-results');

        if (capacity <= 0) {
          container.innerHTML = `<div class="rounded-xl bg-amber-50 border border-amber-200 p-4 text-xs text-amber-800">追加できる曲がありません（余裕時間 ${formatSec(capacity)}）。</div>`;
          return;
        }

        const pool = state.songs
          .filter(s => s.type === '曲' && Number(s.duration_sec) > 0 && !usedIds.has(s.song_id) && !usedTitles.has(s.title));

        const proposals = findBestSongCombos({ capacity, pool, preferFresh, recentStats, maxProposals: 10 });
        lastDpProposals = proposals;

        if (proposals.length === 0) {
          container.innerHTML = `<div class="rounded-xl bg-slate-50 border border-slate-200 p-4 text-xs text-slate-600">余裕時間（${formatSec(capacity)}）に収まる未使用曲の組み合わせが見つかりませんでした。</div>`;
          return;
        }

        container.innerHTML = proposals.map((p, idx) => {
          const freshBadge = p.overlapSongs === 0
            ? `<span class="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold">直近かぶりなし</span>`
            : `<span class="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px] font-semibold">直近かぶり ${p.overlapSongs}曲</span>`;

          return `
            <div class="rounded-xl border border-slate-200 hover:border-indigo-300 bg-white p-3.5 flex flex-wrap items-center justify-between gap-3 transition-colors">
              <div class="space-y-1.5 min-w-0 flex-1">
                <div class="flex flex-wrap items-center gap-2 text-xs">
                  <span class="px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800 font-bold">案 ${idx + 1}</span>
                  <span class="font-mono font-bold text-slate-800">追加合計 ${formatSec(p.sum)}</span>
                  <span class="font-mono text-emerald-600">（余裕 ${formatSec(p.remain)}）</span>
                  ${freshBadge}
                </div>
                <div class="flex flex-wrap gap-1.5 pt-0.5">
                  ${p.items.map(s => {
                    const cnt = recentStats.countBySongId.get(s.song_id) || 0;
                    const recentTag = cnt > 0 ? `<span class="ml-1 px-1 rounded bg-amber-100 text-amber-800 text-[10px]">直近${cnt}回</span>` : '';
                    return `<span class="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-xs font-medium">${escapeHtml(s.title)} <span class="font-mono text-slate-400">${formatSec(s.duration_sec)}</span>${recentTag}</span>`;
                  }).join('')}
                </div>
              </div>
              <button data-apply-dp="${idx}" class="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm transition-colors shrink-0">
                進行表に追加
              </button>
            </div>
          `;
        }).join('');
      }

      document.getElementById('btn-open-dp').addEventListener('click', () => {
        runDpSearch();
        const modal = document.getElementById('dp-modal');
        modal.classList.remove('hidden');
        modal.classList.add('flex');
      });

      document.getElementById('btn-close-dp').addEventListener('click', () => {
        const modal = document.getElementById('dp-modal');
        modal.classList.add('hidden');
        modal.classList.remove('flex');
      });

      document.getElementById('btn-run-dp').addEventListener('click', runDpSearch);
      document.getElementById('dp-prefer-fresh').addEventListener('change', runDpSearch);

      document.getElementById('dp-results').addEventListener('click', e => {
        const btn = e.target.closest('button[data-apply-dp]');
        if (!btn) return;
        const prop = lastDpProposals[Number(btn.dataset.applyDp)];
        const ev = getCurrentEvent();
        if (!prop || !ev) return;

        const baseOrder = getEventRows(ev.event_id).length;
        prop.items.forEach((s, i) => {
          state.rows.push({
            event_id: ev.event_id,
            row_id: 'R' + crypto.randomUUID(),
            order_no: baseOrder + i + 1,
            song_id: s.song_id,
            type: s.type,
            title: s.title,
            duration_sec: s.duration_sec,
            track_no: '',
            cue: '続けて',
            audio_req: s.default_audio || '',
            lighting_req: s.default_lighting || '',
            intro_sec: s.intro_sec,
            mic: s.default_mic || '',
            internal_memo: '',
            locked: false
          });
        });

        persistState();
        renderEditor();
        renderSidebar();
        document.getElementById('dp-modal').classList.add('hidden');
        document.getElementById('dp-modal').classList.remove('flex');
        showToast(`${prop.items.length}曲を進行表に追加しました`);
      });

      /* ============================================================
       * 9. 第2段階：AI条件貼り付け入力（パーサー・照合・Before/After比較）
       * ============================================================ */
      // Muse uses its own browser. Only the explicitly entered conditions can travel
      // between browsers. Do not include the sheet, session, master or existing rows.
      function museNotice(message) {
        $('muse-status').hidden = !message;
        $('muse-status').textContent = message;
      }

      function museRoot(ordered = orderMode) {
        return location.origin + location.pathname + (ordered ? '#muse-order' : '#muse');
      }

      function updateMuseSource() {
        $('muse-source').textContent = '曲マスター　' + state.artistName + '（' + state.songs.length + '件） · ' +
          (state.sheet ? '【' + uses[sheetProfile(state.sheet.id).purpose] + '】' + state.sheet.name + ' の下書き' : 'このブラウザの端末保存');
      }

            // The form uses the existing new-show parser and proposal checks. Keep pasted text independent.
      const planChoices=new Map();
      let planScope='',planFilter='required',pastedText='',formSource='';
      const inPlanner=()=>$('tab-ai-paste').dataset.plan==='true';
      function planMode(form){
        const was=inPlanner();
        if(was!==form){
          if(form)pastedText=$('ai-input-text').value;
          $('ai-input-text').value=form?formSource:pastedText;
        }
        $('tab-ai-paste').dataset.plan=String(form);
        $('plan-show').setAttribute('aria-pressed',String(form));
        $('plan-paste').setAttribute('aria-pressed',String(!form));
        if(form){
          $('ai-heading').textContent='セトリの条件';
          paintPlan();
        }
      }
      function paintPlan(){
        const songs=state.songs.filter(s=>s.type==='曲');
        const scope=JSON.stringify([state.sheet?.id,state.demo,state.artistName,songs.map(s=>[s.song_id,s.title,s.duration_sec])]);
        if(planScope!==scope){
          if(planScope){
            planChoices.clear();$('planner').reset();formSource='';
            if(inPlanner()){invalidateConditions();$('ai-input-text').value='';}
          }
          planScope=scope;
          $('plan-date').value=new Date().toLocaleDateString('sv-SE');
          $('plan-last').replaceChildren(new Option('指定しない',''),...songs.map(s=>new Option(s.title,s.song_id)));
        }
        for(const [id,key,label] of [['plan-must','required','必須曲'],['plan-skip','excluded','除外曲']]){
          $(id).textContent=label+' '+[...planChoices.values()].filter(v=>v===key).length;
          $(id).setAttribute('aria-pressed',String(key===planFilter));
        }
        $('plan-tip').textContent=!songs.length?'曲マスターに曲を追加してください。':
          (planFilter==='required'?'必ず演奏する曲':'今回は演奏しない曲')+'を選択。もう一度押すと解除します。';
        $('plan-chips').replaceChildren(...songs.map(s=>{
          const b=document.createElement('button'),id=s.song_id,choice=planChoices.get(id);
          b.type='button';b.dataset.song=id;b.dataset.choice=choice||'';
          b.setAttribute('aria-pressed',String(choice===planFilter));
          b.textContent=(choice==='required'?'✓ 必須　':choice?'− 除外　':'')+s.title;
          b.onclick=()=>{
            if(choice!==planFilter&&planFilter==='excluded'&&$('plan-last').value===id){
              $('plan-error').textContent='最後の曲に指定されています。先に最後の曲を変更してください。';return;
            }
            if(choice===planFilter)planChoices.delete(id);else planChoices.set(id,planFilter);
            resetPlanResult();const pos=songs.indexOf(s);paintPlan();$('plan-chips').children[pos].focus({preventScroll:true});
          };
          return b;
        }));
        for(const option of $('plan-last').options)option.disabled=planChoices.get(option.value)==='excluded';
        $('plan-go').disabled=!songs.length;
      }
      function resetPlanResult(){
        $('plan-error').textContent='';formSource='';$('ai-input-text').value='';invalidateConditions();
      }
      $('planner').oninput=resetPlanResult;
      $('plan-must').onclick=()=>{planFilter='required';paintPlan();};
      $('plan-skip').onclick=()=>{planFilter='excluded';paintPlan();};
      $('plan-show').onclick=()=>{
        if(inPlanner())return;
        history.replaceState(null,'',location.pathname);setMuseMode(false,false,true);
      };
      $('plan-paste').onclick=()=>{if(inPlanner())setMuseMode(true);};
      $('planner').onsubmit=e=>{
        e.preventDefault();
        const value=k=>$('plan-'+k).value.trim(),lines=[];
        const fail=t=>{$('plan-error').textContent=t;};
        for(const [name,key] of [['公演日','date'],['会場','venue'],['公演名','name'],['持ち時間','slot'],['MC合計','mc']]){
          let v=value(key);
          if(key==='slot'||key==='mc'){
            v=(v||'0').normalize('NFKC');
            if(/^\d{1,3}$/.test(v))v+=':00';
            if(!/^\d{1,3}:[0-5]\d$/.test(v)||(key==='slot'&&!parseTimeToSec(v)))return fail(name+'を分:秒で入力してください。');
          }
          if(v)lines.push(name+'='+v);
        }
        for(const [id,choice] of planChoices)lines.push((choice==='required'?'必須曲':'除外曲')+'='+id);
        if(value('last'))lines.push('最後の曲='+value('last'));
        setMuseMode(true,false,true);
        formSource=lines.join('\n');$('ai-input-text').value=formSource;
        $('btn-ai-parse').click();
        const target=$('ai-compare-panel').classList.contains('hidden')?$('muse-status'):$('ai-compare-panel');
        target.scrollIntoView({block:'nearest'});
      };

      function setMuseMode(enabled, ordered = false, form = false) {
        orderMode = ordered;
        museMode = enabled;
        invalidateConditions();
        $('tab-ai-paste').classList.toggle('muse-mode', enabled);
        $('muse-guide').hidden = $('muse-source').hidden = !enabled;
        $('ai-heading').textContent = enabled ? 'Museで新規公演' : 'AI条件入力';
        $('muse-start').textContent = enabled ? '通常のAI入力に戻る' : 'Museで新規公演';
        $('ai-input-label').textContent = enabled ? '1. 公演情報とセトリ条件' : '1. AIからのテキスト（1行1項目）';
        $('btn-ai-parse').textContent = enabled ? '条件を確認してセトリを提案' : '内容を解析・曲ID照合する';
        $('btn-ai-create-event').textContent = enabled ? '公演情報だけで新規作成' : 'このライブ情報で新規公演を作成';
        $('btn-ai-calc-compare').textContent = enabled ? 'セトリを再計算' : '再計算して変更前後を比較する';
        $('ai-compare-heading').textContent = enabled ? '3. 新規公演のセトリ案' : '3. 変更前後の比較（採用するまで進行表は変わりません）';
        $('btn-ai-adopt').textContent = enabled ? 'この案で新規公演を作成' : 'この案を進行表に採用する';
        $('order-start').textContent = ordered ? '条件から提案する' : '曲順を一括登録';
        $('order-guide').hidden = $('order-register').hidden = !ordered;
        $('muse-guide').hidden = !enabled || ordered;
        $('btn-ai-sample').hidden = $('btn-ai-sample-event').hidden = ordered;
        $('btn-ai-create-event').hidden = $('btn-ai-create-event').nextElementSibling.hidden = ordered;
        const input = $('ai-input-text');
        if (!input.dataset.original) input.dataset.original = input.placeholder;
        input.placeholder = ordered ? '公演日=2027-01-15\n会場=SHIBUYA DESEO\n公演名=出演ライブ\n持ち時間=25:00\n1. Summer Soda 03:40\n― MC 01:00 ―\n2. bubbles 04:00' : input.dataset.original;
        const transfer = $('muse-transfer').querySelector('p');
        if (!transfer.dataset.original) transfer.dataset.original = transfer.textContent;
        transfer.textContent = ordered ? 'リンクには公演情報と選択した曲順・時間が含まれます。未公開情報の共有にご注意ください。' : transfer.dataset.original;
        const kind = ordered ? '曲順' : '条件';
        $('muse-link').textContent = kind + 'リンクを表示';
        $('muse-copy').textContent = kind + 'リンクをコピー';
        $('muse-url').textContent = 'この' + kind + 'で舞台裏セトリを開く';
        $('muse-link-text').setAttribute('aria-label', kind + 'リンク');
        if (ordered) {
          $('ai-heading').textContent = 'Museの曲順を一括登録';
          $('ai-input-label').textContent = '1. 公演情報と曲順、または曲順リンク';
          $('btn-ai-parse').textContent = '曲順とMCの位置を確認';
        }
        planMode(form);
        updateMuseSource();
      }

      function enterMuse() {
        const hash = location.hash;
        if (!/^#muse(?:-order)?(?:=|$)/.test(hash)) return;
        // A dedicated Muse link exposes verification tools for this visit only.
        setAdvanced(true,false);
        setMuseMode(true, hash.startsWith('#muse-order'));
        activeTab = 'ai-paste';
        renderTabs();
        closeSidebar();
        window.scrollTo(0, 0);
        if (!hash.includes('=')) return;
        history.replaceState(null, '', museRoot());
        readMuseLink(hash);
      }

      function readMuseLink(hash) {
        $('ai-input-text').value = '';
        try {
          if (hash.length > 12000) throw new Error();
          const input = decodeURIComponent(hash.slice(hash.indexOf('=') + 1));
          if (!input.trim() || input.length > 3000) throw new Error();
          $('ai-input-text').value = input;
          museNotice(orderMode ? '曲順を受け取りました。アーティストと入力内容を確認して「曲順とMCの位置を確認」を押してください。まだ保存されていません。' : '条件を受け取りました。アーティストと入力内容を確認して「条件を確認してセトリを提案」を押してください。まだ保存されていません。');
          return true;
        } catch {
          museNotice(orderMode ? '曲順リンクを読み込めません。曲順を直接貼り付けてください。' : '条件リンクを読み込めません。Museの条件をテキストで貼り付けてください。');
          return false;
        }
      }

      async function copyMuseText(text, field, success) {
        try {
          await navigator.clipboard.writeText(text);
          showToast(success);
        } catch {
          field.value = text;
          field.hidden = false;
          field.focus();
          field.select();
          museNotice('コピーしたいテキストを長押ししてコピーしてください。');
        }
      }

      function setupMuse() {
        $('order-register').onclick = registerOrder;
        $('order-start').onclick = () => {
          setMuseMode(true, !orderMode);
          history.replaceState(null, '', museRoot());
        };
        $('muse-start').onclick = () => {
          history.replaceState(null, '', museMode ? location.pathname : museRoot());
          setMuseMode(!museMode);
        };
        $('muse-prompt').onclick = () => {
          if (orderMode) {
            const request = [
              'ブラウザで ' + museRoot() + ' を開き、選んだ案をそのまま入力してください。再選曲や並べ替えはしないでください。',
              '先頭に公演日=YYYY-MM-DD、会場、公演名、持ち時間=分:秒を1行1項目で記入。不明な公演情報は私に確認してください。',
              '次に「1. 曲名 03:55」「MC 01:00」「2. 曲名 04:00」のように1行ずつ並べ、MCの位置と時間を維持してください。アンコールは「EC=曲名 04:00」と記載してください。',
              'SEは「SE=SE01 00:30」のように素材IDを指定し、Track Noは指定がある行だけ末尾に「 Track=01」を加えてください。',
              'アーティストと保存先を確認し「曲順とMCの位置を確認」を押して、合計と余裕時間を報告してください。曲を代替せず、登録・保存は私の指示を待ってください。'
            ].join('\n');
            return copyMuseText(request, $('muse-copy-fallback'), 'Museへの依頼文をコピーしました');
          }
          const prompt = [
            'ブラウザで ' + museRoot() + ' を開き、新規公演のセトリを提案してください。',
            'フライヤーや私の依頼から、公演日=YYYY-MM-DD、会場、公演名、持ち時間=分:秒、必須曲、除外曲、MC合計=分:秒、最後の曲を「項目=値」で1行ずつ入力。必須曲・除外曲は1行に1曲。日付や持ち時間が不明なら私に確認し、未指定の条件は省略してください。',
            '画面のアーティストを確かめ「条件を確認してセトリを提案」を押してください。曲が見つからない場合やアーティストが違う場合は勝手に代替しないでください。',
            '案の曲順、合計時間、余裕時間、入力した条件をチャットで教えてください。私が依頼した場合だけ「条件リンクを表示」でリンクも返してください。',
            '私が確認するまで公演の作成、Googleログイン、シート操作、保存はしないでください。'
          ].join('\n');
          copyMuseText(prompt, $('muse-copy-fallback'), 'Museへの依頼文をコピーしました');
        };
        $('muse-link').onclick = () => {
          if (!museMode || !aiParsed) return;
          const content = orderMode ? orderLinkText() : $('ai-input-text').value.trim();
          const url = museRoot() + '=' + encodeURIComponent(content);
          if (url.length > 12000 || content.length > 3000) return museNotice('リンクが長すぎるので、テキストで渡してください。');
          $('muse-link-text').value = $('muse-url').href = url;
          $('muse-link-box').hidden = false;
        };
        $('muse-copy').onclick = () => copyMuseText($('muse-link-text').value, $('muse-link-text'), (orderMode ? '曲順' : '条件') + 'リンクをコピーしました');
        $('ai-prefer-fresh').onchange = () => {
          aiProposals = [];
          $('ai-compare-panel').classList.add('hidden');
        };
        window.addEventListener('hashchange', () => {
          if (location.hash.startsWith('#muse')) enterMuse();
          else if (museMode) setMuseMode(false);
        });
        enterMuse();
      }

      // Ordered imports never enter the suggestion engine. Resolve exact titles, aliases or IDs only.
      function orderKey(s) {
        return String(s).normalize('NFKC').replace(/[\ufe0e\ufe0f]/g, '').replace(/•/g, '・')
          .trim().replace(/\s+/g, ' ').toLowerCase();
      }

      function parseOrderRow(line) {
        let text = line.normalize('NFKC').replace(/^\d+\\?[.)、]\s*/, '').replace(/^[-*•]\s+/, '').trim();
        text = text.replace(/^[―—–-]+\s*(?=MC\b)/i, '').replace(/\s+[―—–-]+$/, '').trim();
        const track=text.match(/\s+track(?:\s*no\.?)?\s*[:=]\s*(\d{1,6})$/i);
        if (track) text=text.slice(0,track.index).trim();
        if (/\s+track(?:\s*no\.?)?\s*[:=]/i.test(text)) throw new Error('行末に Track=01 のように数字を1〜6桁で指定してください。');
        const time = text.match(/(?:\s+|\s*[=(：:]\s*)(\d{1,3}:[0-5]\d)\)?$/);
        if (time) text = text.slice(0, time.index).trim();
        const label = text.match(/^(曲|EC|SE)\s*[=:]\s*/i);
        if (label) text = text.slice(label[0].length).trim();
        const type = label?.[1].toUpperCase();
        if (!type && /^MC$/i.test(text)) {
          if (track) throw new Error('MCはTrack指定の対象外です。');
          if (!time) throw new Error('MCの時間を「MC 01:00」のように入力してください。');
          return {type:'MC', title:'MC', duration_sec:parseTimeToSec(time[1])};
        }
        const key = orderKey(text);
        const matches = state.songs.filter(s => key && [s.song_id, s.title, ...(s.aliases || '').split(',')]
          .some(name => orderKey(name) === key));
        if (matches.length !== 1) throw new Error(matches.length ? '同名の曲があります。曲IDで指定してください。' : '曲名・時間を確認してください。');
        const song = matches[0];
        if (type && (type === 'SE' ? 'SE' : '曲') !== song.type) throw new Error('曲の種類が曲マスターと異なります。');
        return {song, track_no:track?.[1] || '', type:type || song.type, title:song.title, duration_sec:time ? parseTimeToSec(time[1]) : song.duration_sec};
      }

      function parseOrder(text) {
        const info = {date:new Date().toLocaleDateString('sv-SE'), venue:'', event_name:'新規公演', slot_sec:1500};
        const fields = {公演日:'date', 日付:'date', 会場:'venue', 公演名:'event_name', ライブ名:'event_name', 持ち時間:'slot_sec'};
        const supplied = new Set();
        const plans = [];
        let plan;
        const start = name => {
          plan = {name, items:[], errors:[], expected:null};
          plans.push(plan);
        };
        try {
          text.split(/\r?\n/).forEach((raw, i) => {
            const line = raw.trim().replace(/\\$/, '').replace(/\*\*/g, '').trim();
            if (!line || /^(?:~~~|\x60{3})(?:text)?$/.test(line)) return;
            const prefix = (i + 1) + '行目「' + line + '」';
            const field = line.match(/^([^=＝:：]+?)\s*[=＝:：]\s*(.*)$/);
            const key = field && Object.hasOwn(fields, field[1]) && fields[field[1]];
            if (key) {
              const value = field[2].trim();
              if (supplied.has(key) || !value) throw new Error(prefix + ' 公演情報は各項目を1回ずつ入力してください。');
              supplied.add(key);
              const normalized = value.normalize('NFKC');
              if (key === 'slot_sec') {
                const slot = normalized.replace(/^(\d+)分$/, '$1:00');
                if (!/^\d{1,3}:[0-5]\d$/.test(slot) || !parseTimeToSec(slot)) throw new Error(prefix + ' 持ち時間を分:秒で指定してください。');
                info[key] = parseTimeToSec(slot);
              } else if (key === 'date') {
                const date = normalizeDateInput(normalized);
                const check = new Date(date + 'T00:00:00Z');
                if (!/^\d{4}[-\/年.]\d{1,2}[-\/月.]\d{1,2}日?$/.test(normalized) ||
                    !Number.isFinite(check.getTime()) || check.toISOString().slice(0,10) !== date) throw new Error(prefix + ' 公演日を確認してください。');
                info[key] = date;
              } else info[key] = value;
              return;
            }
            const clean = line.normalize('NFKC').replace(/^#+\s*/, '');
            const header = clean.match(/^案\s*(\d+)\s*(?:\(\s*合計\s*[:=]?\s*(\d{1,3}:[0-5]\d)\s*\))?\s*:?$/);
            if (header) {
              start('案' + header[1]);
              if (header[2]) plan.expected = parseTimeToSec(header[2]);
              return;
            }
            if (!plan) start('入力した曲順');
            const total = clean.match(/^合計\s*[:=]?\s*(\d{1,3}:[0-5]\d)$/);
            if (total) { plan.expected = parseTimeToSec(total[1]); return; }
            try { plan.items.push(parseOrderRow(line)); }
            catch (err) { plan.errors.push(prefix + ' ' + err.message); }
          });
        } catch (err) { return museNotice(err.message); }
        if (!plans.length) return museNotice('曲名とMCを出演順に貼り付けてください。');
        aiParsed = info;
        orderDraft = {plans, source:JSON.stringify(state.songs), text};
        const body = $('ai-confirm-body');
        if (plans.length > 1) {
          const select = document.createElement('select');
          select.id = 'order-select';
          select.className = 'w-full p-2 bg-white border rounded-lg text-base text-indigo-800';
          select.setAttribute('aria-label', '登録する案');
          plans.forEach((p,i) => select.add(new Option(p.name + (p.errors.length ? '（要確認）' : '　' + formatSec(orderTotal(p))), i)));
          select.onchange = () => previewOrder(plans[select.selectedIndex]);
          body.append(select);
        }
        const preview = document.createElement('div');
        preview.id = 'order-preview';
        preview.className = 'space-y-2 text-sm text-slate-800';
        preview.setAttribute('aria-live', 'polite');
        body.append(preview);
        previewOrder(plans[0]);
      }

      function orderTotal(plan) {
        return plan.items.reduce((sum, row) => sum + Number(row.duration_sec), 0);
      }

      function previewRows(rows) {
        if (!rows.length) return '<p class="text-slate-400">行がありません</p>';
        const labels = runningOrderLabels(rows);
        return '<div><p class="cue-counts">' + cueSummary(rows) + '</p><div class="preview-grid preview-heading"><span>行</span><span>曲番</span><span>区分</span>' +
          '<span>曲名・内容</span><span>時間</span></div><ol>' + rows.map((x,i) => {
            const number = x.type === '曲' ? labels[i] : '—';
            const title = escapeHtml(x.type==='SE'?materialTitle(x):x.type !== '曲' && x.title===x.type?'—':x.title)+
              (x.track_no?'　Track '+escapeHtml(x.track_no):'');
            const tag = x.tag ? ' <small class="text-indigo-700">' + escapeHtml(x.tag) + '</small>' : '';
            const master = x.song && x.duration_sec !== x.song.duration_sec ?
              ' <small class="text-amber-800">マスター ' + formatSec(x.song.duration_sec) + '</small>' : '';
            return '<li class="preview-grid" data-type="' + escapeHtml(x.type) + '">' +
              '<span>' + escapeHtml(x.order_no ?? i+1) + '</span><span class="preview-number">' + number + '</span>' +
              '<span>' + escapeHtml(x.type) + '</span><span>' + title + tag + master + '</span>' +
              '<span>' + formatSec(x.duration_sec) + '</span></li>';
          }).join('') + '</ol></div>';
      }

      function previewOrder(plan) {
        orderDraft.selected = plan;
        const {items, errors, expected} = plan;
        const songs = items.filter(x => ['曲','EC'].includes(x.type)).length;
        const blocked = errors.length > 0 || !songs;
        $('order-register').disabled = $('muse-transfer').hidden = blocked;
        $('muse-link-box').hidden = true;
        $('muse-link-text').value = '';
        $('muse-url').removeAttribute('href');
        $('ai-parse-badge').textContent = blocked ? '要確認' : '確認済み';
        const preview = $('order-preview');
        if (blocked) {
          preview.className = 'space-y-2 text-sm text-rose-700';
          preview.innerHTML = (errors.length ? errors : ['曲を1曲以上入力してください。'])
            .map(s => '<p>' + escapeHtml(s) + '</p>').join('') + '<p>入力を修正して、もう一度確認してください。</p>';
          return;
        }
        const total = orderTotal(plan);
        const left = aiParsed.slot_sec - total;
        preview.className = 'space-y-2 text-sm text-slate-800';
        preview.innerHTML = '<p>' + [aiParsed.date,aiParsed.event_name,aiParsed.venue].filter(Boolean).map(escapeHtml).join(' ／ ') + '</p>' +
          previewRows(items) +
          '<p class="'+(trackAnalysis(items).conflicts.length?'track-conflict':'')+'">'+escapeHtml(trackSummary(items.map((r,i)=>({...r,song_id:r.song?.song_id,order_no:i+1}))))+'</p>' +
          '<p class="font-bold ' + (left < 0 ? 'text-rose-700' : '') + '">合計 ' + formatSec(total) + ' ／ ' + formatSec(aiParsed.slot_sec) +
          '（' + (left < 0 ? '超過 ' : '余裕 ') + formatSec(Math.abs(left)) + '）</p>' +
          (expected !== null && total !== expected ? '<p class="text-rose-700">入力の合計 ' + formatSec(expected) + ' と異なります。合計か各行の時間を修正して再確認してください。</p>' : '') +
          '<p class="text-xs text-slate-600">登録後、この順番・区分・曲ID・曲名・時間・Track Noを端末の保存内容と自動照合します。</p>' +
          '<p class="text-xs text-slate-600">' + (state.sheet ? '連携中のシートの下書きに追加します。反映するには登録後に保存してください。' : 'このブラウザに新規公演として保存します。') + '</p>';
        if (expected !== null && total !== expected) {
          $('order-register').disabled = $('muse-transfer').hidden = true;
          $('ai-parse-badge').textContent = '合計が不一致';
        }
        orderDraft.review = reviewedOrder({slot_sec:aiParsed.slot_sec, items});
      }

      function orderLinkText() {
        return ['公演日=' + aiParsed.date, '会場=' + aiParsed.venue, '公演名=' + aiParsed.event_name, '持ち時間=' + formatSec(aiParsed.slot_sec)]
          .filter(s => s !== '会場=').concat(orderDraft.selected.items.map(x =>
            (x.type === 'MC' ? 'MC' : x.type + '=' + (x.song?.song_id || x.title)) + ' ' + formatSec(x.duration_sec)+(x.track_no?' Track='+x.track_no:''))).join('\n');
      }

      // Only these public fields are shared with Muse or displayed in a difference report.
      function publicRows(rows) {
        return rows.map(r => ({
          order_no:r.order_no, track_no:String(r.track_no || ''), type:r.type, song_id:r.song_id ?? '', title:r.title, duration_sec:r.duration_sec
        }));
      }

      function reviewedOrder(prop) {
        return {
          slot_sec:prop.slot_sec,
          rows:prop.items.map((x,i) => ({
            order_no:i+1, track_no:x.track_no || '', type:x.type, song_id:x.song?.song_id ?? '', title:x.title, duration_sec:x.duration_sec
          }))
        };
      }

      function snapshot(data, eventId) {
        const ev = data.events.find(e => e.event_id === eventId);
        if (!ev) return null;
        const rows = data.rows.filter(r => r.event_id === eventId).sort((a,b) => a.order_no - b.order_no);
        return {slot_sec:ev.slot_sec, rows:publicRows(rows)};
      }

      function setlistSummary(list) {
        const total = list.rows.reduce((sum,r) => sum + Number(r.duration_sec), 0);
        return list.rows.length + '行・合計 ' + formatSec(total) + ' ／ ' + formatSec(list.slot_sec);
      }

      function orderDifference(expected, actual) {
        if (!actual) return '該当する公演IDがありません。';
        const fields = {order_no:'行順', track_no:'Track No', type:'区分', song_id:'曲ID', title:'曲名・内容', duration_sec:'時間'};
        const value = (key, v) => key === 'duration_sec' ? formatSec(v) : JSON.stringify(v ?? '');
        const diffs = [];
        if (expected.slot_sec !== actual.slot_sec) diffs.push('持ち時間　' + formatSec(expected.slot_sec) + ' → ' + formatSec(actual.slot_sec));
        if (expected.rows.length !== actual.rows.length) diffs.push('行数　' + expected.rows.length + ' → ' + actual.rows.length);
        for (let i=0; i<Math.max(expected.rows.length, actual.rows.length); i++) {
          const a = expected.rows[i], b = actual.rows[i];
          const changes = [];
          if (!a || !b) changes.push((a ? '不足　' : '追加　') + JSON.stringify((a || b).title));
          else for (const key of Object.keys(fields)) {
            if (a[key] !== b[key]) changes.push(fields[key] + ' ' + value(key,a[key]) + ' → ' + value(key,b[key]));
          }
          if (changes.length) diffs.push((i+1) + '行目　' + changes.join(' ／ '));
        }
        return diffs.join('\n');
      }

      function allOrdersDifference(expected, actual) {
        if (expected.events.length !== actual.events.length) return '公演数が一致しません。';
        for (const ev of expected.events) {
          const diff = orderDifference(snapshot(expected, ev.event_id),snapshot(actual, ev.event_id));
          if (diff) return ev.event_name + '（' + ev.event_id + '）\n' + diff;
        }
        return '';
      }

      function setlistResult(message, result = 'ok', scope = '', extra = {}) {
        forgetProof();
        clearProof($('editor-proof'));
        const box = $('setlist-check');
        box.textContent = message;
        box.dataset.result = result;
        box.hidden = !message;
        if (scope) showProof($('editor-proof'),scope,result === 'ok',message,extra);
      }

      function resetOrderCheck() {
        if (sheetPhase) return setlistResult(phaseMessages[sheetPhase],sheetPhase === 'checking' ? 'busy' : 'pending');
        setlistResult(state.sheet?.pendingCheck ? '送信後の照合が未完了です。再送せず「シートと照合」で再確認してください。' : '', 'pending');
      }

      function showSheetPhase(phase) {
        recordStage({preparing:'保存前の確認',saving:'送信',checking:'再取得・全項目照合'}[phase]);
        sheetPhase = phase;
        status(phaseMessages[phase]);
        resetOrderCheck();
        refreshPanel();
      }

      function verifyDeviceOrder(expected, ev) {
        try {
          const saved = JSON.parse(localStorage.getItem(draftKey(state.sheet?.id)));
          if (!saved || (saved.sheet?.id || '') !== (state.sheet?.id || '')) return '保存先を確認できません。';
          return orderDifference(expected, snapshot(saved, ev.event_id));
        } catch {
          return '端末から読み戻せませんでした。';
        }
      }

      function confirmDeviceOrder(expected, ev) {
        const diff = verifyDeviceOrder(expected,ev);
        if (diff) {
          setlistResult('端末の照合に失敗しました。再登録せず、内容を確認してください。\n登録前 → 読み戻し\n' + diff, 'error','端末保存・表示中の公演');
          showToast('端末の照合に失敗しました');
          return false;
        }
        setlistResult('端末との照合一致　' + setlistSummary(expected) +
          (state.sheet ? '\nシートには未反映です。「進行表をシートに保存」で送信後に自動照合します。' : ''),'ok','端末保存・表示中の公演');
        return true;
      }

      function museSetlistText() {
        const ev = getCurrentEvent();
        const list = snapshot(state, ev.event_id);
        const labels = runningOrderLabels(list.rows);
        const total = list.rows.reduce((n,r) => n + Number(r.duration_sec), 0);
        const left = list.slot_sec - total;
        // Escape control characters, keeping one real TSV record per stage cue.
        const line = (...cells) => cells.map(cell => String(cell ?? '').replace(/\\/g,'\\\\')
          .replace(/\t/g,'\\t').replace(/\r/g,'\\r').replace(/\n/g,'\\n')).join('\t');
        const source = draftWriteFailed ? '編集中（端末保存失敗）' : !state.sheet ? '端末の進行表' :
          state.sheet.dirty ? 'シート用の端末下書き（未同期）' : 'シート連携中の端末データ';
        return [
          '【舞台裏セトリ】',
          line('データ元',source),
          line('アーティスト',state.artistName),
          line('公演名',ev.event_name),
          line('公演日',ev.date),
          line('会場',ev.venue),
          line('公演ID',ev.event_id,'rev.'+ev.revision),
          line('持ち時間',formatSec(list.slot_sec)),
          '',
          line('行','曲番','区分','曲ID','曲名・内容','時間','Track No'),
          ...list.rows.map((r,i) => line(r.order_no, r.type === '曲' ? labels[i] : '—', r.type, r.song_id || '—', r.title, formatSec(r.duration_sec),r.track_no || '—')),
          '',
          line('明細',cueSummary(list.rows)),
          line('合計',formatSec(total),left<0?'超過':'余裕',formatSec(Math.abs(left)))
        ].join('\n');
      }

      // Whitelist public fields. Keep sync status, internal notes and credentials out of the file.
      function trackCounts(rows) {
        const a=trackAnalysis(rows);
        return {track_target_count:a.targets,track_assigned_count:a.assigned,track_unset_count:a.missing,track_distinct_count:a.distinct};
      }
      function museReport() {
        const ev = getCurrentEvent();
        const list = snapshot(state,ev.event_id);
        const labels = runningOrderLabels(list.rows);
        const rows = list.rows.map((r,i) => ({
          order_no:r.order_no, song_no:r.type === '曲' ? Number(labels[i]) : null,
          type:r.type, song_id:r.song_id || null, title:r.title, duration_sec:r.duration_sec, track_no:r.track_no || null
        }));
        const total = rows.reduce((sum,r) => sum + r.duration_sec,0);
        return {
          schema_version:20,...trackCounts(rows),
          artist:state.artistName ?? '', event_id:ev.event_id, revision:ev.revision,
          event_name:ev.event_name, date:ev.date, venue:ev.venue ?? '',
          slot_sec:list.slot_sec, total_sec:total, remaining_sec:list.slot_sec - total,
          row_count:rows.length, ...countCues(rows), rows
        };
      }

      function filePart(value) {
        return Array.from(String(value || '未設定').trim().replace(/[\s\\/:*?"<>|\x00-\x1f]+/g,'-')).slice(0,26).join('');
      }
      function backupName(data) {
        const stamp = new Date(Date.parse(data.created_at)+9*3600000).toISOString().slice(0,19).replace(/[-:]/g,'').replace('T','-');
        const row=data.tables[1].find(r=>r[0]===data.event_id);
        const ev={date:row?.[1],event_name:row?.[3]};
        return ['backstage-draft',stamp+'JST',filePart(data.artist).slice(0,18),filePart(ev.date),filePart(ev.event_name).slice(0,24),'rev'+data.revision].join('_')+'.json';
      }
      function wrongReport(input) {
        if (input?.format === 'backstage-draft-1') return '下書き専用JSONです。シート連携の「JSONから復元」で確認してください。共有しないでください。';
        if (input?.checked_at && (input?.scope_id || input?.scope))
          return '検証結果・履歴JSONは照合できません。進行表からセトリJSON（setlist）を選んでください。';
        return '';
      }

      function jsonFile(report) {
        const source=JSON.stringify(report,null,2);
        const bytes=new TextEncoder().encode(source);
        const readback=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
        if (JSON.stringify(readback)!==JSON.stringify(report)) throw new Error('ファイル作成時の再照合に失敗しました。');
        return new Blob([bytes],{type:'application/json;charset=utf-8'});
      }

      // The most recent export is scoped to this tab and data source, never persisted.
      let recentJson=null;
      function downloadReport(report,prefix = 'setlist') {
        let file;
        try { file=jsonFile(report); }
        catch(err) {showToast(err.message);return false;}
        const link = document.createElement('a');
        link.href = URL.createObjectURL(file);
        const label=prefix==='backstage-draft'?'下書き':prefix==='setlist'?'セトリ':
          prefix==='verification' && report.scope_id==='sheet_all'?'検証結果':null;
        if (label) recentJson={label,file,id:state.sheet?.id,event:report.event_id,at:new Date()};
        link.download = prefix==='delivery-files'?'delivery-files-'+report.event_id+'-rev'+report.revision+'-'+report.phase+'-'+report.exported_at.replace(/\D/g,'')+'.json':
          prefix === 'device-check' ? 'device-check-v51-'+Date.now()+'.json' :
          prefix === 'backstage-draft' ? backupName(report) : prefix + '-' + String(report.event_id || 'unselected').replace(/[^\w-]/g,'_') + '-rev' + report.revision + '.json';
        document.body.append(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(link.href),60000);
        showToast(label?'JSONの生成内容を確認しました。保存後は「JSON確認・復元」でファイルを選択できます。':'記録用JSONのダウンロードを開始しました。');
        return true;
      }

      // No upload. A file read, pasted text and an in-memory round trip have different evidence.
      let jsonTurn=0, restoreCandidate=null;
      const jsonOut=$('json-output'), jsonPaste=$('json-paste');
      function resetJson() {
        jsonTurn++;
        restoreCandidate=null;
        $('json-cases-save').hidden=$('json-simulate').hidden=$('json-sim-result').hidden=true;
        $('json-sim-result').textContent='';
        $('json-restore').hidden=true;
        $('json-source').value='';
        jsonOut.textContent='読み込み待ち';
        delete jsonOut.dataset.valid;
      }
      function inspectJson(raw) {
        let data;
        try {data=JSON.parse(raw.trim().replace(/^\uFEFF/,''));}
        catch {throw new Error('JSONを読み取れません。元のファイルを選び直してください。');}
        if (data?.format==='backstage-draft-1') {
          if (!state.sheet) throw new Error('下書きJSONです。元のシートに接続してから確認してください。');
          const backup=validateBackup(data);
          const plan=planRestore(data,backup,data.event_id,'single');
          const msg=['下書きJSON　形式正常・対象シート一致',state.sheet.name,
            '曲マスター '+backup.songs.length+'件 ／ 公演 '+backup.events.length+'件 ／ 明細 '+backup.rows.length+'行',
            data.base_hash===state.sheet.hash?'基準データ一致':'基準変更あり。公演単位のみ復元できます。',
            '公演単位の復元シミュレーション成功',plan.review];
          return {ok:true,rows:backup.rows.length,text:msg.join('\n'),restore:true};
        }
        if (data?.run_id && data?.checkpoints) throw new Error('検証ZIPの目録です。照合するJSONを選んでください。');
        if (data?.manual && data?.environment) throw new Error('実機・ファイル確認の記録です。照合するJSONを選んでください。');
        if (data?.tested_at && data.cases?.[0]?.fixture!==undefined) throw new Error('セトリJSON自動検証の記録です。セトリ本体を選んでください。');
        if (data?.tested_at && data?.report_checks) throw new Error('総合テストの記録です。検証結果JSONを選んでください。');
        if (data?.tested_at && data?.cases) throw new Error('異常系テストの結果です。再照合には検証結果JSONを選んでください。');
        if (data?.checked_at && data?.checks) throw new Error('本番運用チェックの記録です。再照合には検証結果JSONを選んでください。');
        if (data?.checked_at && data?.stages) throw new Error('保存履歴JSONです。最終報告から検証結果JSONを選んでください。');
        if (data?.checked_at && data?.scope) {
          if (data.scope_id!=='sheet_all') throw new Error('公演単位の検証結果です。完全照合後に「最終報告を作成」からJSONを取得してください。');
          if (!proofReady()) throw new Error('検証結果JSONです。進行表で対象公演を選び「シートと照合」を実行してください。');
          const errors=[];
          compareVerification(currentProof(),data,'検証結果',errors);
          return {ok:!errors.length,rows:data.matched_rows,text:'検証結果JSON　'+(errors.length?
            '不一致\n'+errors.slice(0,12).join('\n')+'\n新しい照合では検証IDと日時が変わります。':'検証IDと全項目が一致\n'+data.verification_id)};
        }
        if (Array.isArray(data?.rows)) {
          const diff=compareReport(museReport(),data,{});
          return {ok:!diff,rows:data.rows.length,text:'セトリJSON　'+(diff || '表示中の公演と一致　'+data.row_count+'行')+
            (data.schema_version===undefined?'　旧形式を照合（省略したTrackは未設定）':'')};
        }
        throw new Error('種類を判別できません。セトリ・検証結果・下書きのJSONを選んでください。');
      }
      // Per-browser manual and observed evidence, separate for each display mode. Never log file names, account data or clipboard text.
      const deviceItems=['iPhone実機での操作','縦・横の切替','キーボード表示と入力','拡大とスクロール','カード・表・配布表','ホーム画面からの再起動','JSONファイル選択','ドラッグ＆ドロップ','復元後の内容','保存したPDFの本文','ZIP内の4種のPDF','共有先での受信','配布PDF・ZIPの再読込','検証ZIPの再読込'];
      const deviceMode=()=>navigator.standalone || matchMedia('(display-mode: standalone)').matches?'ホーム画面':'ブラウザ';
      const deviceKey='backstage.device.28.';
      function deviceScope(){
        return {app:$('app-version').textContent,mode:deviceMode(),run_id:state.sheet?readRun().run_id:'local',
          event_id:state.selectedEventId,revision:getCurrentEvent()?.revision,verification_id:currentProof()?.verification_id||null};
      }
      function deviceScopeKey(){
        const {mode,run_id,event_id,revision}=deviceScope();
        return deviceKey+JSON.stringify([mode,run_id,event_id,revision]);
      }
      function deviceEnvironment() {
        const ua=navigator.userAgent,v=window.visualViewport;
        const os=ua.match(/(?:iPhone OS|CPU OS|Android|Windows NT|Mac OS X) [\d._]+/)?.[0]?.replaceAll('_','.') || navigator.platform || '不明';
        return {mode:deviceMode(),os_hint:os,touch_points:navigator.maxTouchPoints||0,orientation:innerWidth>innerHeight?'横':'縦',
          visible_width:v?Math.round(v.width):null,iphone_hint:/iPhone/.test(ua),browser_hint:/CriOS|Chrome\//.test(ua)?'Chrome':/FxiOS|Firefox/.test(ua)?'Firefox':/Safari/.test(ua)?'Safari系':'不明',
          width:innerWidth,height:innerHeight,visible_height:v?Math.round(v.height):null,zoom:v?.scale??null,share_api:!!navigator.share};
      }
      function emptyDeviceCheck(){return {manual:{},observed:[]};}
      let deviceCheck=emptyDeviceCheck(),deviceLoaded='';
      function loadDevice(){
        const key=deviceScopeKey();
        if (deviceLoaded===key) return;
        deviceLoaded=key;
        deviceCheck=emptyDeviceCheck();
        try {
          const saved=JSON.parse(localStorage.getItem(key));
          if (saved?.manual && Array.isArray(saved.observed)) deviceCheck=saved;
        } catch {}
      }
      function keepDeviceCheck() {
        try {
          localStorage.setItem(deviceLoaded,JSON.stringify({...deviceCheck,...deviceScope(),saved_at:new Date().toISOString()}));
          const keys=Object.keys(localStorage).filter(k=>k.startsWith(deviceKey) && k!==deviceLoaded);
          if(keys.length>39) keys.map(k=>[k,JSON.parse(localStorage.getItem(k))?.saved_at||'']).sort((a,b)=>b[1].localeCompare(a[1]))
            .slice(39).forEach(([k])=>localStorage.removeItem(k));
          return true;
        } catch {$('device-hint').textContent='記録は再読み込みすると消えます。';return false;}
      }
      function deviceHistory(){
        const past=[];
        try{
          for(const k of Object.keys(localStorage)){
            if(k===deviceLoaded || !(k.startsWith(deviceKey)||k.startsWith('backstage.device.27.')||k.startsWith('backstage.device.26.')||k.startsWith('backstage.device.25.')||k.startsWith('backstage.device.24.')||k.startsWith('backstage.device.23.')||k.startsWith('backstage.device.22.')||k.startsWith('backstage-v20-checks.'))) continue;
            const saved=JSON.parse(localStorage.getItem(k));
            const at=saved?.saved_at||saved?.observed?.[0]?.at;
            if(!at) continue;
            past.push([at,[jst(at),saved.app||'旧版・バージョン情報未保存',saved.mode||k.split('.').pop(),saved.event_id,
              saved.run_id?.slice(0,8),'手動成功 '+Object.values(saved.manual||{}).filter(i=>i.result==='成功').length+'件'].filter(Boolean).join(' ／ ')]);
          }
        }catch{}
        return past.sort((a,b)=>b[0].localeCompare(a[0])).map(p=>p[1]).join('\n')||'過去の記録はありません。';
      }
      function recordDevice(action,outcome,detail={}) {
        loadDevice();
        deviceCheck.observed.unshift({...deviceScope(),at:new Date().toISOString(),mode:deviceMode(),action,outcome,...detail});
        deviceCheck.observed.length=Math.min(deviceCheck.observed.length,30);
        keepDeviceCheck();
      }
      function showEnvironment(){
        if (!$('device-dialog').open) return;
        const env=deviceEnvironment();
        $('device-env').textContent=[env.mode,env.os_hint+' ／ '+env.browser_hint+'（推定）',env.orientation,'タッチ点数 '+env.touch_points,env.width+' × '+env.height+'px',
          '表示領域の高さ '+(env.visible_height??'不明')+'px','倍率 '+(env.zoom??'不明'),
          '共有API '+(env.share_api?'あり':'なし')].join(' ／ ');
      }
      const deviceTips=[
        '実際のiPhoneで公演を開きます。PCのプレビューは対象外です。',
        '縦向きと横向きで曲名とボタンが隠れないか確認します。',
        '下のキーボード表示テスト欄を開き、入力と閉じる操作を試します。',
        '拡大し、スクロールで最後の行まで移動します。',
        '同じ公演でカード・表・配布表の曲順とMC位置を比較します。',
        'ホーム画面のアイコンから再起動し、公演と下書きを確認します。',
        '書き出したJSONを選択し、照合結果を確認します。',
        'ファイルをドロップし、読み取り結果を確認します。',
        'テスト用データの復元結果だけを確認します。模擬テストは含めません。',
        '保存先からPDFを開き、全ページの曲順と用途表示を確認します。',
        'ZIPを展開し、4種類の配布先と表示列を確認します。',
        '相手から実際に受信の連絡があった場合だけ成功にします。',
        'この端末で保存したPDFと配布ZIPを再選択し、一致を確認します。',
        '検証ZIPを保存後に再選択し、収録件数と検証IDを確認します。'
      ];
      function nextDeviceItem(){
        return deviceItems.findIndex(k=>!deviceCheck.manual[k]||deviceCheck.manual[k].result==='未確認');
      }
      $('device-resume').onclick=()=>{
        const i=nextDeviceItem();
        if(i<0)return;
        const menu=$('device-list').querySelectorAll('select')[i];
        menu.scrollIntoView({block:'center'});menu.focus();
      };
      $('device-save-progress').onclick=()=>{loadDevice();if(keepDeviceCheck())$('device-dialog').close();};
      function deviceProgress() {
        const count=deviceItems.filter(k=>!deviceCheck.manual[k] || deviceCheck.manual[k].result==='未確認').length;
        const scope=deviceScope();
        const next=nextDeviceItem();
        $('device-resume').disabled=next<0;
        $('device-next').textContent=next<0?'すべて記録済みです。要改善・対象外は成功数に含めません。':
          (next+1)+' / '+deviceItems.length+'　'+deviceItems[next]+'\n'+deviceTips[next];
        $('device-progress').textContent=[scope.app,scope.event_id,'検証 '+scope.run_id.slice(0,8),scope.verification_id?'ID '+scope.verification_id.slice(0,8):'現在の照合なし'].join(' ／ ')+'　'+deviceMode()+'の手動確認　未確認 '+count+' / '+deviceItems.length+'項目';
      }
      $('device-filter').onchange=showDeviceChecks;
      function showDeviceChecks() {
        loadDevice();
        showEnvironment();
        $('device-past').textContent=deviceHistory();
        const ledger=deliveryReport(),status=dispatchInfo(ledger);
        $('device-delivery-state').textContent='この公演の配布記録　実ファイル一致 '+ledger.summary.verified+'件 ／ 未確認 '+ledger.summary.unverified+
          '件　共有承認 '+status.approved+'件 ／ 共有操作 '+status.shared+'件 ／ 受信確認 '+status.received+'件'+
          '\n'+allOutputs(ledger).filter(o=>o.current&&inScope(o)&&!o.members).map(o=>o.role+' '+o.output_id.slice(0,8)+'　'+
            (o.received_at?'受信確認 '+jst(o.received_at):o.actions?.some(a=>a.action.startsWith('共有操作完了'))?'受信待ち':'共有未確認')).join('\n');
        showCombined();
        const items=deviceItems.map(text=>{
          const label=document.createElement('div'),menu=document.createElement('select');
          label.className='device-item';menu.setAttribute('aria-label',text);
          for (const option of ['未確認','成功','要改善','対象外']) menu.add(new Option(option,option));
          menu.value=deviceCheck.manual[text]?.result || '未確認';
          label.hidden=$('device-filter').checked && menu.value!=='未確認';
          const reason=document.createElement('input');
          reason.type='text';reason.maxLength=100;reason.placeholder='理由（個人情報は入力しない）';
          reason.setAttribute('aria-label',text+'の理由');reason.value=deviceCheck.manual[text]?.reason||'';
          reason.hidden=menu.value==='成功';
          const stamp=document.createElement('small');
          const updateStamp=()=>{const item=deviceCheck.manual[text];stamp.textContent=item?.at?item.app+'　'+jst(item.at)+'　'+item.mode:'';};
          updateStamp();
          reason.oninput=()=>{
            loadDevice();
            deviceCheck.manual[text]={...deviceScope(),result:menu.value,at:nowISO(),reason:reason.value,environment:deviceEnvironment()};
            keepDeviceCheck();updateStamp();
          };
          reason.onchange=()=>{showCombined();refreshVerdict();};
          menu.onchange=()=>{
            loadDevice();
            if(menu.value==='成功'&&text===deviceItems[0]&&!deviceEnvironment().iphone_hint){
              menu.value=deviceCheck.manual[text]?.result||'未確認';$('device-hint').textContent='iPhone実機の操作はiPhoneから記録してください。';return;
            }
            reason.hidden=menu.value==='成功';
            deviceCheck.manual[text]={...deviceScope(),result:menu.value,at:nowISO(),reason:reason.hidden?'':reason.value,environment:deviceEnvironment()};
            updateStamp();
            keepDeviceCheck();showCombined();refreshVerdict();
            if ($('device-filter').checked) showDeviceChecks();
            else deviceProgress();
          };
          const title=document.createElement('label');title.textContent=text;
          title.htmlFor=menu.id='device-step-'+deviceItems.indexOf(text);
          label.append(title,menu,stamp,reason);
          const tip=document.createElement('small');tip.textContent=deviceTips[deviceItems.indexOf(text)];
          tip.hidden=true;label.append(tip);
          menu.onfocus=()=>{tip.hidden=false;};menu.onblur=()=>{tip.hidden=true;};
          return label;
        });
        $('device-list').replaceChildren(...items);
        deviceProgress();
        $('device-log').textContent=deviceCheck.observed.map(r=>[jst(r.at),r.action,r.outcome,Number.isSafeInteger(r.rows)?r.rows+'行':'',r.bytes?r.bytes+' B':'',
          r.before?'曲／公演／明細 '+r.before.join('/')+' → '+r.after.join('/'):''].filter(Boolean).join('　')).join('\n') || '操作記録はありません。';
      }
      window.visualViewport?.addEventListener('resize',showEnvironment);
      window.addEventListener('resize',showEnvironment);
      $('device-open').onclick=()=>{closeSidebar();$('device-dialog').showModal();showDeviceChecks();};
      $('device-dialog').onclose=()=>{keyboardStart=null;$('device-keyboard').value='';refreshVerdict();};
      $('device-clear').onclick=async()=>{
        if (!await ask('この表示モードの今回の確認記録を消去しますか？','実機の手動確認と操作記録を消去します。','公演やシートには影響しません。','確認記録を消去')) return;
        deviceCheck=emptyDeviceCheck();keepDeviceCheck();
        $('touch-result').textContent=$('keyboard-result').textContent='';
        showDeviceChecks();
      };
      function deviceReport(){loadDevice();return {...deviceScope(),checked_at:new Date().toISOString(),
        data_hash:proofReady()?state.sheet.hash:null,device_id:deviceId,
        live_guide:guideReport(),environment:deviceEnvironment(),manual:Object.fromEntries(deviceItems.map(k=>[k,deviceCheck.manual[k]||{result:'未確認',reason:''}])),
        observed:deviceCheck.observed,scope:'この端末の表示モード別記録。実機判定は手動。保存要求とファイルの内容確認は別項目。'};}
      $('check-device').onclick=()=>{
        $('device-filter').checked=true;
        $('device-dialog').showModal();
        showDeviceChecks();
      };
      $('device-json').onclick=()=>{
        $('device-dialog').close();
        if($('final-dialog').open)$('final-dialog').close();
        openJson();
      };
      $('device-delivery').onclick=()=>{
        $('device-dialog').close();
        if($('final-dialog').open)$('final-dialog').close();
        document.querySelector('[data-tab="handout"]').click();
        showLedger();
        $('actual-files').open=true;
        $('actual-files').scrollIntoView({block:'center'});
      };
      $('device-export').onclick=()=>downloadReport(deviceReport(),'device-check');
      const deviceId=(()=>{
        try{
          const k='backstage.device-id.23',id=localStorage.getItem(k)||crypto.randomUUID();
          localStorage.setItem(k,id);return id;
        }catch{return crypto.randomUUID();}
      })();
      const importKey=()=> 'backstage.imports.28.'+JSON.stringify([state.selectedEventId,getCurrentEvent()?.revision,proofReady()?state.sheet.hash:null]);
      function importedRecords(){
        try{return JSON.parse(sessionStorage.getItem(importKey())||'[]');}catch{return [];}
      }
      function deviceGroup(r){
        const results=deviceItems.map(k=>r.manual[k].result);
        const source_ids=Object.fromEntries(deviceItems.map(k=>[k,r.manual[k].verification_id||null]));
        return {device_id:r.device_id,mode:r.mode,run_id:r.run_id,verification_id:r.verification_id,checked_at:r.checked_at,
          app:r.app,live_guide:readGuide(r.live_guide),manual_details:Object.fromEntries(deviceItems.map(k=>[k,{at:r.manual[k].at||null,
            reason:String(r.manual[k].reason||'').slice(0,100)}])),
          source_ids,iphone_hint:r.environment.iphone_hint,browser_hint:r.environment.browser_hint,
          results:Object.fromEntries(deviceItems.map((k,i)=>[k,results[i]])),
          success:results.filter(v=>v==='成功').length,remaining:deviceItems.filter((k,i)=>['未確認','要改善'].includes(results[i]))};
      }
      function modeSummary(groups){
        return Object.fromEntries(['Safari','ホーム画面PWA'].map(label=>{
          const rows=groups.filter(g=>g.iphone_hint&&(label==='Safari'?g.mode==='ブラウザ'&&g.browser_hint==='Safari系':g.mode==='ホーム画面'));
          return [label,rows.map(g=>({device_id:g.device_id,source:g.source?'取り込み・自己申告':'この端末',
            checked_at:g.checked_at,app:g.app,operation:g.results[deviceItems[0]],success:g.success,remaining:g.remaining.length}))];
        }));
      }
      function modeText(summary){
        return Object.entries(summary).map(([mode,rows])=>mode+'　'+(rows.map(r=>r.source+' '+r.device_id.slice(0,8)+' 操作'+r.operation+'／成功'+r.success+'件').join('、')||'実機未確認')).join('\n');
      }
      function combinedReport(){
        const r=deviceReport();
        const local=deviceGroup(r),imported=importedRecords();
        return {...deviceScope(),data_hash:r.data_hash,local,imported,iphone_modes:modeSummary([local,...imported]),scope:'取り込み分は自己申告。自動テストや当端末の成功件数には含めません。'};
      }
      $('iphone-open').onclick=()=>{
        const guide=$('iphone-guide');guide.open=true;guide.scrollIntoView({block:'start'});
      };
      $('device-to-list').onclick=()=>$('device-progress').scrollIntoView({block:'start'});
      $('device-to-import').onclick=()=>{
        $('device-import-panel').open=true;$('device-import-panel').scrollIntoView({block:'start'});
      };
      function iphoneProgress(local,imported){
        const modes=[['Safari','ブラウザ'],['ホーム画面PWA','ホーム画面']];
        $('device-modes').replaceChildren(...modes.map(([label,mode])=>{
          const box=document.createElement('section'),head=document.createElement('b');
          head.textContent=label;box.append(head);
          const rows=[local,...imported].filter(r=>r.mode===mode&&r.iphone_hint&&(mode!=='ブラウザ'||r.browser_hint==='Safari系'));
          if(!rows.length)box.append('\n実機記録なし ／ 未確認');
          for(const r of rows){
            const bar=document.createElement('progress'),count=deviceItems.length;
            bar.max=count;bar.value=count-r.remaining.length;
            bar.setAttribute('aria-label',label+'の確認済み項目');
            box.append('\n'+(r===local?'この端末':'自己申告')+' '+r.device_id.slice(0,8)+' ／ 実機操作 '+r.results[deviceItems[0]],
              bar,'成功 '+r.success+' ／ 未確認・要改善 '+r.remaining.length+' ／ 対象外 '+(count-r.success-r.remaining.length));
          }
          return box;
        }));
      }
      function showCombined(){
        const {local,imported}=combinedReport();
        iphoneProgress(local,imported);
        $('device-combined').textContent=[local,...imported].map((r,i)=>
          [i?'取り込み・自己申告':'この端末',r.device_id.slice(0,8),r.mode,r.browser_hint,r.iphone_hint?'iPhone候補':'機種未判定',
           '成功 '+r.success+' / '+deviceItems.length,'ライブ前の自己申告 '+(r.live_guide?.success||0)+' / '+guideSteps.length,'未確認・要改善 '+(r.remaining.join('、')||'なし')].join(' ／ ')).join('\n');
      }
      $('device-import').onchange=e=>{
        const files=Array.from(e.target.files);e.target.value='';
        importDevices(files,'file');
      };
      $('device-read').onclick=()=>importDevices([new Blob([$('device-paste').value])],'paste');
      $('device-dialog').addEventListener('close',()=>{$('device-paste').value='';$('import-status').textContent='';});
      async function importDevices(files,method){
        const key=importKey(),rows=importedRecords(),scope=deviceScope();
        const messages=[];
        $('import-status').textContent='確認記録を照合中…';
        for(const [i,file] of files.entries()){
          try{
            if(file.size>1500000)throw Error('容量超過');
            const r=JSON.parse(await file.text());
            if(!proofReady()||r.data_hash!==state.sheet.hash||r.app!==scope.app || r.event_id!==scope.event_id || r.revision!==scope.revision)
              throw Error('現在の照合済みデータ・版・公演と一致しません');
            if(!['ブラウザ','ホーム画面'].includes(r.mode)||r.environment?.mode!==r.mode||
              !['Chrome','Firefox','Safari系','不明'].includes(r.environment.browser_hint)||typeof r.environment.iphone_hint!=='boolean'||
              ![r.device_id,r.run_id,r.verification_id].every(id=>typeof id==='string'&&/^[a-f0-9-]{36}$/i.test(id))||
              new Date(r.checked_at).toISOString()!==r.checked_at||
              !deviceItems.every(k=>['成功','未確認','要改善','対象外'].includes(r.manual?.[k]?.result)))throw Error('確認記録の形式が違います');
            const row={...deviceGroup(r),source:method};
            const idx=rows.findIndex(x=>x.mode===row.mode&&x.device_id===row.device_id&&x.run_id===row.run_id);
            if(row.device_id===deviceId&&row.mode===scope.mode&&row.run_id===scope.run_id)throw Error('この端末の同じ記録は重複集計しません');
            if(idx<0)rows.push(row);
            else if(rows[idx].checked_at===row.checked_at)throw Error('同じ記録は重複集計しません');
            else if(rows[idx].checked_at<row.checked_at)rows[idx]=row;
            else throw Error('新しい記録を維持しました');
            messages.push((i+1)+'件目　取り込み済み');
          }catch(err){messages.push((i+1)+'件目　'+(err instanceof SyntaxError?'JSONを読み取れません':err.message));}
        }
        if(key!==importKey()||deviceScope().verification_id!==scope.verification_id)return;
        if(method==='paste')$('device-paste').value='';
        try{sessionStorage.setItem(key,JSON.stringify(rows));$('import-status').textContent=messages.join('\n');}
        catch{$('import-status').textContent='取り込み記録を保存できません。';}
        showCombined();
      };
      $('device-summary').onclick=()=>downloadReport(combinedReport(),'device-summary');
      $('device-forget').onclick=()=>{sessionStorage.removeItem(importKey());$('import-status').textContent='';showCombined();};
      const dataCounts=d=>[d.songs.length,d.events.length,d.rows.length];

      let restoreRoute;
      async function checkJson(source,file) {
        resetJson();
        const turn=jsonTurn;
        const route=source.startsWith('生成')?'生成内容の再確認':source.split('　')[0];
        try {
          let raw=jsonPaste.value;
          if(file) {
            try {raw=new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer());}
            catch {throw new Error('ファイルを読み取れません。UTF-8のJSONを選択してください。');}
          }
          raw=raw.trim().replace(/^\uFEFF/,'');
          if (turn!==jsonTurn) return;
          const result=inspectJson(raw);
          const kind=result.restore?'下書き':result.text.startsWith('検証')?'検証結果':'セトリ';
          recordDevice(route+'・'+kind,result.restore?'復元シミュレーション成功':result.ok?'一致':'不一致',
            {rows:Number.isSafeInteger(result.rows)?result.rows:null,bytes:file?.size??null});
          if (result.restore) {
            restoreRoute=route;
            restoreCandidate=raw;
            $('json-simulate').hidden=$('json-restore').hidden=false;
          }
          jsonOut.dataset.valid=String(result.ok);
          jsonOut.textContent=source+'　'+raw.length+'文字\n'+result.text;
        } catch(err) {
          if (turn!==jsonTurn) return;
          recordDevice(route,'読込または検証失敗');
          jsonOut.dataset.valid='false';
          jsonOut.textContent=source+'\n'+err.message+'\nファイル選択が難しい場合は元のJSON全文を貼り付けてください。';
        } finally {
          if (turn===jsonTurn) jsonPaste.value='';
        }
      }
      async function testJson() {
        resetJson();
        jsonPaste.value='';
        const turn=jsonTurn;
        const results=['生成データの自己検証　／　実ファイルの再選択は未確認'];
        let valid=true;
        for (const [label,get] of [['セトリ',museReport],['検証結果',()=>proofReady()?currentProof():null],
          ['下書き',()=>state.sheet?draftBackup():null]]) {
          try {
            const item=get();
            if (!item) {results.push(label+'　未確認（'+(label==='検証結果'?'シートの完全照合が必要です':'シート未接続')+'）');continue;}
            const raw=await jsonFile(item).text();
            if (turn!==jsonTurn) return;
            const check=inspectJson(raw);
            recordDevice('生成データの自己検証・'+label,check.ok?'成功':'不一致');
            results.push(check.text);
            valid=valid&&check.ok;
          } catch(err) {valid=false;results.push(label+'　'+err.message);}
        }
        jsonOut.dataset.valid=String(valid);
        jsonOut.textContent=results.join('\n\n');
      }
      function openJson() {
        if (busy) return;
        closeSidebar();
        resetJson();
        if (recentJson && recentJson.id!==state.sheet?.id) recentJson=null;
        $('json-latest').disabled=!recentJson;
        $('json-recent').textContent=recentJson?'直前の生成内容　'+recentJson.label+'　'+recentJson.event+'　'+jst(recentJson.at)+'（このタブのみ）':'このタブでJSONを保存すると生成内容を再確認できます。';
        $('json-dialog').showModal();
      }
      $('json-open').onclick=$('json-sheet').onclick=openJson;
      $('json-dialog').onclose=()=>{resetJson();jsonPaste.value='';$('json-dialog').classList.remove('dragging');};
      $('json-clear').onclick=()=>{resetJson();jsonPaste.value='';};
      jsonPaste.oninput=resetJson;
      $('json-latest').onclick=()=>{
        if (!recentJson || recentJson.id!==state.sheet?.id) return resetJson();
        checkJson('生成内容を再読込（端末に保存したファイルは未確認）',recentJson.file);
      };
      $('json-test').onclick=testJson;
      $('json-pick').onclick=()=>$('json-source').click();
      $('json-run').onclick=()=>checkJson('貼り付け　／　ファイル再選択は未確認');
      const readFiles=(files,method='ファイル選択')=>{
        if (files?.length===1) return checkJson(method+'　実ファイルを読み込み　'+files[0].name,files[0]);
        resetJson();jsonOut.textContent='ファイルを1件選択してください。';
      };
      $('json-source').onchange=e=>readFiles(e.target.files);
      $('json-dialog').ondragover=e=>{e.preventDefault();$('json-dialog').classList.add('dragging');};
      $('json-dialog').ondragleave=()=>$('json-dialog').classList.remove('dragging');
      $('json-dialog').ondrop=e=>{e.preventDefault();$('json-dialog').classList.remove('dragging');readFiles(e.dataTransfer.files,'ドロップ');};
      $('json-restore').onclick=()=>{
        const raw=restoreCandidate;
        if (!raw || busy) return;
        $('json-dialog').close();
        run(()=>restoreBackup(raw,restoreRoute));
      };

      // Training only: isolated fixture. No state, persistence or transport access.
      function runTrial(mode) {
        const before={songs:[{song_id:'DEMO',title:'練習曲',type:'曲',duration_sec:180}],
          events:[{event_id:'TEST',date:'2027-01-01',venue:'練習会場',event_name:'練習公演',revision:1,slot_sec:2000}],
          rows:Array.from({length:10},(_,i)=>({event_id:'TEST',row_id:'line'+i,order_no:i+1,type:'曲',
            song_id:'DEMO',title:'練習曲',duration_sec:180}))};
        const next=structuredClone(before);
        switch(mode) {
          case 'event': next.events=[];next.rows=[];break;
          case 'row': next.rows.pop();break;
          case 'song': next.songs=[];break;
          case 'duplicate': {
            const copy={...before.events[0],event_id:'COPY'};
            return before.events.some(e=>eventKey(e)===eventKey(copy)) ?
              '同日・同会場・同名の公演があります。\n公演履歴を確認し、同じ公演なら新規登録を中止してください。' : '';
          }
          case 'other':
          case 'conflict': {
            const other=structuredClone(before);
            if (mode==='other') other.events[0].revision++;
            else other.rows[0].title='別の曲';
            const diff=changesForSave(next,other,true);
            return '競合を検出　保存を中止\n'+diff.details.join('\n')+'\n下書きを退避し、最新のシートと比較してください。';
          }
          case 'network':
            return '送信結果が不明です。\n再送せず、接続を回復して「シートと照合」で登録状況を確認してください。';
          case 'mismatch': {
            const actual=structuredClone(next);
            actual.rows[0].duration_sec++;
            const check=verifyWrite(before,next,actual);
            return '送信済み・照合不一致\n'+check.text+'\n'+check.unexpected_details.join('\n')+'\n再送せず、差分と保存履歴を確認してください。';
          }
        }
        const changes=changesForSave(before,next);
        return deletionWarning(changes)+'\n'+changes.text+'\n'+(mode==='song'?
          'この曲は10行で使用中です。参照先を確認するまで削除しないでください。':'意図しない削除は保存をキャンセルしてください。');
      }
      $('trial-open').onclick=()=>{
        closeSidebar();$('trial-dialog').showModal();$('trial-case').onchange();
      };
      $('trial-case').onchange=()=>{const out=$('trial-result');delete out.dataset.valid;out.textContent='「警告を確認」で結果を表示します。';};
      $('trial-run').onclick=()=>{
        const out=$('trial-result');
        out.dataset.valid='false';
        out.textContent='【練習用】'+runTrial($('trial-case').value)+'\n\n実データの変更・送信はありません。';
      };

      function compareReport(original, input, counts) {
        const record = v => v !== null && typeof v === 'object' && !Array.isArray(v);
        if (!record(input) || !Array.isArray(input.rows)) {
          return 'rows 配列がありません。「Muse用JSONをコピー」で取得した形式を使用してください。';
        }
        const names = {
          schema_version:'形式バージョン',track_target_count:'Track対象',track_assigned_count:'Track設定済み',
          track_unset_count:'Track未設定',track_distinct_count:'Track番号の種類',
          artist:'アーティスト', event_id:'公演ID', revision:'リビジョン', event_name:'公演名',
          date:'公演日', venue:'会場', slot_sec:'持ち時間', total_sec:'合計時間', remaining_sec:'余裕時間',
          row_count:'行数', song_count:'通常楽曲数', order_no:'行番号', song_no:'曲番', type:'区分',
          song_id:'曲ID', track_no:'Track No', title:'曲名・内容', duration_sec:'演奏時間',
          ec_count:'EC曲数',se_count:'SE回数',mc_count:'MC回数',other_count:'その他件数'
        };
        const display = (key,v) => {
          if (v === undefined) return '項目なし';
          if (key.endsWith('_sec') && Number.isSafeInteger(v)) return formatSec(v);
          if (v !== null && typeof v === 'object') return '形式エラー';
          return JSON.stringify(v);
        };
        const compareFields = (expected, received) => {
          const changes = [];
          for (const key of Object.keys(expected)) {
            if (key === 'rows') continue;
            if (expected[key] !== received[key]) {
              changes.push(names[key] + '　' + display(key,expected[key]) + ' → ' + display(key,received[key]));
            }
          }
          if (Object.keys(received).some(key => !Object.hasOwn(expected,key))) changes.push('指定外の項目があります');
          return changes;
        };
        // v12 has no separate counts for non-song rows. Still compare every original field and cue.
        const extendedKeys = ['ec_count','se_count','mc_count','other_count'];
        const oldFormat=!Object.hasOwn(input,'schema_version') &&
          Object.keys(trackCounts([])).every(k=>!Object.hasOwn(input,k));
        const legacy = oldFormat && extendedKeys.every(k=>!Object.hasOwn(input,k));
        if (oldFormat) {
          // Only omitted blanks may be filled in. Never infer an assigned number from the current show.
          input={...input,schema_version:20,rows:input.rows.map(r=>record(r)?{track_no:null,...r}:r)};
          Object.assign(input,trackCounts(input.rows.filter(record)));
        }
        const expected = {...original};
        if (legacy) for (const key of extendedKeys) delete expected[key];
        const header = compareFields(expected,input);
        const diffs = [];
        const count = Math.max(original.rows.length,input.rows.length);
        // Preserve the supplied array order. Sorting would hide swapped cues.
        for (let i=0; i<count; i++) {
          const a = original.rows[i], b = input.rows[i];
          const changes = !a ? ['余分な行'] : b === undefined ? ['行がありません'] :
            !record(b) ? ['行の形式が正しくありません'] : compareFields(a,b);
          if (changes.length) diffs.push((i+1) + '行目　' + changes.join('\n　　　'));
        }
        if (input.rows.length !== original.row_count) header.push('入力された明細は ' + input.rows.length + '行です。');
        if (input.rows.every(r => Number.isSafeInteger(r?.duration_sec) && r.duration_sec >= 0)) {
          const total = input.rows.reduce((sum,r) => sum + r.duration_sec,0);
          if (total !== original.total_sec || total !== input.total_sec) {
            const delta = total - original.total_sec;
            header.push('明細の再計算　' + formatSec(original.total_sec) + ' → ' + formatSec(total) +
              '（差 ' + (delta > 0 ? '+' : '') + delta + '秒）');
            if (total !== input.total_sec) header.push('入力の合計時間と明細の合計が一致しません。');
          }
        }
        counts.matched_rows = count-diffs.length;
        counts.mismatched_rows = diffs.length;
        if (!header.length && !diffs.length) return '';
        return ['不一致　' + (count-diffs.length) + '行一致・' + diffs.length + '行不一致',
          '進行表 → 報告内容', ...header, ...diffs].join('\n');
      }

      // Results are transient and bound to the exact comparison on screen.
      function clearProof(box) {
        box.replaceChildren();
        box.hidden = true;
      }

      function showProof(box, scope, matched, message, counts = {}) {
        const data = museReport();
        const {rows, ...summary} = data;
        const report = {
          app:'舞台裏セトリ v51', checked_at:new Date().toISOString(), scope, matched,
          ...summary, ...counts, result:message
        };
        if (counts.scope_id==='sheet_all') {
          report.preservation_source=report.preservation?(report.phase==='after_save'?'this_save':'previous_save'):'unavailable';
          rememberProof(report);
        }
        const text = [
          counts.verification_id ? '検証ID　'+counts.verification_id : '',
          '【舞台裏セトリ v51 検証レポート】', '照合対象　' + scope, '照合日時　' + report.checked_at,
          '判定　' + (matched ? '一致' : '不一致'), '進行表　' + data.artist + ' ／ ' + data.event_name,
          [data.date,data.venue,data.event_id,'rev.'+data.revision].join(' ／ '),
          cueSummary(rows),'合計 ' + formatSec(data.total_sec) + ' ／ 持ち時間 ' + formatSec(data.slot_sec) +
          (data.remaining_sec < 0 ? ' ／ 超過 ' : ' ／ 余裕 ') + formatSec(Math.abs(data.remaining_sec)),
          counts.selected_matched_rows===undefined ? '' : '表示中の公演の明細　一致 '+counts.selected_matched_rows+'行 ／ 不一致 '+counts.selected_mismatched_rows+'行',
          counts.matched_rows === undefined ? '' : (counts.groups ? '全公演の明細　' : '') + '一致 ' + counts.matched_rows + '行 ／ 不一致 ' + counts.mismatched_rows + '行',
          message,
          ...(counts.changes?.details.length && !message.includes(counts.changes.details[0]) ? ['変更の詳細',...counts.changes.details] : [])
        ].join('\n');
        const title = document.createElement('strong');
        title.textContent = '検証レポート　' + scope;
        const feedback = document.createElement('span');
        feedback.setAttribute('role','status');
        const fallback = document.createElement('textarea');
        fallback.readOnly = fallback.hidden = true;
        fallback.setAttribute('aria-label','手動コピー用テキスト');
        async function copy(value) {
          try {
            await navigator.clipboard.writeText(value);
            feedback.textContent = 'コピーしました';
            fallback.hidden = true;
          } catch {
            fallback.value = value;
            fallback.hidden = false;
            fallback.focus();
            fallback.select();
            feedback.textContent = '選択した全文をコピーしてください。';
          }
        }
        function action(label,fn) {
          const button = document.createElement('button');
          button.type = 'button';
          button.textContent = label;
          button.onclick = fn;
          box.append(button);
        }
        clearProof(box);
        box.append(title);
        action('検証結果をコピー',()=>copy(text));
        action('検証結果をJSONで保存',()=>downloadReport(report,'verification'));
        if (matched) {
          const setlist = museSetlistText();
          action('照合済みセトリをコピー',()=>copy(setlist));
        }
        box.append(feedback,fallback);
        function preview(label,value,json = false) {
          const panel = document.createElement('details');
          const toggle = document.createElement('summary');
          toggle.textContent = label;
          const pre = document.createElement('pre');
          pre.tabIndex = 0;
          if (json) pre.dataset.json = '';
          pre.textContent = value;
          panel.append(toggle,pre);
          box.append(panel);
        }
        preview('検証レポート全文を表示',text);
        preview('検証結果のJSONを表示',JSON.stringify(report,null,2),true);
        box.hidden = false;
      }

      let fileRead = 0;
      function resetFile() {
        ++fileRead;
        $('report-file').value = '';
        $('file-note').textContent = 'ここにドラッグ＆ドロップもできます';
        $('muse-report').classList.remove('dragging');
      }

      async function loadReportFile(files,method='ファイル選択') {
        const file = files[0];
        const single = files.length === 1;
        resetFile();
        const token = fileRead;
        $('report-input').value = '';
        clearReportResult();
        const note = $('file-note');
        if (!single || !/\.json$/i.test(file.name)) {
          note.textContent = 'セトリの .json ファイルを1つ選択してください。';
          return;
        }
        note.textContent = '読み込み中…';
        let text;
        try { text = await file.text(); }
        catch {
          if (token===fileRead) recordDevice(method+'・報告照合','読込失敗');
          if (token === fileRead) note.textContent = 'ファイルを読み取れません。もう一度選択してください。';
          return;
        }
        if (token !== fileRead || !$('muse-report').open) return;
        if (!text.trim()) { note.textContent = 'ファイルが空です。'; return; }
        note.textContent = file.name;
        $('report-input').value = text;
        verifyReport(method);
      }


      function clearReportResult() {
        clearProof($('report-proof'));
        $('report-result').hidden = true;
        $('report-result').textContent = '';
        $('btn-verified-json').hidden = true;
        $('btn-verified-json').onclick = null;
        $('btn-compare-json').disabled = !$('report-input').value.trim();
      }

      function verifyReport(method) {
        clearReportResult();
        const result = $('report-result');
        const original = museReport();
        const text = $('report-input').value.trim().replace(/^```(?:json)?\s*([\s\S]*?)\s*```$/i,'$1');
        let diff;
        const counts = {};
        try {
          const parsed = JSON.parse(text);
          diff = wrongReport(parsed) || compareReport(original,parsed,counts);
          if (parsed?.format === 'backstage-draft-1') $('report-input').value = '';
        }
        catch (e) {
          if (!(e instanceof SyntaxError)) throw e;
          diff = 'JSONを読み取れません。説明文を除き、先頭の { から最後の } までを貼り付けてください。';
        }
        recordDevice(method+'・報告照合',diff?'不一致または形式エラー':'一致',
          {rows:original.row_count,matched:counts.matched_rows??null});
        result.dataset.result = diff ? 'error' : 'ok';
        result.textContent = diff || '一致　公演情報・' + cueSummary(original.rows) +
          '・合計 ' + formatSec(original.total_sec) + ' ／ ' + formatSec(original.slot_sec);
        if (counts.matched_rows !== undefined) {
          showProof($('report-proof'),'Muse報告JSONと表示中の進行表',!diff,result.textContent,counts);
        }
        if (!diff) {
          $('btn-verified-json').hidden = false;
          $('btn-verified-json').onclick = () => downloadReport(original);
        }
        result.hidden = false;
        result.scrollTop = 0;
        result.focus();
      }

      const textExportHelp = document.getElementById('muse-export-help').textContent;
      async function copySetlist(json = false) {
        const dialog = $('muse-export');
        const field = $('muse-export-text');
        const note = $('muse-export-status');
        const report = museReport();
        const text = json ? JSON.stringify(report,null,2) : museSetlistText();
        $('muse-export-title').textContent = json ? 'Muse用JSON' : 'Muse用セトリ';
        $('muse-export-help').textContent = json ?
          '表示中の進行表から出力しました。時間は秒単位、通常楽曲以外の曲番は null です。報告前に「Muse報告内容を照合」で確認できます。' : textExportHelp;
        $('btn-copy-again').onclick = () => copySetlist(json);
        $('btn-download-json').onclick = () => downloadReport(report);
        field.value = text;
        field.setSelectionRange(0,0);
        note.textContent = '表示中の公演をコピーしています…';
        if (!dialog.open) dialog.showModal();
        field.scrollTop = field.scrollLeft = 0;
        try {
          await navigator.clipboard.writeText(text);
          note.textContent = '全文をコピーしました。Museに貼り付けてください。';
        } catch {
          field.focus();
          field.select();
          note.textContent = '自動コピーできませんでした。下の全文を選択してコピーしてください。';
        }
      }



      async function registerOrder() {
        if (!orderMode || !orderDraft || $('order-register').disabled) return;
        if (orderDraft.source !== JSON.stringify(state.songs) || orderDraft.text !== $('ai-input-text').value.trim()) {
          invalidateConditions();
          return museNotice('曲マスターまたは入力が変わりました。もう一度確認してください。');
        }
        if (!await allowEvent(parsedIdentity(),null,orderDraft.review)) return;
        const items = orderDraft.selected.items;
        const before = structuredClone(state);
        assignProposalRows(newParsedEvent(), {slot_sec:aiParsed.slot_sec, items});
        finishProposal('指定した曲順で新規公演に登録しました', orderDraft.review, before);
      }

      function normalizeDateInput(val) {
        const s = String(val || '').trim();
        if (!s) return '';
        const m = s.match(/(\d{4})[\/\-年\.](\d{1,2})[\/\-月\.](\d{1,2})/);
        if (m) {
          return `${m[1]}-${String(m[2]).padStart(2, '0')}-${String(m[3]).padStart(2, '0')}`;
        }
        return s;
      }

      function resolveSongQuery(query) {
        const q = String(query || '').trim();
        if (!q) return { status: 'missing', song: null, query: q };
        const qLow = q.toLowerCase();
        const exact = state.songs.filter(s =>
          s.song_id.toLowerCase() === qLow ||
          s.title.toLowerCase() === qLow ||
          (s.aliases && s.aliases.split(',').map(a => a.trim().toLowerCase()).includes(qLow))
        );
        if (exact.length === 1) return { status: 'matched', song: exact[0], query: q };
        if (exact.length > 1) return { status: 'ambiguous', song: null, query: q };
        const partials = state.songs.filter(s => [s.title, s.song_id, ...s.aliases.split(',')].some(v => v.toLowerCase().includes(qLow)));
        if (partials.length === 1) return { status: 'matched', song: partials[0], query: q };
        return { status: partials.length > 1 ? 'ambiguous' : 'missing', song: null, query: q };
      }

      function renderAiConfirm() {
        const body = document.getElementById('ai-confirm-body');
        const badge = document.getElementById('ai-parse-badge');
        const calcBtn = document.getElementById('btn-ai-calc-compare');
        const createEvBtn = document.getElementById('btn-ai-create-event');
        if (!aiParsed) return;

        const songOptions = `<option value="">-- 曲マスターから選択 --</option>` +
          state.songs.filter(s => s.type === '曲').map(s => `<option value="${escapeHtml(s.song_id)}">${escapeHtml(s.title)} (${formatSec(s.duration_sec)})</option>`).join('');

        const renderEntry = (item, idx) => {
          const label = item.kind === 'required' ? '必須曲' : (item.kind === 'excluded' ? '除外曲' : '最後の曲');
          const tagCls = item.kind === 'excluded' ? 'bg-rose-100 text-rose-800' : 'bg-indigo-100 text-indigo-800';
          if (item.song) {
            return `
              <div class="flex items-center justify-between gap-2 bg-white border border-slate-200 rounded-lg px-2.5 py-1.5">
                <div class="flex items-center gap-1.5 min-w-0">
                  <span class="px-1.5 py-0.5 rounded text-[10px] font-bold ${tagCls}">${label}</span>
                  <span class="text-slate-400 truncate">${escapeHtml(item.query)}</span>
                  <span class="text-slate-400">→</span>
                  <span class="font-semibold text-slate-800 truncate">${escapeHtml(item.song.title)} (${escapeHtml(item.song.song_id)})</span>
                </div>
                <span class="text-[11px] font-mono text-emerald-600 shrink-0">OK</span>
              </div>`;
          }
          return `
            <div class="flex flex-wrap items-center justify-between gap-2 bg-amber-50 border border-amber-300 rounded-lg px-2.5 py-1.5">
              <div class="flex items-center gap-1.5">
                <span class="px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-200 text-amber-900">${label}</span>
                <span class="font-semibold text-amber-900">「${escapeHtml(item.query)}」が未解決</span>
              </div>
              <select data-resolve-idx="${idx}" class="rounded border border-amber-400 bg-white px-2 py-1 text-xs text-slate-800">
                ${songOptions}
              </select>
            </div>`;
        };

        const hasEventMeta = Boolean(aiParsed.date || aiParsed.venue || aiParsed.event_name || aiParsed.slot_sec !== null);
        const unresolvedCount = aiParsed.songItems.filter(x => !x.song).length;
        badge.textContent = unresolvedCount === 0 ? '解析OK' : `未解決 ${unresolvedCount}件`;
        badge.className = 'text-[11px] font-semibold ' + (unresolvedCount === 0 ? 'text-emerald-600' : 'text-amber-600');
        calcBtn.disabled = unresolvedCount > 0 || (museMode && !aiParsed.slot_sec);
        createEvBtn.disabled = !hasEventMeta || (museMode && aiParsed.slot_sec === 0);

        const metaCardHtml = (aiParsed.date || aiParsed.venue || aiParsed.event_name)
          ? `
            <div class="rounded-lg bg-emerald-50/70 border border-emerald-200 px-2.5 py-2 space-y-1 text-emerald-950">
              <div class="text-[10px] font-bold text-emerald-700">検出したライブ情報</div>
              <div class="flex flex-wrap gap-x-3 gap-y-0.5">
                ${aiParsed.date ? `<span>公演日: <strong class="font-mono">${escapeHtml(aiParsed.date)}</strong></span>` : ''}
                ${aiParsed.venue ? `<span>会場: <strong>${escapeHtml(aiParsed.venue)}</strong></span>` : ''}
                ${aiParsed.event_name ? `<span>公演名: <strong>${escapeHtml(aiParsed.event_name)}</strong></span>` : ''}
              </div>
            </div>`
          : '';

        body.innerHTML = `
          ${metaCardHtml}
          <div class="flex flex-wrap gap-2 pb-1">
            <span class="px-2 py-1 rounded bg-white border border-slate-200 font-mono">持ち時間: <strong>${aiParsed.slot_sec !== null ? formatSec(aiParsed.slot_sec) : (museMode ? '新規作成時は25:00' : '現在値を維持')}</strong></span>
            <span class="px-2 py-1 rounded bg-white border border-slate-200 font-mono">MC合計: <strong>${aiParsed.mc_sec !== null ? formatSec(aiParsed.mc_sec) : '指定なし'}</strong></span>
          </div>
          <div class="space-y-1.5">${aiParsed.songItems.map(renderEntry).join('') || '<div class="text-slate-400">曲の指定はありません（ライブ情報のみ登録できます）</div>'}</div>
        `;
      }

      function invalidateConditions() {
        orderDraft = null;
        $('order-register').disabled = true;
        museNotice('');
        $('muse-copy-fallback').hidden = true;
        $('muse-transfer').hidden = $('muse-link-box').hidden = true;
        $('muse-link-text').value = '';
        $('muse-url').removeAttribute('href');
        aiParsed = null;
        aiProposals = [];
        document.getElementById('ai-compare-panel').classList.add('hidden');
        document.getElementById('ai-confirm-body').replaceChildren();
        document.getElementById('ai-parse-badge').textContent = '未解析';
        document.getElementById('btn-ai-calc-compare').disabled = true;
        document.getElementById('btn-ai-create-event').disabled = true;
      }
      document.getElementById('ai-input-text').addEventListener('input', invalidateConditions);
      document.getElementById('btn-ai-sample-event').addEventListener('click', () => {
        invalidateConditions();
        document.getElementById('ai-input-text').value = [
          '公演日=2026-07-12',
          '会場=SHIBUYA DESEO',
          '公演名=ねむいフェス vol.15',
          '持ち時間=25:00'
        ].join('\n');
      });

      document.getElementById('btn-ai-sample').addEventListener('click', () => {
        invalidateConditions();
        document.getElementById('ai-input-text').value = [
          '持ち時間=25:00',
          '必須曲=私たちの魔法',
          '必須曲=トゥインクルイリュージョン',
          '除外曲=Summer Soda',
          'MC合計=01:00',
          '最後の曲=bubbles'
        ].join('\n');
      });

      document.getElementById('btn-ai-parse').addEventListener('click', () => {
        invalidateConditions();
        let text = $('ai-input-text').value.trim();
        if (text.startsWith(museRoot(false) + '=') || text.startsWith(museRoot(true) + '=')) {
          setMuseMode(true, text.startsWith(museRoot(true) + '='));
          history.replaceState(null, '', museRoot());
          if (!readMuseLink(text.slice(text.indexOf('#')))) return;
          text = $('ai-input-text').value;
        }
        if (!orderMode && /^\s*(?:\d+\\?[.)、]\s*\S|(?:MC|曲|EC|SE)\s*[=＝]|[―—–-]*\s*MC\s+\d+[:：])/im.test(text)) {
          setMuseMode(true, true);
          history.replaceState(null, '', museRoot());
        }
        if (museMode && text.length > 3000) return museNotice('入力は3,000文字以内にしてください。');
        if (orderMode) return parseOrder(text);
        const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
        const parsed = { date: '', venue: '', event_name: '', slot_sec: null, mc_sec: null, songItems: [] };

        const problems = [];
        const supplied = new Set();
        const museKeys = {
          公演日:'date', 日付:'date', 日程:'date', 会場:'venue', 会場名:'venue',
          公演名:'event', ライブ名:'event', イベント名:'event', 持ち時間:'slot',
          MC合計:'mc', 必須曲:'required', 除外曲:'excluded', 最後の曲:'last'
        };
        lines.forEach((line, index) => {
          if (museMode) {
            if (/^~~~|^\x60{3}/.test(line)) return;
            line = line.replace(/^[-*・]\s*/, '');
          }
          const sep = line.search(/[=＝:：]/);
          const key = sep < 0 ? '' : line.slice(0, sep).trim();
          let val = line.slice(sep + 1).trim();
          if (museMode) {
            const field = Object.hasOwn(museKeys, key) && museKeys[key];
            if (!field || !val) return problems.push((index + 1) + '行目を「項目=値」で入力してください。');
            if (supplied.has(field) && !['required','excluded'].includes(field)) return problems.push(key + 'は1つにしてください。');
            supplied.add(field);
            if (field === 'slot' || field === 'mc') {
              val = val.normalize('NFKC').replace(/\s+/g,'').replace(/^(\d+)分(?:(\d{1,2})秒)?$/, (_,m,s) => m+':'+(s||'0').padStart(2,'0'));
              if (!/^\d{1,3}:[0-5]\d$/.test(val)) return problems.push(key + 'は「25:00」「1分30秒」のように指定してください。');
            }
            if (field === 'date') {
              val = val.normalize('NFKC');
              if (!/^\d{4}[-\/年.]\d{1,2}[-\/月.]\d{1,2}日?(\s*\([日月火水木金土]\))?$/.test(val)) return problems.push('公演日を YYYY-MM-DD で指定してください。');
              const date = normalizeDateInput(val);
              const check = new Date(date + 'T00:00:00Z');
              if (!Number.isFinite(check.getTime()) || check.toISOString().slice(0,10) !== date) return problems.push('公演日を確認してください。');
            }
          }
          if (!key || !val) return;
          if (key === '公演日' || key === '日付' || key === '日程') parsed.date = normalizeDateInput(val);
          else if (key === '会場' || key === '会場名') parsed.venue = val;
          else if (key === '公演名' || key === 'ライブ名' || key === 'イベント名') parsed.event_name = val;
          else if (key === '持ち時間') parsed.slot_sec = parseTimeToSec(val);
          else if (key === 'MC合計') parsed.mc_sec = parseTimeToSec(val);
          else if (key === '必須曲') parsed.songItems.push(Object.assign({ kind: 'required' }, resolveSongQuery(val)));
          else if (key === '除外曲') parsed.songItems.push(Object.assign({ kind: 'excluded' }, resolveSongQuery(val)));
          else if (key === '最後の曲') parsed.songItems.push(Object.assign({ kind: 'last' }, resolveSongQuery(val)));
        });

        if (museMode && (problems.length || !supplied.size)) {
          return museNotice(problems[0] || '公演情報やセトリ条件を入力してください。');
        }
        aiParsed = parsed;
        renderAiConfirm();
        if (museMode) {
          $('muse-transfer').hidden = false;
          museNotice('');
          if (!parsed.slot_sec) museNotice('セトリを提案するには持ち時間を入力してください。例　持ち時間=25:00');
          else if (parsed.songItems.some(item => !item.song)) museNotice('未解決の曲があります。曲マスターで確認してから再計算してください。');
          else $('btn-ai-calc-compare').click();
        }
      });

      function newParsedEvent() {
        const evDate = aiParsed.date || new Date().toLocaleDateString('sv-SE');
        const id = `EV_${evDate.replace(/-/g, '')}_${crypto.randomUUID().slice(0, 8)}`;
        state.events.unshift({
          event_id: id,
          date: evDate,
          venue: aiParsed.venue || '',
          event_name: aiParsed.event_name || '新規公演',
          slot_sec: aiParsed.slot_sec !== null ? aiParsed.slot_sec : 1500,
          copied_from: '',
          revision: 1,
          updated_at: new Date().toISOString()
        });
        state.selectedEventId = id;
        return state.events[0];
      }

      function finishProposal(message, expected, before) {
        const ev = getCurrentEvent();
        const diff = orderDifference(expected,snapshot(state,ev.event_id));
        if (diff || !persistState()) {
          state = before;
          const reason = diff ? 'プレビューと一致しないため登録を中止しました。' : '端末への登録に失敗しました。';
          museNotice(reason + '\n' + diff);
          showToast(reason);
          return;
        }
        aiProposals = [];
        $('ai-compare-panel').classList.add('hidden');
        if (museMode) {
          history.replaceState(null, '', location.pathname);
          const fromPlan=inPlanner();
          setMuseMode(false,false,fromPlan);
          $('ai-input-text').value = '';
        }
        activeTab = 'editor';
        renderAll();
        window.scrollTo(0, 0);
        if (confirmDeviceOrder(expected,ev)) {traceStep(3,'登録完了');showToast(message);}
      }

      document.getElementById('btn-ai-create-event').addEventListener('click', async () => {
        if (!aiParsed) return;
        if (!await allowEvent(parsedIdentity())) return;
        const before = structuredClone(state);
        const ev = newParsedEvent();
        finishProposal(`新規公演「${aiParsed.event_name || '新規公演'}」を作成しました`, {slot_sec:ev.slot_sec, rows:[]}, before);
      });

      document.getElementById('ai-confirm-body').addEventListener('change', e => {
        const sel = e.target.closest('select[data-resolve-idx]');
        if (!sel || !aiParsed) return;
        const idx = Number(sel.dataset.resolveIdx);
        const song = state.songs.find(s => s.song_id === sel.value) || null;
        aiParsed.songItems[idx].song = song;
        renderAiConfirm();
      });

      document.getElementById('btn-ai-calc-compare').addEventListener('click', () => {
        if (!aiParsed) return;
        aiProposals = [];
        $('ai-compare-panel').classList.add('hidden');
        museNotice('');
        const ev = getCurrentEvent();
        const currentRows = museMode ? [] : getEventRows(ev.event_id);
        const targetSlot = aiParsed.slot_sec !== null ? aiParsed.slot_sec : (Number(ev.slot_sec) || 1500);

        const excludedIds = new Set(aiParsed.songItems.filter(x => x.kind === 'excluded' && x.song).map(x => x.song.song_id));
        const lastItem = aiParsed.songItems.find(x => x.kind === 'last' && x.song);
        const reqSongs = [];
        const usedIds = new Set();

        aiParsed.songItems.filter(x => x.kind === 'required' && x.song).forEach(x => {
          if (!usedIds.has(x.song.song_id) && (!lastItem || x.song.song_id !== lastItem.song.song_id)) {
            reqSongs.push(x.song);
            usedIds.add(x.song.song_id);
          }
        });
        if (lastItem) usedIds.add(lastItem.song.song_id);

        if ([...usedIds].some(id => excludedIds.has(id))) {
          document.getElementById('ai-compare-panel').classList.add('hidden');
          (museMode ? museNotice : showToast)('必須曲または最後の曲が除外曲にも指定されています');
          return;
        }
        const seSong = state.songs.find(s => s.song_id === 'SE01');
        const hasSe = currentRows.some(r => r.type === 'SE');
        const fixedSec = (hasSe && seSong ? seSong.duration_sec : 0) +
          (aiParsed.mc_sec || 0) +
          reqSongs.reduce((a, s) => a + Number(s.duration_sec), 0) +
          (lastItem ? Number(lastItem.song.duration_sec) : 0);

        if (museMode && fixedSec > targetSlot) return museNotice('指定曲とMCだけで持ち時間を' + formatSec(fixedSec - targetSlot) + '超えます。条件を見直してください。');
        const capacity = Math.max(0, targetSlot - fixedSec);
        const pool = state.songs
          .filter(s => s.type === '曲' && Number(s.duration_sec) > 0 && !usedIds.has(s.song_id) && !excludedIds.has(s.song_id));

        const preferFresh = document.getElementById('ai-prefer-fresh').checked;
        const recentStats = computeRecentSongStats(museMode ? null : ev.event_id, 3);
        const dpCombos = findBestSongCombos({ capacity, pool, preferFresh, recentStats, maxProposals: 5 });

        // 追加曲が0曲でも構成できる場合のフォールバック
        const comboList = dpCombos.length > 0 ? dpCombos : [{ items: [], overlapSongs: 0 }];

        aiProposals = comboList.map(combo => {
          const items = [];
          if (hasSe && seSong) items.push({ type: 'SE', song: seSong, title: seSong.title, duration_sec: seSong.duration_sec });
          reqSongs.forEach(s => items.push({ type: '曲', song: s, title: s.title, duration_sec: s.duration_sec, tag: '必須' }));
          if (aiParsed.mc_sec && aiParsed.mc_sec > 0) items.push({ type: 'MC', song: null, title: 'MC', duration_sec: aiParsed.mc_sec });
          combo.items.forEach(s => items.push({ type: '曲', song: s, title: s.title, duration_sec: s.duration_sec, tag: '候補追加' }));
          if (lastItem) items.push({ type: '曲', song: lastItem.song, title: lastItem.song.title, duration_sec: lastItem.song.duration_sec, tag: '最後' });
          const total = items.reduce((a, x) => a + Number(x.duration_sec), 0);
          return { source: JSON.stringify([ev, getEventRows(ev.event_id), state.songs]), slot_sec: targetSlot, total_sec: total, overlapSongs: combo.overlapSongs, items };
        });

        if (museMode) {
          if (!aiProposals[0].items.some(item => item.type === '曲')) {
            aiProposals = [];
            return museNotice('時間内に入る曲がありません。曲マスターと条件を確認してください。');
          }
          museNotice('セトリを' + aiProposals.length + '案作成しました。まだ保存されていません。');
        }
        const sel = document.getElementById('ai-proposal-select');
        sel.innerHTML = aiProposals.map((p, i) => {
          const freshTxt = p.overlapSongs === 0 ? '直近かぶりなし' : `直近かぶり${p.overlapSongs}曲`;
          return `<option value="${i}">案 ${i + 1}：合計 ${formatSec(p.total_sec)}（余裕 ${formatSec(p.slot_sec - p.total_sec)} / ${freshTxt}）</option>`;
        }).join('');
        renderAiCompare(0);
        document.getElementById('ai-compare-panel').classList.remove('hidden');
      });

      function renderAiCompare(propIdx) {
        const ev = getCurrentEvent();
        const beforeRows = museMode ? [] : getEventRows(ev.event_id);
        const beforeTotal = beforeRows.reduce((a, r) => a + (Number(r.duration_sec) || 0), 0);
        document.getElementById('ai-before-summary').textContent = `${formatSec(beforeTotal)} / ${formatSec(ev.slot_sec)}`;
        $('ai-before-list').innerHTML = previewRows(beforeRows);

        const prop = aiProposals[propIdx];
        if (!prop) return;
        prop.review = reviewedOrder(prop);
        document.getElementById('ai-after-summary').textContent = `${formatSec(prop.total_sec)} / ${formatSec(prop.slot_sec)}`;
        $('ai-after-title').textContent = museMode ? '提案の合計 / 持ち時間' : '変更後（AI条件からの提案）';
        $('ai-after-list').innerHTML = previewRows(prop.items);
      }

      document.getElementById('ai-proposal-select').addEventListener('change', e => {
        renderAiCompare(Number(e.target.value));
      });

      function assignProposalRows(ev, prop) {
        ev.slot_sec = prop.slot_sec;
        state.rows = state.rows.filter(r => r.event_id !== ev.event_id);
        prop.items.forEach((x, i) => {
          const s = x.song;
          state.rows.push({
            event_id: ev.event_id,
            row_id: 'R' + crypto.randomUUID(),
            order_no: i + 1,
            song_id: s ? s.song_id : '',
            type: x.type,
            title: x.title,
            duration_sec: x.duration_sec,
            track_no: x.track_no || '',
            cue: x.type === 'SE' ? '板付き' : (x.type === 'MC' ? '' : x.type === 'EC' ? 'アンコール' : '続けて'),
            audio_req: s ? (s.default_audio || '') : '',
            lighting_req: s ? (s.default_lighting || '') : '',
            intro_sec: s ? s.intro_sec : '',
            mic: s ? (s.default_mic || '') : (x.type === 'MC' ? 'ハンド1' : ''),
            internal_memo: '',
            locked: false
          });
        });
      }

      document.getElementById('btn-ai-adopt').addEventListener('click', async () => {
        const idx = Number(document.getElementById('ai-proposal-select').value);
        const prop = aiProposals[idx];
        if (!prop?.review) return;
        let ev = getCurrentEvent();
        if (prop.source !== JSON.stringify([ev, getEventRows(ev.event_id), state.songs])) {
          document.getElementById('ai-compare-panel').classList.add('hidden');
          showToast('公演や曲が変わりました。条件をもう一度解析してください。');
          return;
        }
        const current = museMode ? null : ev;
        if (aiParsed && !await allowEvent(parsedIdentity(current),current,museMode?prop.review:null)) return;
        const before = structuredClone(state);
        if (museMode) ev = newParsedEvent();
        else if (aiParsed) {
          if (aiParsed.date) ev.date = aiParsed.date;
          if (aiParsed.venue) ev.venue = aiParsed.venue;
          if (aiParsed.event_name) ev.event_name = aiParsed.event_name;
        }
        assignProposalRows(ev, prop);
        finishProposal(museMode ? '新規公演にセトリを登録しました' : 'AI提案を進行表に反映しました', prop.review, before);
      });

      /* ============================================================
       * 10. Google Picker ＋ Sheets API 連携パネル & スキーマチェック
       * ============================================================ */
      function $(id) { return document.getElementById(id); }
      const tabs = ['曲マスター', '公演', '公演明細'];
      const scope = 'https://www.googleapis.com/auth/drive.file';
      const tables = data => ['songs','events','rows'].map(key => buildTableRowsForExport(key, data));
      const headers = tables({songs:[], events:[], rows:[]}).map(table => table[0]);
      const onlineSession = () => navigator.onLine && session && session.until > Date.now();
      const googleBase = 'https://sheets.googleapis.com/v4/spreadsheets';
      const reloadKey = 'backstage.reload';
      let expiryTimer;
      let resuming = false;
      let chooseAccount = false;

      function setSession(next) {
        clearTimeout(expiryTimer);
        session = next;
        if(next&&state.sheet)setTimeout(checkOnReconnect,0,state.sheet,next);
        if (session) expiryTimer = setTimeout(checkExpiry, Math.max(0, session.until - Date.now()));
      }

      function checkExpiry() {
        if (!session) return;
        if (session.until > Date.now()) return setSession(session);
        setSession(null);
        if (!busy) status('Googleの接続期限が切れました。下書きは端末に残っています。');
        refreshPanel();
      }

      // Pass a one-time lookup key through the tab, never the access token itself.
      window.addEventListener('pagehide', event => {
        const worker = navigator.serviceWorker?.controller;
        if (event.persisted || !worker || !state.sheet || !session || session.until <= Date.now()) return;
        try {
          const key = crypto.randomUUID();
          sessionStorage.setItem(reloadKey, key);
          worker.postMessage({type:'prepare-reload', key, sheetId:state.sheet.id, session});
        } catch { /* Storage or worker unavailable. Offer manual reconnection. */ }
      });

      function resumeSheet() {
        const worker = navigator.serviceWorker?.controller;
        const sheetId = state.sheet?.id;
        let key;
        try {
          key = sessionStorage.getItem(reloadKey);
          sessionStorage.removeItem(reloadKey);
        } catch { return; }
        if (!key || !worker || !sheetId || performance.getEntriesByType('navigation')[0]?.type !== 'reload') return;
        resuming = true;
        const {port1, port2} = new MessageChannel();
        const finish = candidate => {
          clearTimeout(timeout);
          port1.close();
          resuming = false;
          if (!session && state.sheet?.id === sheetId && candidate?.token && candidate.until > Date.now()) {
            setSession(candidate);
          }
          refreshPanel();
        };
        const timeout = setTimeout(() => finish(null), 1500);
        port1.onmessage = event => finish(event.data);
        try { worker.postMessage({type:'resume-reload', key, sheetId}, [port2]); }
        catch { finish(null); }
      }

      function updateSaveGuide(){
        const s=state.sheet,guide=$('save-guide'),why=$('final-why');
        const problem=draftWriteFailed?'端末保存に失敗しました。画面を閉じずにデータを退避してください。':
          externalChange?'別のタブで変更があります。下書きを退避し、内容を確認してください。':
          currentRisk()?'前回からの変更があります。「前回との差・選択復元」で確認してください。':
          conflict?'Google側に変更があります。競合を確認してください。':'';
        const connection=!navigator.onLine?'オンラインに戻ってから':!onlineSession()?'「Googleに再接続」してから':'';
        const progress=sheetPhase?phaseMessages[sheetPhase]:resuming?'Google接続を確認しています。':busy?'処理中です。完了までお待ちください。':'';
        const verified=s?.preservation?.verified_at;
        const message=problem||progress||(!s?'':
          s.pendingCheck?'送信後の確認待ちです。再送せず、'+connection+'「シートと照合」を押してください。':
          s.dirty?'下書きは端末に保存済みです。'+connection+'変更のある全公演をシートに保存してください。':
          'シートに保存済み'+(verified?'　直近の保存確認 '+jst(verified):'')+
            (!navigator.onLine?'　オフライン中の編集は端末に保存されます。':!onlineSession()?'　次の送信にはGoogleへの再接続が必要です。':''));
        const localHint=!s&&!message&&localSeen&&!welcomeNeeded()?
          '✓ 端末に保存済み'+(lastLocalWrite?'　'+lastLocalWrite:'')+' · 編集は自動保存':'';
        guide.textContent=message||localHint;guide.hidden=!guide.textContent;
        $('btn-save-event').toggleAttribute('data-local',!s);
        $('btn-save-event').title=s?'Googleシートへの保存を確認':'編集は端末に自動保存されます。押すと公演の版番号が上がります。';
        guide.dataset.warn=String(!!(problem||s?.dirty||s?.pendingCheck));
        const ready=proofReady()&&!busy&&!resuming;
        $('btn-final').disabled=!ready;
        why.hidden=!s||ready;
        why.textContent=why.hidden?'':'最終報告を作成するには　'+(problem||progress||
          (s.pendingCheck||s.dirty?message:currentProof()?.matched===false?'シートと端末の差分を確認し、再照合してください。':
          connection+'「シートと照合」で全項目の一致を確認してください。'));
        const prompt=ready&&currentProof().phase==='after_save'&&!phaseResults(currentRun()).after_save;
        $('after-test').hidden=!prompt;
      }
      function updateStorageLabel() {
        const s = state.sheet;
        const purpose = sheetProfile(s?.id).purpose;
        $('destination').dataset.kind = purpose;
        $('destination').textContent = uses[purpose];
        $('sheet-tools').hidden = !s;
        updateSaveGuide();
        $('btn-check-sheet').hidden = !s;
        $('btn-check-sheet').disabled = busy || resuming || !navigator.onLine;
        const mode = draftWriteFailed?'保存失敗':!s ? '端末保存' : sheetPhase === 'checking' ? '照合中' : sheetPhase ? '保存中' :
          s.pendingCheck ? '照合待ち' : s.dirty ? '未同期' : 'シート連携';
        $('storage-label').textContent = s||draftWriteFailed ? mode : 'シート連携';
        $('btn-open-sheets').setAttribute('aria-label',['シート連携',uses[purpose],mode==='シート連携'||mode==='端末保存'?'':mode].filter(Boolean).join('　'));
        $('btn-open-sheets').dataset.status=mode;
        $('sidebar-storage-mode').textContent = mode;
        $('sheets-status-dot').style.backgroundColor = draftWriteFailed?'#be123c':s?.dirty||s?.pendingCheck?'#fbbf24':'#059669';
        $('sync-bar').hidden = !s;
        $('sync-bar').dataset.phase = sheetPhase;
        $('sync-bar').dataset.pending = String(Boolean(s?.dirty || sheetPhase));
        $('sync-summary').textContent = s ? s.name + '　' + (phaseMessages[sheetPhase] ||
          (draftWriteFailed?'端末への保存失敗':s.pendingCheck ? '送信後の照合待ち' : s.dirty ? '端末に未同期の下書きあり' : '保存済み')) +
          (!navigator.onLine ? ' · オフライン' : resuming ? ' · 接続を確認中' : onlineSession() ? ' · Google接続中' : ' · 要再接続') : '';
        $('btn-reconnect').hidden = !s || !navigator.onLine || resuming || !!onlineSession();
        $('btn-draft').hidden = !s?.dirty;
        $('btn-reconnect').textContent = busy ? '接続を確認中…' : 'Googleに再接続';
        $('btn-reconnect').disabled = busy;
        $('btn-reset-data').hidden = !!s;refreshBackupInfo();
        if (recentJson && recentJson.id!==s?.id) recentJson=null;
        $('manage-history').disabled=!s||busy;$('manage-backup').disabled=busy;
        $('manage-sheet').disabled=busy;
      }

      function status(message, error = false) {
        const box = $('g-sync-status');
        box.hidden = !message;
        box.classList.toggle('hidden', !message);
        box.textContent = message;
        box.style.color = error ? '#be123c' : '#334155';
      }

      function refreshPanel() {
        const s = state.sheet;
        const auth = !!onlineSession();
        updateStorageLabel();
        $('g-connected-file').textContent = s ? s.name : '現在は端末に保存しています';
        $('sheets-mode-label').textContent = sheetPhase ? '処理が終わるまでこの画面を開いたままお待ちください。' :
          !navigator.onLine ? 'オフラインです。再接続後に' + (s?.pendingCheck ? '照合してください。' : '保存してください。') :
          resuming ? 'このタブのGoogle接続を確認しています。' :
          s && !auth ? '再接続すると、このファイルを引き続き使えます。下書きは端末に残り、自動で送信されません。' :
          !auth ? 'Googleにログインすると、ファイルを選択・作成できます。' :
          !s ? 'シートを開いても端末用のデータは残ります。' :
          s.pendingCheck ? '送信済みのデータがあります。進行表の「シートと照合」で再確認してください。' :
          s.dirty ? '未同期の下書きがあります。シートに保存すると3タブを更新します。' : '「全公演をシートに保存」で3タブを同期します。';
        $('btn-auth').hidden = auth || resuming;
        $('btn-choose-account').hidden = !s || auth || resuming || !navigator.onLine || chooseAccount;
        $('btn-auth').disabled = busy || !navigator.onLine;
        $('btn-auth').textContent = s ? 'Googleに再接続' : 'Googleでログイン';
        $('btn-launch-picker').hidden = $('create-panel').hidden = !auth;
        $('btn-local').hidden = $('sheet-link').hidden = !s;
        $('btn-logout').hidden = !session;
        $('privacy-first').hidden = !!auth;
        $('privacy-file').hidden = !s;
        $('privacy-access').textContent = s ? '共有相手とアクセス権を確認' : '許可の範囲と解除方法';
        $('btn-sheets-push').hidden = $('btn-sheets-pull').hidden = !s || !auth;
        if (s) $('sheet-link').href = 'https://docs.google.com/spreadsheets/d/' + encodeURIComponent(s.id) + '/edit';
        else $('sheet-link').removeAttribute('href');
        if(s) $('privacy-file').href = $('sheet-link').href;
        else $('privacy-file').removeAttribute('href');
        $('btn-resolve-force-save').disabled = !auth || busy;
        $('btn-save-event').disabled = busy || resuming;
        $('profile-artist').disabled = $('sheet-purpose').disabled = busy;
        const action = sheetPhase === 'checking' ? '照合中…' : sheetPhase ? '保存中…' : '';
        $('btn-save-event').textContent = action || (s ? '進行表をシートに保存' : '版を保存');
        $('btn-sheets-push').textContent = action || '全公演をシートに保存';
        $('btn-sheets-push').setAttribute('aria-label',$('btn-sheets-push').textContent+'（シート連携）');
        $('btn-save-event').setAttribute('aria-label',$('btn-save-event').textContent+(s?'（変更のある全公演を含む）':'（新しい版番号を付けて端末に保存）'));
        $('sheets-modal').querySelectorAll('button:not(#btn-auth)').forEach(b => b.disabled = busy);
        draftPanel();
        paintContinuity();
        if (!$('profile-notice').hidden) $('btn-sheets-push').disabled = true;
      }

      function openSheets() {
        fillProfile();
        $('sheets-modal').classList.remove('hidden');
        $('sheets-modal').classList.add('flex');
        refreshPanel();
        if (navigator.onLine) loadGoogle().catch(report);
      }
      async function closeSheets() {
        if (!$('profile-notice').hidden) {
          if (!await ask('設定を保存せずに閉じますか？',state.sheet?.name || '端末保存',
            'アーティスト名と用途の変更を取り消します。公演の下書きは残ります。','設定を破棄して閉じる')) return false;
          fillProfile();
        }
        $('backup-input').value = '';
        $('sheets-modal').classList.add('hidden');
        $('sheets-modal').classList.remove('flex');
        return true;
      }
      function report(error) {
        const message = error instanceof TypeError ? '通信できませんでした。接続を確認してください。' : error.message;
        if ($('sheets-modal').classList.contains('hidden')) openSheets();
        status(message, true);
        showToast('シート連携を確認してください');
      }
      async function run(task) {
        if (busy) return;
        busy = true;
        refreshPanel();
        // Keep the source draft stable while the asynchronous operation is in flight.
        const roots = document.querySelectorAll('body > header, body > nav, body > .flex-1');
        roots.forEach(el => el.inert = true);
        try { await task(); }
        catch (error) {
          endAudit('失敗',state.sheet?.pendingCheck ? '送信済み・照合未完了。再送せず照合してください。' : '処理を完了できませんでした。接続と画面の案内をご確認ください。');
          if (sheetPhase) {
            sheetPhase = '';
            if (state.sheet?.pendingCheck) resetOrderCheck();
            else setlistResult('保存を確認できませんでした。シート連携の案内を確認してください。','error');
          }
          report(error);
        }
        finally {
          if (operation) endAudit('中止','処理を中止しました。');
          roots.forEach(el => el.inert = false);
          busy = false;
          refreshPanel();
        }
      }

      // The last comparison in this tab is the source for the report and its recheck.
      let lastProof = null;
      let externalChange = false;
      function proofContext() {
        const s = state.sheet;
        return s && JSON.stringify([s.id,s.name,sheetProfile(s.id).purpose,state.artistName,
          state.selectedEventId,!!s.dirty,!!s.pendingCheck,tables(state)]);
      }
      function forgetProof() {
        lastProof = null;
        if ($('final-dialog').open) $('final-dialog').close();
        $('proof-info').hidden = true;
        updateSaveGuide();
      }
      function currentProof() {
        return lastProof && lastProof.context === proofContext() && !externalChange ? lastProof.report : null;
      }
      function proofReady() {
        const s = state.sheet;
        return !!(s && currentProof()?.matched && !s.dirty && !s.pendingCheck && !conflict && !draftWriteFailed);
      }
      function rememberProof(report) {
        lastProof = {context:proofContext(),report};
        if(report?.verification_id){
          resumeOnActivity();
          const key=inspectionKey(),summary=proofOverview(report);
          if(!starts.has(key))starts.set(key,summary);
          readOnlySession.latest[key]=summary;
          keepCheck();
        }
        if (proofReady()) checkpointProof(report);
        updateSaveGuide();
        const hint = $('proof-info');
        hint.hidden = false;
        hint.dataset.risk = String(!proofReady());
        hint.textContent = '検証ID　'+report.verification_id+'　／　'+jst(report.checked_at)+'\n'+
          (proofReady() ? 'この結果から最終報告を作成できます。' :
            '最終報告には、未同期・競合・不一致を解消して再照合してください。');
      }
      function reportLineErrors(expected,input){
        const want=expected.split('\n'),actual=input.replace(/\r\n?/g,'\n').split('\n'),errors=[];
        for(let i=0;i<Math.max(want.length,actual.length);i++)
          if(want[i]!==actual[i])errors.push((i+1)+'行目'+(want[i]?'（正　'+want[i].slice(0,110)+'）':'（余分な行）'));
        return errors;
      }
      function finalText(r,verdict=collectEvidence(r).verdict) {
        const list = museReport();
        const time = r.remaining_sec < 0 ? '超過 ' : '余裕 ';
        return [
          r.app+'　Googleシート完全照合済み',
          '検証ID　'+r.verification_id,'照合日時　'+jst(r.checked_at),
          '保存先　'+r.sheet_name+'（'+r.purpose+'）　ID末尾 '+r.sheet_id_suffix,'アーティスト　'+r.artist,
          [r.date,r.venue,r.event_name].join(' ／ '),r.event_id+'　rev.'+r.revision,'',
          '表示中の公演　明細'+r.row_count+'行 ／ 一致'+r.selected_matched_rows+'行 ／ 不一致'+r.selected_mismatched_rows+'行',
          cueSummary(list.rows),
          trackSummary(list.rows),
          ...list.rows.map(row=>[row.order_no+'.',row.song_no ? row.song_no+'曲目' : row.type,
            row.type==='SE'?materialTitle(row):row.type===row.title ? '' : row.title,formatSec(row.duration_sec),row.track_no?'Track '+row.track_no:''].filter(Boolean).join('　')),
          '合計 '+formatSec(r.total_sec)+' ／ 持ち時間 '+formatSec(r.slot_sec)+' ／ '+time+formatSec(Math.abs(r.remaining_sec)),
          '', 'スプレッドシート全体',
          ...r.groups.map((g,i)=>g.table+'　'+g.matched+(i===2?'行':'件')+'一致 ／ 不一致 '+g.mismatched),
          ...(r.preservation?['','直近の保存時　'+jst(r.preservation.verified_at),r.preservation.text] : []),
          '照合対象　'+Object.values(r.checked_fields).flat().length+'項目　／　判定　完全一致','',verdict
        ].join('\n');
      }
      // Keep the three checkpoints in this tab only. Never persist session credentials or backup tables here.
      const runKey=id=>'backstage.proofs.28.'+id;
      const tabRecords=new Map();
      function readRun(){
        const key=runKey(state.sheet.id);
        if (!tabRecords.has(key)) {
          let record;
          try {record=JSON.parse(sessionStorage.getItem(key));}catch{}
          tabRecords.set(key,record?.run_id?record:{run_id:crypto.randomUUID()});
        }
        return tabRecords.get(key);
      }
      function keepRun(run){
        const key=runKey(state.sheet.id);
        tabRecords.set(key,run);
        try {sessionStorage.setItem(key,JSON.stringify(run));}
        catch {
          try {sessionStorage.removeItem(key);}catch{}
          showToast('検証記録は画面の再読み込み前に保存してください。');
        }
      }
      function checkpointProof(report){
        const hash=state.sheet.hash;
        let run=readRun();
        if([run.start,run.after,run.final].some(p=>p&&p.app!==report.app))run={run_id:crypto.randomUUID()};
        if(report.phase==='after_save'){
          const pending=run.pendingPhone?.save_hash===hash?run.pendingPhone:null;
          if(run.after) run={run_id:crypto.randomUUID(),start:run.final};
          run.phonePhases=pending?.event_id===report.event_id&&pending.app===report.app?
            {before_save:pending}:{};
          delete run.pendingPhone;
          if(run.start && (run.start.artist!==report.artist || run.start.sheet_name!==report.sheet_name || run.start.purpose!==report.purpose ||
              run.start.groups.some((g,i)=>g.matched!==report.preservation?.groups[i]?.before))) delete run.start;
          run.after=report;run.hash=hash;
          delete run.savedSuite;delete run.finalSuite;
          delete run.final;delete run.tests;delete run.other;delete run.otherTests;
        } else if (run.after && run.hash===hash && run.after.sheet_name===report.sheet_name &&
                   run.after.purpose===report.purpose && run.after.artist===report.artist) {
          if (report.event_id===run.after.event_id) {
            // A repeat check of the same sheet hash replaces the test, not the original output bytes.
            if(run.final&&run.final.event_id===report.event_id&&run.final.revision===report.revision)
              run.pastFinalIds=[...new Set([...(run.pastFinalIds||[]),run.final.verification_id])].slice(-32);
            run.final=report;
          }
          else {
            // Another performance can have a separate final report without replacing this save.
            if(run.other?.event_id!==report.event_id) delete run.otherTests;
            run.other=report;
          }
        } else if (run.after || !run.start || run.hash!==hash || run.start.sheet_name!==report.sheet_name ||
                   run.start.purpose!==report.purpose || run.start.artist!==report.artist) {
          run={run_id:crypto.randomUUID(),start:report,hash};
        } else if (run.start.verification_id!==report.verification_id) run.final=report;
        keepRun(run);
      }
      function currentRun(){
        const r=currentProof(),run=readRun();
        if(run.other?.verification_id===r.verification_id)
          return {run_id:run.run_id,final:r,testEvent:r.event_id,tests:run.otherTests||{}};
        if (run.hash!==state.sheet.hash || ![run.start,run.after,run.final].some(x=>x?.verification_id===r.verification_id))
          return {run_id:crypto.randomUUID(),final:r};
        return run;
      }
      function storeTest(name,result){
        saveTestResult(name,result);
        refreshVerdict();
      }
      function saveTestResult(name,result){
        if (!proofReady()) return;
        const run=readRun(),r=currentProof();
        if (run.hash!==state.sheet.hash) return;
        if (run.other?.verification_id===r.verification_id) {
          (run.otherTests??={})[name]={...result,verification_id:r.verification_id};
          keepRun(run);return;
        }
        if(run.after && run.after.event_id!==r.event_id) return;
        if (run.testEvent!==r.event_id) {run.tests={};run.testEvent=r.event_id;}
        (run.tests??={})[name]={...result,verification_id:r.verification_id};
        if(name==='suite'){
          if(run.after?.verification_id===r.verification_id)run.savedSuite=run.tests.suite;
          if(run.final?.verification_id===r.verification_id)run.finalSuite=run.tests.suite;
          const {verification_id,event_id,revision,passed_count,case_count,passed,tested_at}=run.tests.suite;
          run.scores=[{verification_id,event_id,revision,passed_count,case_count,passed,tested_at,
            phase:run.after?.verification_id===verification_id?'after_save':'final'},...(run.scores||[])].slice(0,30);
        }
        keepRun(run);
      }
      function deltaLine(d){
        const ids=d.before_output_id.slice(0,8)+' → '+(d.after_output_id?.slice(0,8)||'現画面');
        if(d.unavailable)return ids+'　'+d.unavailable;
        const describe=r=>r.row_no+'行目 '+r.type+' '+(r.title===r.type?'':r.title+' ')+formatSec(r.duration_sec)+(r.track_no?' Track '+r.track_no:'');
        const text=d.rows.map(x=>({add:'追加',delete:'削除',move:'移動',update:'変更'})[x.operation]+' '+[x.before,x.after].filter(Boolean).map(describe).join(' → '));
        const time=(sec,left)=>formatSec(sec)+(left<0?' 超過 ':' 余裕 ')+formatSec(Math.abs(left));
        return ids+'　'+text.join('、')+'　合計 '+time(d.before_total_sec,d.before_remaining_sec)+' → '+
          time(d.after_total_sec,d.after_remaining_sec)+'（差 '+(d.difference_sec>0?'+':'')+d.difference_sec+'秒）';
      }
      function auditLines(l){
        const t=l.summary,rows=allOutputs(l),copies=l.inspections||[];
        const ids=list=>list.map(o=>o.output_id.slice(0,8)).join('、')||'なし';
        const line=l.archive_reads?.find(r=>r.verification_id===l.verification_id);
        return [
          '配布確認対象 '+t.current+'件（判定中 '+t.pending+'件を除く）　'+ids(rows.filter(o=>inScope(o)&&o.current)),
          'ダウンロード要求 '+l.outputs.filter(o=>inScope(o)&&o.current&&o.actions?.some(a=>a.action==='ダウンロード要求')).length+'ファイル（端末への保存完了は別確認）',
          '出力累計 '+t.total+'件 ／ 同内容の履歴 '+t.historical+'件',
          '作成のみ '+t.preview+'件　'+ids(rows.filter(o=>o.preview_only)),
          'CHECK確認用 '+copies.length+'件（配布集計外）　'+ids(copies),
          '独立計算一致（自己申告） '+fileLevels(l).external+'件 ／ PWA実再読込一致 '+t.verified+'件',
          '保存した検証ZIPの再読込　'+(line?jst(line.at)+' '+(line.ok?line.count+'件一致':'照合失敗'):'未確認')+'（生成時の内部検査とは別）',
          '検証ZIPの標準収録項目　setlist.json・device-check.json・device-summary.json（個別添付は未確認）',
          ...outputHistory(l).filter(d=>d.unavailable||d.rows.length||d.difference_sec).map(d=>'出力間　'+deltaLine(d)),
          ...changeRecords(l).filter(d=>d.unavailable||d.rows.length||d.difference_sec||d.before_remaining_sec!==d.after_remaining_sec).map(d=>'現行との差　'+deltaLine(d))
        ];
      }
      function collectEvidence(report,archive=false) {
          const run=structuredClone(currentRun()),device=deviceReport();
          const tests=run.testEvent===report.event_id?run.tests||{}:{};
          const related=run.otherTests?.pdf;
          if (!tests.additional_pdf && related && related.event_id!==report.event_id && related.verification_id===report.verification_id) tests.additional_pdf=related;
          const missing=[],failed=[],simulated=[];
          if(currentRisk())failed.push('前回からの変更が未承認です');
          const files=[],now=new Date().toISOString();
          function add(name,obj){
            if (obj==null){missing.push(name);return;}
            if (archive) files.push(new File([typeof obj==='string'?obj:jsonFile(obj)],name));
          }
          const testLabels={suite:'総合テスト',phone:'画面幅',pdf:'公演PDF',additional_pdf:'別公演PDF',setlist:'セトリJSON',recovery:'復元テスト',verification:'検証JSON'};
          for(const [key,t] of Object.entries(tests))if(t.verification_id!==report.verification_id){
            missing.push('現在の検証IDでの'+(testLabels[key]||key));
            delete tests[key];
          }
          add('verification-start.json',run.start);
          add('verification-after-save.json',run.after);
          add('verification-final.json',run.final);
          add('setlist.json',museReport());
          add('preservation.json',run.after?.preservation?{phase:'after_save',verification_id:run.after.verification_id,
            ...run.after.preservation}:null);
          add('verification-suite.json',tests.suite);
          const phases=phaseResults(run);
          add('verification-suite-after-save.json',phases.after_save);
          add('verification-suite-final.json',phases.final);
          for(const [name,test] of Object.entries(phases))if(test&&!test.passed)failed.push(name+' 総合テスト');
          add('backup-checkpoints.json',run.backups?{...run.backups,latest:latestSafety?.backup}:null);
          add('batch-history.json',batchRecords(run));
          const devices=combinedReport();add('device-summary.json',devices);
          add('verification-tests.json',tests.verification||tests.suite?.verification);
          const cues=tests.suite?.cue_checks;
          add('setlist-tests.json',tests.setlist||(cues?{app:report.app,event_id:report.event_id,revision:report.revision,
            verification_id:tests.suite.verification_id,tested_at:tests.suite.tested_at,case_count:cues.length,
            passed_count:cues.filter(c=>c.passed).length,passed:cues.every(c=>c.passed),cases:cues}:null));
          add('device-check.json',device);
          add('phone-preview.json',tests.phone);
          const phasesPhone=phonePhases();
          for(const [key,value] of Object.entries(phasesPhone))add('phone-preview-'+key.replace('_','-')+'.json',value);
          if(Object.keys(phasesPhone).length){
            const diff=comparePhones(phasesPhone);
            add('phone-comparison.json',diff);
            if(diff.snapshots.before_save?.review)failed.push('保存前スマホ表示 '+diff.snapshots.before_save.review+'画面に要確認');
          }
          add('recovery-tests.json',tests.recovery);
          if(tests.suite?.gesture_checks)simulated.push('ジェスチャー判定48件・実機操作は別途確認');
          if(tests.suite?.distribution_checks)simulated.push('配布・検証履歴の模擬記録');
          if(tests.recovery) simulated.push('バックアップ復元（コピー上）');
          const deliveries=deliveryReport();
          if(deliveries.outputs.length) add('delivery-files.json',deliveryExport(deliveries));
          const lastRead=deliveries.archive_reads?.find(r=>r.verification_id===report.verification_id);
          if(!lastRead)missing.push('保存した検証ZIPの再読込');
          else if(!lastRead.ok)failed.push('検証ZIP再読込の不一致');
          if(deliveries.summary.unresolved)failed.push('配布ファイル不一致 '+deliveries.summary.unresolved+'件');
          if(deliveries.summary.outdated)failed.push('旧版の配布ファイル '+deliveries.summary.outdated+'件');
          if(!deliveries.summary.current||deliveries.summary.unverified)missing.push('配布ファイルの再読込');
          add('pdf-validation.json',tests.pdf);
          if (tests.suite?.verification.synthetic_preservation || tests.verification?.synthetic_preservation) simulated.push('既存データ維持テスト');
          if (tests.suite?.cue_checks.some(c=>c.fixture) || tests.setlist?.cases.some(c=>c.fixture)) simulated.push('セトリ検査の一部');
          if (tests.phone) {
            simulated.push('スマホ幅プレビュー');
            if (tests.phone.checks.length<60) missing.push('スマホ60画面（3公演を選択）');
          }
          const warnings=tests.phone?.checks.filter(c=>c.review)||[];
          if(warnings.length)failed.push('スマホ表示 '+warnings.length+' / '+tests.phone.checks.length+'画面（'+[...new Set(warnings.map(x=>x.width+'px '+views[x.view]))].join('、')+'）');
          if(tests.phone?.complete===false)failed.push('スマホ診断未完了');
          // Keep automated readback and human assessments in the evidence, count the same outstanding task once.
          const combinedTasks=new Map([[deviceItems[12],'配布ファイルの再読込'],[deviceItems[13],'保存した検証ZIPの再読込']]);
          if (tests.additional_pdf) add('pdf-validation-other.json',tests.additional_pdf);
          else if(state.events.length>1)missing.push('別公演のPDF検証');
          if (![tests.pdf,tests.additional_pdf].some(p=>p?.passed && p.multipage)) missing.push('複数ページのPDF');
          for(const [key,test] of Object.entries(tests)) {
            if(test.passed===false || test.normal===false || test.detected_count<test.case_count)
              failed.push(({suite:'総合テスト',verification:'検証JSON',setlist:'セトリJSON',recovery:'復元テスト',pdf:'表示中のPDF',additional_pdf:'別公演のPDF'})[key]||key);
          }
          for(const [key,item] of Object.entries(device.manual)){
            if(item.result==='未確認'&&!missing.includes(combinedTasks.get(key))) missing.push('手動確認・'+key);
            if(item.result==='要改善') failed.push(key);
          }
          let logs=[];
          try {logs=readHistory(state.sheet.id);}catch{}
          const history=logs.filter(h=>(h.app===report.app &&
            h.started_at>=(run.start||run.after||report).checked_at) || [run.start,run.after,run.final].some(p=>p && p.verification_id===h.verification_id));
          // Restrict exported history to timing and counts. Do not export unrelated edits or raw API errors.
          add('operation-history.json',history.length?history.map(({action,started_at,checked_at,stages,outcome,verification_id,matched,matched_rows})=>
            ({action,started_at,checked_at,stages,outcome,verification_id,matched,matched_rows})):null);
          const ready=latestSafety?.verification_id===report.verification_id?latestSafety:null;
          add('readiness.json',ready);
          const readiness=ready?.checks.filter(c=>!c.ok).map(c=>c.item)||[];

          if(offlinePending())missing.push('オフライン動作（起動・編集・PDF・再起動・通信復帰）');
          const issues=[...new Set([...readiness,...failed])];
          const pdfState=p=>!p?'未実施':!p.passed?'要確認':p.files.length+'種一致'+(p.multipage?'（複数ページ）':'');
          const actual=deliveries.summary,levels=fileLevels(deliveries),dispatch=dispatchInfo(deliveries);
          const excluded=deviceItems.filter(k=>device.manual[k].result==='対象外');
          if(levels.simulation)simulated.push('表示値によるSHA-256模擬照合 '+levels.simulation+'件');
          const phaseLabel=({after_save:'保存直後',final:'最終確認後',initial:'開始時点'})[deliveries.phase]||'未照合';
          const dispatchLabel=({stop:'配布停止',test:'テスト用・本番利用不可',review:'要確認',ready:'配布準備完了'})[dispatch.kind];
          const mobileMissing=Object.values(devices.iphone_modes).some(rows=>!rows.some(r=>r.operation==='成功'&&!r.remaining));
          const deviceKind=device.environment.iphone_hint?'iPhone':device.environment.touch_points?'タッチ端末':'PC';
          const previous=deviceItems.filter(k=>device.manual[k].verification_id&&device.manual[k].verification_id!==report.verification_id);

          const suite=tests.suite, recovery=tests.recovery;
          const verdict=[
            '総合判定　'+(issues.length?'要確認 '+issues.length+'件':missing.length||mobileMissing?'未確認あり':excluded.length?'対象外あり':'全項目確認済み')+'　／　未取得・未確認 '+missing.length+'件',
            'Googleシート　全'+report.matched_rows+'行一致　／　既存データ維持 '+(report.preservation?.matched?'確認済み':'未確認'),
            '用途　'+(outputPolicy().test?'テスト用（本番利用不可）':report.purpose),
            '最終退避　'+(ready?.backup.reason||'確認中'),
            '総合テスト　'+(suite?suite.passed_count+' / '+suite.case_count+(suite.verification_id!==report.verification_id?'（前の照合時点）':''):'未実施')+
              '　／　別集計（通常7件＋消失8件）復元テスト　'+(recovery?recovery.passed_count+' / '+recovery.case_count:'未実施'),
            'オフライン動作（端末の検知記録）　'+trialSummary(),
            'スマホ幅　'+phoneStatus(tests.phone)+'（プレビュー）'+
              '　／　iPhone実機　'+(device.environment.iphone_hint?device.manual[deviceItems[0]].result:'未確認'),
            modeText(devices.iphone_modes),
            '当端末の手動確認　成功 '+devices.local.success+' / '+deviceItems.length+' ／ 共有先での受信 '+device.manual[deviceItems[11]].result,
            '記録時点　'+phaseLabel+' ／ '+deviceKind+'・'+device.environment.browser_hint+'・'+device.mode,
            'iPhoneの確認　'+(mobileMissing?'Safari・ホーム画面の両方の完了記録なし':'両モード記録済み')+' ／ 取り込み記録は自己申告',
            ...deviceItems.filter(k=>device.manual[k].result!=='成功'&&device.manual[k].reason).map(k=>k+'　'+device.manual[k].result+'（'+device.manual[k].reason+'）'),
            '以前の照合時点の手動記録　'+(previous.join('、')||'なし')+' ／ 対象外　'+(excluded.join('、')||'なし'),
            '生成内容一致 '+levels.generated+'件 ／ 模擬一致 '+levels.simulation+'件 ／ 外部照合一致（自己申告） '+levels.external+'件 ／ 取得方法不明 '+levels.unspecified+'件',
            ...auditLines(deliveries),
            '配布判定　'+[...new Set([dispatchLabel,...dispatch.reasons])].join(' ／ '),
            '最新版の共有承認 '+dispatch.approved+'件 ／ 共有操作完了 '+dispatch.shared+'件 ／ 受信確認（手動） '+dispatch.received+'件',
            'PDF検証　表示中 '+pdfState(tests.pdf)+' ／ 別公演 '+pdfState(tests.additional_pdf),
            '保存直後・最終の総合テスト　'+Object.values(phases).map(t=>t?t.passed_count+' / '+t.case_count:'未実施').join(' ／ '),
            '保存ファイルの再読込　最新版 '+actual.verified+'件一致 ／ 未確認 '+actual.unverified+'件 ／ 不一致未解決 '+actual.unresolved+'件 ／ 解決済み '+actual.resolved+'件 ／ 旧版履歴 '+actual.old+'件',
            ...(issues.length?['要確認　'+issues.join('・')]:[])
          ].join('\n');
          const fileMissing=x=>['配布ファイルの再読込','保存した検証ZIPの再読込'].includes(x);
          const categories={offline:Object.fromEntries(trialSteps.map(([key])=>[key,trialRecord()[key]||null])),preview:{checked:tests.phone?.checks.length||0,review:warnings.length},automated:missing.filter(x=>!x.startsWith('手動確認')&&!fileMissing(x)),
            files:missing.filter(fileMissing),manual:devices.local.remaining,iphone:devices.iphone_modes};
          add('unverified-items.json',{missing,review:failed,simulated,readiness,issues,verdict,categories,excluded,previous,
            mobile_pending:mobileMissing,dispatch,levels,device_kind:deviceKind,verification_id:report.verification_id});
          return {run,tests,missing,failed,simulated,files,now,add,readiness,verdict};
      }
      const reportTabs=Array.from($('report-tabs').querySelectorAll('[role=tab]'));
      function selectReportTab(name,focus=true){
        for(const button of reportTabs){
          const selected=button.id==='tab-'+name;
          button.setAttribute('aria-selected',String(selected));
          button.tabIndex=selected?0:-1;
          $(button.getAttribute('aria-controls')).hidden=!selected;
          if(selected&&focus)button.focus({preventScroll:true});
        }
        $('final-dialog').scrollTop=0;
        if(name==='files')showLedger();
        if(name==='output')refreshSources();
      }
      reportTabs.forEach((button,i)=>{
        button.onclick=()=>selectReportTab(button.id.slice(4));
        button.onkeydown=e=>{
          const n=reportTabs.length;
          const target={ArrowRight:(i+1)%n,ArrowLeft:(i+n-1)%n,Home:0,End:n-1}[e.key];
          if(target!==undefined){e.preventDefault();reportTabs[target].click();}
        };
      });
      $('open-tests').onclick=()=>selectReportTab('tests');
      $('open-output').onclick=()=>selectReportTab('output');
      function reportSummary(r,tests,failed,missing,readiness){
        const ledger=deliveryReport(),stats=ledger.summary,devices=combinedReport();
        const phases=phaseResults(currentRun());
        const score=x=>x?(x.passed?'✓ ':'要確認 ')+x.passed_count+' / '+x.case_count:'未実施';
        const metrics=[
          ['シート明細',r.matched_rows+'行一致'],
          ['既存データ',r.preservation?.matched?'維持を確認':'未確認'],
          ['総合テスト',score(tests.suite)],
          ['復元シミュレーション',score(tests.recovery)],
          ['スマホプレビュー',phoneStatus(tests.phone)],
          ['保存ファイル',stats.unresolved?'不一致あり':stats.outdated?'旧版あり':stats.current+stats.pending?stats.verified+' / '+(stats.current+stats.pending)+'件一致':'対象なし']
        ];
        const issues=[...new Set([...readiness,...failed])];
        const ids=['data','data','tests','tests','device','files'];
        const links=[];
        function jump(label,where,risk=false){
          const b=document.createElement('button');
          b.textContent=label+'　›';b.dataset.risk=String(risk);
          b.onclick=()=>where==='phone'?($('phone-detail').open=true,$('phone-detail').scrollIntoView({block:'center'})):selectReportTab(where);
          links.push(b);
        }
        for(const message of issues)jump('要確認　'+message,/スマホ表示/.test(message)?'phone':/検証ZIP/.test(message)?'output':
          /配布ファイル/.test(message)?'files':/テスト|診断|PDF|総合/.test(message)?'tests':deviceItems.includes(message)?'device':'data',true);
        if(stats.unverified)jump('保存ファイル　未確認 '+stats.unverified+'件','files');
        if(missing.includes('保存した検証ZIPの再読込'))jump('検証ZIP　未確認','output');
        if(offlinePending())jump('オフライン動作　未確認あり','device');
        if(missing.some(x=>x.startsWith('手動確認・')))jump('手動確認　残り '+missing.filter(x=>x.startsWith('手動確認・')).length+'項目','device');
        const reminders=links.filter(b=>b.dataset.risk!=='true');
        $('report-alerts').replaceChildren(...links.filter(b=>b.dataset.risk==='true'));
        $('report-reminders').hidden=!reminders.length;
        $('reminder-links').replaceChildren(...reminders);
        $('report-ok').querySelector('summary').textContent='照合結果の詳細　明細 '+r.matched_rows+'行 ／ 総合 '+score(tests.suite);
        $('phone-detail').hidden=!tests.phone?.checks.some(c=>c.review);
        $('phone-summary').textContent=comparePhones(phonePhases()).text;
        phoneLinks($('report-phone'),tests.phone);
        $('report-trial').textContent='オフライン動作（ブラウザ検知）　'+trialSummary();
        $('report-metrics').replaceChildren(...metrics.map(([label,value],i)=>{
          const tile=document.createElement('button'),strong=document.createElement('strong');
          tile.onclick=()=>selectReportTab(ids[i]);
          strong.textContent=value;tile.append(label,strong);return tile;
        }));
        const stage=r.phase==='after_save'?'保存直後':currentRun().final?.verification_id===r.verification_id?'最終照合':'開始時';
        $('open-tests').textContent=stage==='開始時'?'自動テストへ':stage+'のテストへ';
        $('test-phases').textContent='現在の時点　'+stage+'\n保存直後　'+score(phases.after_save)+'　／　最終照合　'+score(phases.final)+
          '\n総合239件とは別に集計　復元15件（通常7件＋消失8件）　'+score(tests.recovery);
        $('report-progress').textContent=stage+'　要確認 '+issues.length+'項目　未取得・未確認 '+missing.length+'件';
        $('report-next').textContent=issues.length?'要確認の項目を選ぶと詳細に移動します。':
          !currentRun().after?'開始時点を記録し、Muse作業ナビで次の手順を確認できます。':
          r.phase==='after_save'&&!phases.after_save?'次の照合に進む前に「自動テスト」で保存直後の結果を記録できます。':
          !phases.final?'最終照合後に「自動テスト」を実行してください。':
          stats.unresolved||stats.unverified?'「配布確認」で保存したPDF・ZIPを照合できます。':
          offlinePending()?'「ライブ前チェック」で実機の確認手順を開けます。':'証拠出力からMuse提出用ZIPを作成できます。';
        $('report-device-info').textContent=modeText(devices.iphone_modes)+'\nこの端末の手動確認　成功 '+devices.local.success+' / '+deviceItems.length+'件';
        quickFiles(ledger);
      }
      function refreshVerdict(){
        if (!$('final-dialog').open || !proofReady()) return;
        const r=currentProof(),{verdict,failed,readiness,missing,tests}=collectEvidence(r);
        reportSummary(r,tests,failed,missing,readiness);
        $('verdict').textContent=verdict;
        $('verdict').dataset.risk=String(!!(failed.length+readiness.length));
        $('retry-backup').hidden=!readiness.includes('最終退避');
        const labels={'phone-preview.json':'スマホ幅プレビュー','recovery-tests.json':'復元テスト','pdf-validation.json':'配布PDFの検証',
          'verification-suite-after-save.json':'保存直後の総合テスト','verification-suite-final.json':'最終照合の総合テスト',
          'backup-checkpoints.json':'保存前後の退避記録','verification-suite.json':'総合239件','verification-start.json':'開始時点','verification-after-save.json':'保存直後','verification-final.json':'最終照合'};
        $('todo-list').textContent=[...new Set([...readiness,...failed,...missing])].map(k=>'・'+(labels[k]||k)).join('\n')||'未確認項目はありません。';
        const rec=tests.recovery;
        $('recovery-detail').textContent=rec?rec.reason||rec.cases.map(c=>(c.passed?'✓ ':'! ')+c.name+
          (c.after?'　全'+c.checked_fields+'項目　'+c.before.join('/')+' → '+c.after.join('/'):'')).join('\n'):'未実施';
        const next=finalText(r,verdict);
        if ($('final-text').textContent!==next) $('final-result').hidden=true;
        $('final-text').textContent=next;
        showPacket(r,currentRun(),deliveryReport());
      }
      function showCheckpoints(){
        const run=currentRun();
        $('bundle-info').textContent=[['開始時',run.start],['保存直後',run.after],['最終確認',run.final]].map(([label,p])=>
          label+'　'+(p?jst(p.checked_at)+'　'+p.event_id+'　全体 '+p.matched_rows+'行\n'+p.verification_id:'未取得')).join('\n');
        $('bundle-status').textContent='';
        $('batch-state').textContent='';$('evidence-status').textContent='';showBatches();refreshVerdict();
      }
      $('bundle-start').onclick=async()=>{
        if(!proofReady()) return forgetProof();
        const start=currentProof();
        if(!await ask('新しい検証を開始しますか？','現在の照合を開始時点として記録します。','このタブの前回の検証セットを入れ替えます。公演やGoogleシートは変更しません。','開始する')) return;
        if (!proofReady() || start!==currentProof()) return forgetProof();
        keepRun({run_id:crypto.randomUUID(),start,hash:state.sheet.hash});
        closeTestReview();
        $('proof-save').hidden=$('proof-test-result').hidden=true;
        showCheckpoints();
        showLedger();
      };
      function evidenceDifferences(expected,actual,section){
        const errors=[],normal=JSON.parse(JSON.stringify(expected));
        compareVerification(normal,actual,section,errors);
        const show=(obj,path)=>{
          const value=path.split('.').slice(1).reduce((v,k)=>v?.[k],obj);
          if(value===undefined)return 'なし';
          return JSON.stringify(value).slice(0,70);
        };
        return errors.slice(0,6).map(p=>p+'　現在 '+show(normal,p)+' ／ ZIP '+show(actual,p));
      }
      function requireEvidence(expected,actual,section){
        const diff=evidenceDifferences(expected,actual,section);
        if(diff.length)throw Error('不一致　'+diff.join('\n'));
      }
      async function verifyEvidence(blob,expected){
        const expectedSet=museReport(),reference=structuredClone(currentRun());
        await refreshDigests();
        const liveDistribution=deliveryReport();
        const distribution=structuredClone(liveDistribution.summary),levels=fileLevels(liveDistribution);
        const liveOutputs=allOutputs(liveDistribution).map(o=>[o.output_id,o.sha256,o.state]);

        const files=await window.readStageArchive(blob);
        const match=(test,what)=>{if(!test)throw Error(what+' が一致しません。');};
        const byName=new Map(files.map(f=>[f.name,f]));
        const read=async name=>JSON.parse(await byName.get(name).text());
        match(byName.has('manifest.json'),'検証ZIP形式');
        const m=await read('manifest.json');
        match(m.app===expected.app&&m.event_id===expected.event_id&&m.revision===expected.revision&&
          m.sheet_id_suffix===expected.sheet_id_suffix,'アプリ・公演・シート');
        match(m.verification_id===expected.verification_id&&m.run_id===reference.run_id,'現在の検証ID・検証セット');
        requireEvidence(packetPlan(expected,reference,liveDistribution).files,m.submission?.names,'提出候補');
        match(JSON.stringify(m.files)===JSON.stringify(files.map(f=>f.name)),'収録一覧');
        match(m.sha256&&Object.keys(m.sha256).length===files.length-1,'本文ハッシュ件数');
        for(const f of files)if(f.name!=='manifest.json')
          match(m.sha256[f.name]===await fileHash(f),'SHA-256 '+f.name);
        match(byName.size===files.length,'重複ファイル名');
        match(byName.has('workflow.json'),'作業履歴');
        const workflow=await read('workflow.json');
        match(workflow.event_id===expected.event_id&&workflow.revision===expected.revision&&workflow.run_id===reference.run_id&&
          workflow.steps?.length===10&&workflow.steps.every((s,i)=>s.step===i+1&&s.name===flowNames[i]),'作業履歴の対象・工程');
        const checkpoints={start:'start',after_save:'after-save',final:'final'};
        const ids=[];
        for(const [phase,slug] of Object.entries(checkpoints)){
          const id=m.checkpoints[phase]?.id,file='verification-'+slug+'.json';
          match(!!id===byName.has(file),file);
          if(id){
            const value=await read(file);ids.push(id);
            match(value.app===expected.app&&(phase==='start'||value.event_id===expected.event_id&&value.revision===expected.revision),file+' バージョン・対象公演');
            const known=reference[phase==='after_save'?'after':phase];
            if(id===expected.verification_id)requireEvidence(expected,value,file.slice(0,-5));
            else if(known)requireEvidence(known,value,file.slice(0,-5));
            match(value.verification_id===id&&value.event_id===m.checkpoints[phase].event_id&&
              value.matched_rows===m.checkpoints[phase].matched_rows&&value.checked_at===m.checkpoints[phase].checked_at,file+' 検証時点');
          }
          if(phase==='start')continue;
          const suite='verification-suite-'+slug+'.json',cp=m.suite_checkpoints[phase];
          if(byName.has(suite)){
            const run=await read(suite);
            match(run.app===expected.app&&run.event_id===expected.event_id&&run.revision===expected.revision,suite+' バージョン・公演');
            match(id&&run.verification_id===id&&run.verification?.verification_id===id&&cp.verification_id===id&&
              run.passed===cp.passed&&run.case_count===cp.count,suite+' 検証ID・結果');
          }else match(cp==='未実施',suite);
        }
        match(ids.includes(m.verification_id)&&new Set(ids).size===ids.length,'検証時点');
        if(byName.has('delivery-files.json')){
          const ledger=await read('delivery-files.json'),outputs=allOutputs(ledger);
          classifyOutputs(outputs,ledger.history);
          requireEvidence(allOutputs(liveDistribution).map(o=>[o.output_id,o.superseded_by||null,o.previous_output_ids||[]]),
            outputs.map(o=>[o.output_id,o.superseded_by||null,o.previous_output_ids||[]]),'今回の対象と再出力履歴');
          requireEvidence(allOutputs(liveDistribution).map(o=>o.preview_only),outputs.map(o=>o.preview_only),'配布対象の分類');
          requireEvidence(outputHistory(liveDistribution),ledger.output_history,'連続する出力の差分');
          requireEvidence(changeRecords(liveDistribution),ledger.changes,'出力別の行差分');
          match(ledger.verification_id===m.verification_id&&ledger.run_id===m.run_id&&ledger.event_id===m.event_id&&
            (ledger.final_verification_id||null)===(m.checkpoints.final?.id||null),'配布記録の検証ID');
          requireEvidence(distribution,ledger.summary,'配布集計');
          requireEvidence(levels,ledger.levels,'照合根拠');
          requireEvidence(liveOutputs,outputs.map(o=>[o.output_id,o.sha256,o.state]),'出力ID・内容・判定');
          requireEvidence(fileLevels(ledger),ledger.levels,'ZIP内の照合根拠');
          const totals=fileTotals(outputs.map(o=>({...o,state:fileState(o,ledger.history)})),ledger.history);
          match([m.distribution,ledger.summary].every(s=>Object.keys(totals).every(k=>s[k]===totals[k])),'配布件数');
        }
        for(const [name,key] of [['verification-suite','suite'],['verification-tests','verification'],['setlist-tests','setlist'],
          ['phone-preview','phone'],['recovery-tests','recovery'],['pdf-validation','pdf'],['pdf-validation-other','additional_pdf']]){
          if(!byName.has(name+'.json'))continue;
          const data=await read(name+'.json'),testID=m.tests[key]||(['setlist','verification'].includes(key)?m.tests.suite:null);
          if(testID)match(data.verification_id===testID&&testID===expected.verification_id,name+' 検証ID');
          match((!data.app||data.app===expected.app)&&(key==='additional_pdf'||!data.event_id||data.event_id===expected.event_id),name+' 対象・版');
        }
        for(const name of ['device-check','device-summary','readiness'])if(byName.has(name+'.json'))
          match((await read(name+'.json')).verification_id===m.verification_id,name+' 検証ID');
        requireEvidence(distribution,m.distribution,'配布集計');
        match(!!liveOutputs.length===byName.has('delivery-files.json'),'配布記録の有無');
        const set=await read('setlist.json');
        requireEvidence(expectedSet,set,'セトリ');
        const pending=await read('unverified-items.json');
        requireEvidence(levels,pending.levels,'最終報告の照合根拠');
        match(!!reference.after?.preservation===byName.has('preservation.json'),'保存時の維持確認記録');
        if(reference.after?.preservation){
          const saved=await read('preservation.json');
          requireEvidence({phase:'after_save',verification_id:reference.after?.verification_id,...reference.after.preservation},saved,'既存データ維持');
        }
        match(set.event_id===m.event_id&&set.revision===m.revision&&set.rows.length===set.row_count&&
          set.rows.reduce((t,r)=>t+r.duration_sec,0)===set.total_sec&&set.total_sec+set.remaining_sec===set.slot_sec,'セトリの行数・時間');
        match((await byName.get('summary.txt').text()).includes(m.verdict)&&(await read('unverified-items.json')).verdict===m.verdict,'総合判定');
        return files.length;
      }
      function logArchiveRead(proof,ok,count){
        const l=deliveryReport();
        l.archive_reads=[{at:nowISO(),verification_id:proof.verification_id,ok,count},...(l.archive_reads||[])].slice(0,50);
        persistLedger();
      }
      $('evidence-open').onclick=()=>{evidenceFromFiles=false;$('evidence-input').click();};
      let evidenceFromFiles=false;
      $('batch-evidence').onclick=()=>{
        if(!proofReady()){$('file-evidence').textContent='先にこの公演をシートと照合してください。';return;}
        evidenceFromFiles=true;$('evidence-input').click();
      };
      $('evidence-input').onchange=async e=>{
        const file=e.target.files[0],proof=currentProof(),box=$(evidenceFromFiles?'file-evidence':'evidence-status');evidenceFromFiles=false;
        e.target.value='';
        if(!file||!proofReady())return;
        box.textContent='検証ZIPを再読込中…';
        try{
          await loadScript('./pdf.js?release=v51');
          const count=await verifyEvidence(file,proof);
          if(proof===currentProof())logArchiveRead(proof,true,count);
          if(proof===currentProof())box.textContent='再読込一致　'+count+'件 ／ 現在の全項目照合結果・セトリ全行・配布集計・本文SHA-256を確認しました。';
        }catch(err){if(proof===currentProof()){logArchiveRead(proof,false,0);box.textContent='未確認　'+err.message;}}
      };
      // A handoff is always tied to the final proof and its two actual delivery receipts.
      const packetName=(report,run)=>'verification-'+release+'-'+filePart(report.event_id)+'-rev'+report.revision+'-'+run.run_id.slice(0,8)+'.zip';
      // Only the submitted originals, never OAuth, Sheet data or inspection copies.
      const originalLimit=50*1000*1000,originalLifetime=86400000;
      let originalQueue=Promise.resolve(),originalNotice='',cacheRender=0;
      function originalKey(o,sheet=state.sheet?.id){
        return JSON.stringify([sheet,o.app,o.event_id,o.revision,o.run_id,o.output_id]);
      }
      function originalStore(add=null,clear=false,keys=null){
        const work=originalQueue.then(async()=>{if(add)add.data=await add.data.arrayBuffer();}).then(()=>new Promise((resolve,reject)=>{
          let blocked=false;
          const open=indexedDB.open('backstage.muse.originals',1);
          open.onupgradeneeded=()=>open.result.createObjectStore('files',{keyPath:'key'});
          open.onerror=open.onblocked=()=>{blocked=true;reject(Error('一時保存領域を開けません。'));};
          open.onsuccess=()=>{
            const db=open.result;
            if(blocked){db.close();return;}
            let kept=[];
            const tx=db.transaction('files','readwrite'),store=tx.objectStore('files');
            tx.onabort=()=>{db.close();reject(Error('一時保存に失敗しました。端末の空き容量を確認してください。'));};
            tx.oncomplete=()=>{db.close();resolve(kept);};
            if(clear){store.clear();return;}
            if(keys){
              for(const key of keys){
                const get=store.get(key);
                get.onsuccess=()=>{
                  const item=get.result;
                  if(!item)return;
                  if(item.at+originalLifetime<=Date.now()||item.at>Date.now()){store.delete(key);kept.push({key,expired:true});}
                  else kept.push(item);
                };
              }
              return;
            }
            const request=store.getAll();
            request.onsuccess=()=>{
              let bytes=0;
              const entries=request.result.filter(x=>x.key!==add?.key);
              if(add)entries.push(add);
              for(const item of entries.sort((a,b)=>b.at-a.at)){
                if(item.at+originalLifetime<=Date.now()||item.at>Date.now()||item.data.byteLength+bytes>originalLimit){
                  store.delete(item.key);continue;
                }
                bytes+=item.data.byteLength;kept.push(item);
                if(item===add)store.put(item);
              }
            };
          };
        }));
        originalQueue=work.then(()=>{},()=>{});
        return work;
      }
      async function keepOriginal(o,file){
        const key=originalKey(o),at=Date.now();
        if(file.size>originalLimit){originalNotice='50MBを超えるため一時保存できません。';return false;}
        const add={key,at,name:file.name,type:file.type,sha:o.sha256};
        // Queue conversion as well, so clearing cannot race a pending write.
        add.data=file;
        o.cache_until=at+originalLifetime;
        return originalStore(add).then(rows=>{
          const stored=rows.some(x=>x.key===key);
          originalNotice=stored?'':'一時保存の容量を超えました。';
          return stored;
        }).catch(e=>{originalNotice=e.message;showToast('提出用の一時保存ができません。保存済みの2点を選択できます。');});
      }
      let originalTimer,checkingSources=false,sourcePick=null;
      const unavailableOriginals=new Map();
      const cacheLabel=o=>o.members?'配布先別4種ZIP':'スタッフ共通PDF';
      async function readOriginals(receipts){
        const sheet=state.sheet?.id,keys=receipts.map(o=>originalKey(o,sheet));
        let rows;
        try{rows=await originalStore(null,false,keys);}
        catch(e){return receipts.map(o=>({o,reason:'一時保存領域を利用できません'}));}
        return Promise.all(receipts.map(async(o,i)=>{
          const key=keys[i],item=rows.find(x=>x.key===key);
          const unavailable=reason=>{unavailableOriginals.set(key,reason);return {o,reason};};
          if(item?.expired)return unavailable('期限切れ');
          if(!item)return unavailable(unavailableOriginals.get(key)||(o.cache_until<=Date.now()?'期限切れ':'未保存・削除済み'));
          try{
            const f=new File([item.data],item.name,{type:item.type});
            if(f.name!==o.filename||f.size!==o.bytes||item.sha!==o.sha256||await fileHash(f)!==o.sha256)
              return unavailable('破損・不一致');
            const until=item.at+originalLifetime;
            if(until<=Date.now())return unavailable('期限切れ');
            unavailableOriginals.delete(key);
            return {o,file:f,until};
          }catch{return unavailable('読み込み失敗');}
        }));
      }
      function sourceReady(ready){
        const btn=$('submit-muse');
        if(ready)delete btn.dataset.blocked;else btn.dataset.blocked='true';
        btn.disabled=!ready||assembling||!!batchJob||checkingSources;
      }
      function sourceLine(title,note,info='',warn=false){
        const box=document.createElement('div'),heading=document.createElement('strong'),meta=document.createElement('span');
        heading.textContent=title;meta.textContent=note;box.append(heading,meta);
        box.dataset.warn=String(warn);
        if(info){
          const d=document.createElement('details'),s=document.createElement('summary'),p=document.createElement('p');
          s.textContent='ファイル情報';p.textContent=info;d.append(s,p);box.append(d);
        }
        return box;
      }
      function sourceCurrent(plan){
        return $('final-dialog').open&&proofReady()&&packetPlan(currentProof(),currentRun(),deliveryReport()).identity===plan.identity;
      }
      async function showOriginals(plan){
        const seq=++cacheRender,notice=$('cache-status');
        clearTimeout(originalTimer);sourceReady(false);
        const entries=await readOriginals(plan.receipts);
        if(seq!==cacheRender||!sourceCurrent(plan))return;
        if(latestSubmission?.identity===plan.identity){
          const until=Date.parse(latestSubmission.at)+originalLifetime,delta=until-Date.now();
          if(delta<=3600000&&$('package-storage').dataset.sha===latestSubmission.sha){
            $('package-storage').textContent=delta>0?'提出ZIPは残り'+Math.ceil(delta/60000)+'分で期限切れです。':'提出ZIPの再ダウンロード期限が切れました。元2点の状態も確認してください。';
          }
        }
        const valid=entries.filter(e=>e.file&&e.until>Date.now()),missing=entries.filter(e=>!valid.includes(e));
        const lines=[sourceLine('検証ZIP　'+currentRun().run_id.slice(0,8),'作成時に照合表と一緒に収録',plan.files[0])];
        let delay=60000;
        for(const zip of [false,true]){
          const entry=entries.find(e=>!!e.o.members===zip);
          if(!entry){lines.push(sourceLine(zip?'配布先別4種ZIP':'スタッフ共通PDF','未出力', '',true));continue;}
          const {o,until,reason}=entry;
          const remaining=until-Date.now(),min=Math.ceil(remaining/60000);
          const available=valid.includes(entry);
          const ttl=min<1?'残り1分未満':'残り'+(min>=60?Math.floor(min/60)+'時間':'')+(min%60?min%60+'分':'');
          const desc=available?'✓ '+ttl+'　'+jst(until)+'まで':reason||'期限切れ';
          if(available)delay=Math.min(delay,Math.max(100,remaining));
          lines.push(sourceLine(cacheLabel(o)+'　'+o.output_id.slice(0,8),desc,
            [o.filename,o.bytes+' B　作成 '+jst(o.created_at),'SHA-256 '+o.sha256,...(o.members||[]).map(m=>m.role+'　'+m.output_id.slice(0,8))].join('\n'),
            !available||remaining<=3600000));
        }
        $('source-list').replaceChildren(...lines);
        const ready=valid.length===2;
        const hint=missing.map(e=>cacheLabel(e.o)+'（'+(e.reason||'期限切れ')+'）').join('、');
        notice.dataset.warn=String(!ready);
        notice.textContent='一時データ照合 '+valid.length+' / 2点　'+(ready?(plan.gaps.length?'元ファイルは利用可能です。':'提出用ZIPを作成できます。'):
          (hint?hint+'。保存済みファイルを選び直してください。':'配布表で不足分を出力してください。')+originalNotice);
        $('use-originals').hidden=!missing.length;
        $('use-originals').textContent=missing.length===1?'保存済みの'+cacheLabel(missing[0].o)+'を選択':'保存済みのPDF・ZIPを選択';
        $('output-new').hidden=ready;
        $('workflow-cache').textContent=ready?'元ファイル 2/2　利用可能':'元ファイル '+valid.length+'/2　証拠出力で確認してください';
        $('workflow-cache').dataset.warn=String(!ready);
        sourceReady(ready&&!plan.gaps.length);
        if(valid.length)originalTimer=setTimeout(refreshSources,delay);
      }
      function refreshSources(){
        if(!$('final-dialog').open)return;
        if(!proofReady()){sourceReady(false);return;}
        return showOriginals(packetPlan(currentProof(),currentRun(),deliveryReport()));
      }
      $('final-dialog').addEventListener('close',()=>{clearTimeout(originalTimer);++cacheRender;});
      document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshSources();});
      window.addEventListener('pageshow',refreshSources);
      $('clear-originals').onclick=async()=>{
        if(assembling||checkingSources)return;
        sourceReady(false);++cacheRender;
        try{
          await originalStore(null,true);originalNotice='';
          for(const o of allOutputs(deliveryReport()))unavailableOriginals.set(originalKey(o),'削除済み');
          $('submit-result').textContent='提出用の一時データを削除しました。出力履歴は残っています。';
        }catch(e){$('submit-result').textContent='削除できませんでした。'+e.message;}
        await refreshSources();
      };
      $('use-originals').onclick=()=>{
        if(!proofReady()||assembling||checkingSources)return;
        sourcePick=packetPlan(currentProof(),currentRun(),deliveryReport());$('submit-sources').click();
      };
      $('edition-open').onclick=()=>{
        $('report-ledger').click();
        const dest=$('edition-choice').hidden?$('target-stats'):$('edition-choice');
        dest.scrollIntoView({block:'center'});dest.querySelector('select')?.focus();
      };
      $('output-new').onclick=()=>{
        $('final-dialog').close();document.querySelector('[data-tab=handout]').click();$('pdf-tools').scrollIntoView({block:'center'});
      };
      originalStore().catch(()=>{originalNotice='端末内の一時保存が使えません。';});
      let latestSubmission=null,assembling=false;
      const submissionName=(r,run)=>'Muse提出用_'+release+'_'+filePart(r.event_id)+'_rev'+r.revision+'_'+run.run_id.slice(0,8)+'.zip';
      function submissionPlan(report){
        const run=currentRun(),plan=packetPlan(report,run,deliveryReport());
        if(plan.gaps.length||!proofReady()||report!==currentProof()||externalChange)
          throw Error('先に確認してください　'+(plan.gaps.join('、')||'最新の照合'));
        return {...plan,run,name:submissionName(report,run)};
      }
      async function packetMembers(report,plan,inputs){
        if(inputs.length!==2)throw Error('今回のスタッフ共通PDFと配布先別ZIPを2点まとめて選択してください。');
        const out=[];
        for(const item of plan.receipts){
          const file=inputs.find(f=>f.name===item.filename);
          if(!file||file.size!==item.bytes||await fileHash(file)!==item.sha256)throw Error('別公演・旧版・内容違いを検出しました。必要なファイル　'+item.filename);
          out.push(file);
        }
        if(submissionPlan(report).identity!==plan.identity)throw Error('配布内容が変わりました。');
        return out;
      }
      async function submissionEntries(report,plan,proof,inputs){
        const originals=await packetMembers(report,plan,inputs);
        const items=[proof,...originals],files=[];
        for(const [i,file] of items.entries())files.push({filename:file.name,bytes:file.size,sha256:await fileHash(file),
          output_id:i?plan.receipts[i-1].output_id:plan.run.run_id});
        const meta={app:report.app,event_id:report.event_id,revision:report.revision,verification_id:report.verification_id,
          run_id:plan.run.run_id,sheet_id_suffix:report.sheet_id_suffix,files};
        items.push(new File([JSON.stringify(meta,null,2)],'submission-manifest.json'));
        return items;
      }
      async function buildSubmission(report,plan,proof,inputs){
        const items=await submissionEntries(report,plan,proof,inputs);
        const zip=new File([await window.stagePdfArchive(items)],plan.name,{type:'application/zip'});
        await window.checkEvidenceArchive(zip,items);
        return {zip,meta:JSON.parse(await items.at(-1).text())};
      }
      function packageReceipt(plan){
        const receipt=latestSubmission?.identity===plan.identity?latestSubmission:null;
        $('package-receipt').hidden=!receipt;
        if(!receipt)return;
        $('package-name').textContent=receipt.name;
        $('package-info').textContent=[
          jst(receipt.at)+'　'+receipt.meta.event_id+'　rev.'+receipt.meta.revision,
          receipt.size+' B　SHA-256 '+receipt.sha,
          ...receipt.meta.files.map(f=>f.filename+'　'+f.bytes+' B　SHA-256 '+f.sha256),'submission-manifest.json'
        ].join('\n');
      }
      $('package-copy').onclick=async()=>{
        const name=$('package-name').textContent;
        try{await navigator.clipboard.writeText(name);showToast('ファイル名をコピーしました。');}
        catch{
          const range=document.createRange();range.selectNodeContents($('package-name'));
          getSelection().removeAllRanges();getSelection().addRange(range);$('submit-result').textContent='選択されたファイル名をコピーしてください。';
        }
      };
      async function checkSubmission(zip,report,plan){
        if(zip.name!==plan.name)throw Error('提出名が違います。必要なファイル　'+plan.name);
        const items=await window.readStageArchive(zip,4);
        const proof=items.find(f=>f.name===plan.files[0]),manifest=items.find(f=>f.name==='submission-manifest.json');
        if(!proof||!manifest||items.length!==4||manifest.size>50000)throw Error('提出用ZIPの構成が違います。');
        const inputs=items.filter(f=>f!==proof&&f!==manifest);
        await verifyEvidence(proof,report);
        const expected=(await submissionEntries(report,plan,proof,inputs)).at(-1);
        if(await expected.text()!==await manifest.text())throw Error('提出用の照合表が一致しません。');
        const pack=plan.receipts.find(o=>o.members);
        const pdfs=await window.readStageArchive(inputs.find(f=>f.name===pack.filename),4);
        if(pdfs.length!==4)throw Error('配布先別PDFが4種類揃っていません。');
        for(const m of pack.members){
          const f=pdfs.find(p=>p.name===m.filename);
          if(!f||f.size!==m.bytes||await fileHash(f)!==m.sha256)throw Error(m.role+'の収録内容が一致しません。');
        }
        if(latestSubmission?.identity===plan.identity&&latestSubmission.sha!==await fileHash(zip))throw Error('このタブで最後に作成した提出用ZIPと異なります。');
      }
      $('submit-check').onclick=()=>$('submit-input').click();
      $('submit-input').onchange=async e=>{
        const file=e.target.files[0];e.target.value='';
        if(!file||assembling||batchJob)return;
        const report=currentProof(),out=$('submit-result');
        assembling=true;lockChecks(true);
        $('inner-result').textContent='';out.dataset.error='false';out.textContent='提出用ZIPの3点と照合表を確認中…';
        try{
          const plan=submissionPlan(report);
          await loadScript('./pdf.js?release=v51');
          await checkSubmission(file,report,plan);
          if(submissionPlan(report).identity!==plan.identity)throw Error('対象が変わりました。');
          const sha256=await fileHash(file);
          if(!proofReady()||submissionPlan(report).identity!==plan.identity)throw Error('対象が変わりました。');
          const l=deliveryReport(),files=plan.receipts.flatMap(o=>[o,...(o.members||[])]).map(({output_id,sha256})=>({output_id,sha256}));
          l.package_checks=[{at:nowISO(),sha256,files,ok:true,run_id:l.run_id,verification_id:report.verification_id},...(l.package_checks||[])].slice(0,20);
          persistLedger();renderChannels(l);
          $('inner-result').textContent='提出ZIP内で確認　共通PDF 1/1・配布ZIP 1/1・内包PDF 4/4。配布用の元ファイルの再読込には含めません。';
          out.textContent='✓ 保存した提出用ZIPの3点と照合表が一致しました。添付・送信は未実施です。';
        }catch(err){out.dataset.error='true';out.textContent='提出保留　'+err.message;}
        finally{assembling=false;lockChecks(false);}
      };
      let latestPacket=null;
      function packetPlan(report,run,ledger){
        const gaps=[],phases=phaseResults(run);
        const belongs=x=>x?.app===report.app&&x.event_id===report.event_id&&x.revision===report.revision;
        if(!run.start||run.start.app!==report.app)gaps.push('今回の開始時点');
        for(const [key,label,proof] of [['after_save','保存直後',run.after],['final','最終照合',run.final]]){
          if(!belongs(proof)||key==='final'&&proof?.verification_id!==report.verification_id)gaps.push(key==='final'?label:label+'の照合');
          if(!belongs(phases[key])||!phases[key]?.passed)gaps.push(label+'の総合テスト');
        }
        const eligible=o=>belongs(o)&&o.run_id===run.run_id&&o.current&&inScope(o)&&o.generated_verified&&
          [run.after?.verification_id,run.final?.verification_id,...(run.pastFinalIds||[])].filter(Boolean).includes(o.verification_id);
        const pdf=ledger.outputs.find(o=>!o.members&&o.role==='スタッフ共通'&&eligible(o));
        const zip=ledger.outputs.find(o=>o.members?.length===4&&eligible(o)&&o.members.every(eligible));
        if(!pdf)gaps.push('今回のスタッフ共通PDF');
        if(!zip)gaps.push('今回の配布先別4種ZIP');
        if(ledger.summary.unresolved)gaps.push('配布ファイルの不一致解消');
        if(currentRisk())gaps.push('前回との差の確認');
        const name=packetName(report,run);
        const files=[name,pdf?.filename,zip?.filename];
        const identity=JSON.stringify([report.verification_id,files]);
        return {files,identity,gaps,receipts:[pdf,zip].filter(Boolean)};
      }
      function packetTasks(plan,run){
        const pending=$('packet-tasks'),overview=$('workflow'),done=$('workflow-done');
        pending.replaceChildren();overview.replaceChildren();done.replaceChildren();
        if(plan.gaps.length)sourceReady(false);
        const stages=['今回の開始時点','保存直後の照合','保存直後の総合テスト','今回のスタッフ共通PDF','今回の配布先別4種ZIP','最終照合','最終照合の総合テスト'];
        const tasks=[...new Set([...stages,...plan.gaps])];
        for(const task of tasks){
          const name=task;
          if(!plan.gaps.includes(task)){
            const item=document.createElement('li');item.textContent='✓ '+name;done.append(item);continue;
          }
          const tests=task.includes('テスト'),output=/PDF|4種ZIP/.test(task),files=task.includes('不一致');
          const hint=tests?(task.includes('保存直後')&&run.final?'保存直後の記録なし・時点を確認':'自動テストへ'):
            output?'配布表へ':files?'配布確認へ':task.includes('開始')?'開始手順へ':
            task.includes('最終')?'シートと照合へ':task.includes('前回')?'前回との差へ':'保存状態を確認';
          for(const root of [pending,overview]){
            const b=document.createElement('button');b.textContent=name+'　'+hint+' ›';
            b.onclick=()=>{
              if(tests||files)return selectReportTab(tests?'tests':'files');
              if(task.includes('開始')){selectReportTab('output');$('bundle-start').focus();return;}
              $('final-dialog').close();
              if(task.includes('前回'))return $('loss-open').click();
              document.querySelector(output?'[data-tab="handout"]':'[data-tab="editor"]').click();
              const el=$(output?(task.includes('PDF')?'pdf-tools':'pdf-pack'):task.includes('最終')?'btn-check-sheet':'btn-save-event');
              if(el){el.scrollIntoView({block:'center'});el.focus();}
            };
            root.append(b);
          }
        }
        $('workflow-summary').textContent='検証記録　'+done.childElementCount+' / '+tasks.length;
        if(!plan.gaps.length)pending.textContent='✓ 検証記録が揃いました。';
        const phases=phaseResults(run);
        const result=entry=>!entry?'未実施':entry.passed?'合格':'要確認';
        $('workflow-score').textContent='総合テスト　保存直後 '+result(phases.after_save)+' ／ 最終 '+result(phases.final);
      }
      function showPacket(report,run,ledger){
        const plan=packetPlan(report,run,ledger);
        const ready=latestPacket?.identity===plan.identity;
        const target=$('submit-result');
        const taskKey=JSON.stringify([plan.identity,plan.gaps]);
        if(target.dataset.identity!==taskKey){
          target.dataset.identity=taskKey;target.dataset.error='false';
          $('inner-result').textContent='';$('package-receipt').hidden=true;$('package-storage').textContent='';
          resetOutside();
          target.textContent=plan.gaps.length?'上の未完了項目から手順を確認できます。':'';
        }
        const checklist=[...plan.gaps];
        packetTasks(plan,run);
        packageReceipt(plan);
        showOriginals(plan);
        const lines=[report.app+'　'+report.event_id+'　rev.'+report.revision,
          '検証ID　'+report.verification_id,
          ...plan.files.map((name,i)=>(i+1)+'　'+(name||'未取得')),
          checklist.length?'不足・要確認　'+checklist.join(' ／ '):'3ファイルの候補が揃いました。保存先の照合は別途必要です。'];
        $('packet-list').textContent=lines.join('\n');
        const valid=ready&&!plan.gaps.length;
        $('packet-pick').disabled=!valid;
        if(!valid)$('packet-result').textContent='';
        $('packet-report').value=[$('final-text').textContent,'','提出候補（添付・外部送信は行っていません）',...lines].join('\n');
      }
      $('packet-copy').onclick=async()=>{
        const field=$('packet-report');
        const proof=currentProof();
        if(proofReady()&&proof){
          const plan=packetPlan(proof,currentRun(),deliveryReport());
          if(latestSubmission?.identity===plan.identity&&!plan.gaps.length){
            field.value=[$('final-text').textContent,'','Muse提出用ZIP（添付・送信は別操作）',
              submissionName(proof,currentRun()),'SHA-256 '+latestSubmission.sha,$('submit-result').textContent].join('\n');
          }
        }
        try{await navigator.clipboard.writeText(field.value);showToast('提出用の報告文をコピーしました');}
        catch{field.focus();field.select();showToast('選択した報告文をコピーしてください');}
      };
      $('packet-pick').onclick=()=>$('packet-input').click();
      $('packet-input').onchange=async e=>{
        const files=Array.from(e.target.files);e.target.value='';
        const packet=latestPacket,result=$('packet-result'),report=currentProof();
        const stable=()=>packet&&packet===latestPacket&&proofReady()&&report===currentProof()&&$('final-dialog').open;
        if(!stable())return;
        result.textContent='保存先の3ファイルを確認中…';
        try{
          const plan=packetPlan(report,currentRun(),deliveryReport());
          if(plan.identity!==packet.identity||plan.gaps.length)throw Error('検証ZIPを作成し直してください。');
          const expected=[packet,...plan.receipts];
          if(files.length!==3)throw Error('検証ZIP、スタッフ共通PDF、配布先別ZIPの3点だけを選んでください。');
          for(const item of expected){
            const file=files.find(f=>f.name===item.filename);
            if(!file||file.size!==item.bytes||await fileHash(file)!==item.sha256)throw Error('旧版・別公演・名前または内容の不一致。必要なファイル　'+item.filename);
          }
          if(!stable())return;
          if(packetPlan(report,currentRun(),deliveryReport()).identity!==packet.identity)throw Error('配布内容が変わりました。再確認してください。');
          result.textContent='✓ 3/3　ファイル名・サイズ・SHA-256が今回の出力と一致しました。送信や共有はしていません。';
        }catch(error){result.textContent='提出保留　'+error.message;}
      };


      $('submit-muse').onclick=async()=>{
        if(assembling||batchJob||checkingSources)return;
        const report=currentProof(),status=$('submit-result');
        checkingSources=true;sourceReady(false);
        try{
          const plan=submissionPlan(report),entries=await readOriginals(plan.receipts);
          if(entries.some(e=>!e.file||e.until<=Date.now()))throw Error('一時データを利用できません。各ファイルの状態を確認してください。');
          if(!sourceCurrent(plan)||currentProof()!==report)return;
          await saveEvidence(entries.map(e=>e.file));
        }catch(err){status.dataset.error='true';status.textContent=err.message;}
        finally{checkingSources=false;await refreshSources();}
      };
      $('submit-sources').onchange=async e=>{
        const files=Array.from(e.target.files),plan=sourcePick,status=$('submit-result');
        e.target.value='';sourcePick=null;
        if(!files.length||!plan||assembling||checkingSources)return;
        checkingSources=true;sourceReady(false);
        try{
          if(!sourceCurrent(plan)||files.length>2||new Set(files.map(f=>f.name)).size!==files.length)
            throw Error('対象またはファイル数を確認してください。');
          const items=[];
          for(const file of files){
            const o=plan.receipts.find(o=>o.filename===file.name);
            if(!o||file.size!==o.bytes||await fileHash(file)!==o.sha256)throw Error('名前・サイズ・SHA-256が今回の対象と一致しません。');
            items.push([o,file]);
          }
          for(const [o,file] of items){
            if(!sourceCurrent(plan))throw Error('選択対象が変わりました。');
            if(!await keepOriginal(o,file)){
              if(sourceCurrent(plan)&&!plan.gaps.length){
                const selected=new Map(items.map(([receipt,file])=>[receipt.filename,file]));
                for(const e of await readOriginals(plan.receipts))if(e.file&&!selected.has(e.file.name))selected.set(e.file.name,e.file);
                if(selected.size===2&&sourceCurrent(plan))return await saveEvidence([...selected.values()]);
              }
              throw Error(originalNotice+' 元の2点をまとめて選択してください。');
            }
          }
          if(!sourceCurrent(plan))return;
          sessionStorage.setItem(ledgerKey(),JSON.stringify(deliveryReport()));
          status.dataset.error='false';status.textContent='提出用の一時データを再取得しました。配布前の実ファイル照合は別に行います。';
        }catch(err){status.dataset.error='true';status.textContent=err.message;}
        finally{checkingSources=false;await refreshSources();}
      };
      $('bundle-save').onclick=()=>saveEvidence();
      async function saveEvidence(inputs=null){
        if(assembling||batchJob)return;
        if (!proofReady()) return forgetProof();
        const report=currentProof(),status=inputs?$('submit-result'):$('bundle-status');
        assembling=true;
        const live=()=>proofReady() && currentProof()===report && $('final-dialog').open;

        lockChecks(true);
        status.dataset.error='false';status.textContent='検証記録を確認しています…';
        try {
          await renderSafety();
          if (!live()) return;
          await refreshDigests();
          if(!live())return;
          const {run,tests,missing,failed,simulated,files,now,add,readiness,verdict}=collectEvidence(report,true);
          refreshVerdict();
          const summary=[finalText(report,verdict),'','検証時点', $('bundle-info').textContent,
            '総合テスト '+(tests.suite?tests.suite.passed_count+' / '+tests.suite.case_count+'　検証ID '+tests.suite.verification_id:'未実施'),
            '未取得・未確認　'+(missing.join('、')||'なし'),'検査・手動確認の問題　'+(failed.join('、')||'なし'),
            '模擬データ・プレビュー　'+(simulated.join('、')||'なし'),(outputPolicy().test?'テスト専用・本番利用不可　テスト運用の要確認　':'本番運用チェックの要確認　')+(readiness.join('、')||'なし'),
            '端末操作はこの表示モードでの記録です。検証用のコピーや生成内容の確認は実機・保存先での確認に含みません。'].join('\n');
          add('workflow.json',{...flowReport(!!inputs),practice:fieldRecord(),imported_practice:importedFields(),unconfirmed:missing,issues:failed});
          add('summary.txt',summary);
          const sha256=Object.fromEntries(await Promise.all(files.map(async f=>[f.name,await fileHash(f)])));
          if(!live())return;
          const packet=packetPlan(report,run,deliveryReport());
          add('manifest.json',{submission:{names:packet.files,missing:packet.gaps},sha256,app:report.app,run_id:run.run_id,created_at:now,event_id:report.event_id,revision:report.revision,
            sheet_id_suffix:report.sheet_id_suffix,verification_id:report.verification_id,
            checkpoints:Object.fromEntries([['start',run.start],['after_save',run.after],['final',run.final]].map(([key,p])=>
              [key,p?{id:p.verification_id,checked_at:p.checked_at,event_id:p.event_id,matched_rows:p.matched_rows}:null])),
            suite_checkpoints:Object.fromEntries(Object.entries(phaseResults(run)).map(([k,t])=>[k,t?{verification_id:t.verification_id,passed:t.passed,count:t.case_count}:'未実施'])),
            distribution:deliveryReport().summary,stages:batchRecords(run).map(b=>({status:b.status,stage:b.stage,verification_id:b.verification_id})),
            tests:Object.fromEntries(Object.entries(tests).map(([key,t])=>[key,t.verification_id])),
            missing,review:failed,simulated,readiness,verdict,files:[...files.map(f=>f.name),'manifest.json']});
          await loadScript('./pdf.js?release=v51');
          const blob=await window.stagePdfArchive(files);
          await window.checkEvidenceArchive(blob,files);
          await verifyEvidence(blob,report);
          if (!live()) return;
          const name=packetName(report,run),sha=await fileHash(blob);
          if(!live())return;
          if(inputs){
            const plan=submissionPlan(report);
            if(packet.identity!==plan.identity||packet.gaps.length)throw Error('照合状態が変わりました。');
            const {zip,meta}=await buildSubmission(report,plan,new File([blob],name),inputs);
            const digest=await fileHash(zip);
            if(!live()||submissionPlan(report).identity!==plan.identity)throw Error('公演または出力が変わりました。再作成してください。');
            latestSubmission={identity:plan.identity,sha:digest,name:zip.name,size:zip.size,meta,at:nowISO()};
            const current=readRun();
            downloadCopy(zip,zip.name);
            const requested=nowISO();
            current.parcel={identity:plan.identity,name:zip.name,at:latestSubmission.at,sha:digest,
              bytes:zip.size,requested_at:requested,expires_at:new Date(Date.parse(latestSubmission.at)+originalLifetime).toISOString(),
              event_id:report.event_id,revision:report.revision,verification_id:report.verification_id,
              outputs:plan.receipts.map(o=>o.output_id),repeats:[],source_readback:false};
            current.submissions=[current.parcel,...(current.submissions||[])].slice(0,20);
            keepRun(current);
            packageReceipt(plan);$('inner-result').textContent='';
            traceStep(10,'ダウンロード要求');keepParcel(zip,latestSubmission);
            status.textContent='生成時に3点一致。ダウンロードを要求しました。保存先と添付は未確認です。';
            return;
          }
          $('packet-result').textContent='';
          latestPacket={identity:packetPlan(report,run,deliveryReport()).identity,filename:name,bytes:blob.size,sha256:sha};
          refreshVerdict();
          const a=document.createElement('a');a.download=name;a.href=URL.createObjectURL(blob);
          document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
          status.textContent='ZIP内の'+files.length+'件を読み戻し、検証ID・集計・本文SHA-256を確認しました。ダウンロードを開始しました。\n'+verdict+'\n'+missing.join('、');
        } catch(e) {status.dataset.error='true';status.textContent='ZIP未作成　'+e.message;}
        finally {assembling=false;if(!batchJob)lockChecks(false);}
      };


      async function workNav(){
        const openedFor=ledgerKey();
        try{await refreshDigests();}catch{showToast('配布物の確認を完了できませんでした。履歴を確認してください。');}
        if(openedFor!==ledgerKey()||$('work-dialog').open)return;
        if($('final-dialog').open)$('final-dialog').close();
        closeSidebar();
        const dialog=$('work-dialog'),s=state.sheet,ev=getCurrentEvent(),run=s?readRun():{};
        const linked=!!(s&&onlineSession()),ready=proofReady(),clean=!!(s&&!s.dirty&&!s.pendingCheck);
        const same=!!(s&&run.hash===s.hash&&run.after?.event_id===ev?.event_id&&run.after?.revision===ev?.revision);
        const start=!!(run.start&&run.start.app===$('app-version').textContent&&run.hash===s?.hash);
        const saved=same&&clean,phases=phaseResults(run);
        const final=!!(saved&&ready&&run.final?.verification_id===currentProof()?.verification_id);
        const plan=ready?packetPlan(currentProof(),currentRun(),deliveryReport()):null;
        $('work-archive').disabled=!s||!ev;
        const submitted=!!(plan&&!plan.gaps.length&&(latestSubmission?.identity===plan.identity||run.parcel?.identity===plan.identity));
        const prior=run.parcel?.event_id===ev?.event_id&&run.parcel?.revision===ev?.revision?run.parcel:null;
        const previous=ev?run.scores?.find(t=>t.phase==='final'&&t.event_id===ev.event_id&&t.revision===ev.revision):null;
        const made=s&&ev&&generationHistory(deliveryReport()).filter(o=>!o.parent_output_id);
        const madePair=made&&made.some(o=>o.members?.length===4)&&made.some(o=>!o.members&&o.role==='スタッフ共通');
        const historyNote={
          6:madePair?'作成済み・'+(ready?'現在の内容を再確認':'再照合待ち'):'',
          7:same&&run.final?'前回照合済み・再照合待ち':'',
          8:final&&phases.final&&!phases.final.passed?'最新テストに不一致あり':previous?'前回 '+previous.passed_count+'/'+previous.case_count+'・'+(final?'最新照合後に再テスト':'再照合待ち'):'',
          9:prior?.requested_at?'作成済み・履歴を確認':''
        };
        const obstacle=!!(externalChange||draftWriteFailed||conflict||currentRisk());
        const diff=$('work-diff');
        diff.hidden=true;diff.textContent='';
        const showTab=tab=>{if(!proofReady())return showToast('先にシートと照合してください。');showFinal();selectReportTab(tab);};
        const focusEditor=id=>{
          document.querySelector('[data-tab=editor]').click();
          $(id).scrollIntoView({block:'center'});$(id).focus();
        };
        const compare=()=>focusEditor('btn-check-sheet');
        const historyKnown=s?.dirty&&historyBase?.id===s.id&&historyBase.hash===s.hash&&!obstacle&&!s.pendingCheck;
        const viewDiff=()=>{
          diff.hidden=false;
          diff.textContent=historyKnown?'端末上の変更予定（保存前にGoogleと再比較します）\n'+changesForSave(historyBase.data,state).text:
            saved?'保存時の確認\n'+(run.after.preservation?.text||'検証記録で確認してください。'):
            '保存確認画面で最新の差分を確認してください。';
          if(historyKnown)traceStep(4,'差分表示');
          if($('work-trail').open)refreshFlow();
          diff.scrollIntoView({block:'nearest'});
        };
        const rows=[
          ['保存先を確認',linked,openSheets],
          ['開始データを照合',start,compare],
          ['セトリを一括登録',!!(s?.dirty||saved),()=>{setMuseMode(true,true);activeTab='ai-paste';renderTabs();$('ai-input-text').focus();}],
          ['保存前の差分を確認',saved,viewDiff],
          ['Google保存の確認画面へ',saved,()=>focusEditor('btn-save-event')],
          ['保存直後の総合テスト',!!(saved&&phases.after_save?.passed),()=>showTab('tests')],
          ['共通PDFと配布ZIPを作成',plan?.receipts.length===2,()=>$('output-new').click()],
          ['最終照合',final,compare],
          ['最終テスト',!!(final&&phases.final?.passed),()=>showTab('tests')],
          ['Muse提出用ZIPを作成',submitted,()=>showTab('output')]
        ];
        $('work-trail').open=false;$('work-copy').textContent='報告文をコピー';refreshFlow();
        $('work-context').textContent=(s?s.name+'　'+uses[sheetProfile(s.id).purpose]+'　末尾 '+s.id.slice(-8):'端末保存')+
          '\n'+(ev?ev.date+'　'+ev.event_name:'公演未選択');
        const list=$('work-steps');list.replaceChildren();
        const next=$('work-next'),prompt=$('work-next-text');
        function activate(i){
          traceStep(i+1,'ナビから移動');
          if(i===3){viewDiff();if(s?.dirty&&!s.pendingCheck)offer(4);return;}
          dialog.close();rows[i][2]();
        }
        function offer(i){
          next.disabled=false;next.onclick=()=>activate(i);
          prompt.textContent=(i+1)+'　'+rows[i][0];
          next.textContent=i===9?'証拠出力を開く':'次の作業へ進む';
        }
        for(const [i,[title,ok]] of rows.entries()){
          const li=document.createElement('li'),b=document.createElement('button');
          const note=!ok&&historyNote[i];
          b.textContent=(ok?'✓ ':note?'△ ':'')+(i+1)+'　'+title+(note?'　'+note:'');
          if(note)b.dataset.previous='true';
          b.dataset.done=String(!!ok);b.onclick=()=>activate(i);
          b.disabled=!!i&&(!s||busy||resuming||obstacle||i===2&&(s.dirty||s.pendingCheck)||i===4&&(!s.dirty||s.pendingCheck||!linked)||
            [5,8,9].includes(i)&&!ready||[1,7].includes(i)&&!linked||i===3&&!saved&&!s.dirty);
          li.append(b);list.append(li);
        }
        if(!linked||obstacle||busy||resuming){
          offer(0);
          if(obstacle)prompt.textContent='競合・下書き・前回との差をシート連携で確認してください。';
          next.disabled=!!(busy||resuming);
        }else if(s.pendingCheck||!ready&&!s.dirty)offer(1+(same?6:0));
        else if(s.dirty)offer(3);
        else if(!same)offer(start?2:1);
        else if(!phases.after_save?.passed&&run.final){
          offer(9);prompt.textContent='保存直後のテスト記録がありません。再保存せず証拠出力で不足を確認してください。';
        }else{
          const i=rows.findIndex(r=>!r[1]);offer(i<0?9:i);
          if(submitted){
            prompt.textContent='提出用ZIPは作成済みです。再提出の前にファイル名と期限を確認してください。';
            next.textContent='作成済みのZIPを確認';next.onclick=()=>openArchive(ev);
          }
        }
        dialog.showModal();dialog.scrollTop=0;
      }
      $('work-open').onclick=$('summary-work').onclick=workNav;
      function showFinal() {
        if (!proofReady()) return showToast('保存後に「シートと照合」で全項目を確認してください。');
        const r = currentProof();
        $('final-text').textContent = finalText(r);
        const json=JSON.stringify(r,null,2);
        $('proof-full').open=false;
        $('proof-raw').value=json;
        $('proof-size').textContent=json.length+'文字 ／ '+new TextEncoder().encode(json).length+'バイト（UTF-8）　検証ID '+r.verification_id;
        closeTestReview();
        $('proof-save').hidden=$('proof-test-result').hidden=true;
        $('proof-test-result').textContent='';
        $('final-context').textContent = '照合時点の結果です。転記せず、コピーした全文を使用してください。';
        $('final-input').value = $('final-feedback').textContent = '';
        $('final-result').hidden = true;
        showCheckpoints();
        selectReportTab('summary',false);
        $('final-dialog').showModal();
        $('final-dialog').scrollTop=0;
        refreshVerdict();
        renderSafety().then(refreshVerdict);
      }
      // Compare JSON types, key sets and array positions, independent of object key order.
      function compareVerification(expected,actual,path,errors) {
        if (expected===actual) return;
        if (expected===null || actual===null || typeof expected!=='object' || typeof actual!=='object' ||
            Array.isArray(expected)!==Array.isArray(actual)) {
          errors.push(path);
          return;
        }
        for (const k of new Set([...Object.keys(expected),...Object.keys(actual)])) {
          if (!Object.hasOwn(expected,k) || !Object.hasOwn(actual,k)) errors.push(path+'.'+k);
          else compareVerification(expected[k],actual[k],path+'.'+k,errors);
        }
      }
      function compareFinal() {
        const raw = $('final-input').value.trim().replace(/^`{3}(?:json|text)?\s*([\s\S]*?)\s*`{3}$/i,'$1');
        const errors = [], r = currentProof();
        if (!proofReady()) errors.push('有効な照合結果がありません。再照合してください。');
        else if (!raw) errors.push('報告文または検証結果JSONを入力してください。');
        else if (raw.startsWith('{')) {
          try {
            const input = JSON.parse(raw);
            if (input?.format==='backstage-draft-1') {
              $('final-input').value='';
              errors.push('内部情報を含む下書きです。検証結果JSONを選択してください。');
            } else compareVerification(r,input,'検証結果',errors);
          } catch {errors.push('検証結果JSONを読み取れません。');}
        } else {
          errors.push(...reportLineErrors(finalText(r),raw));
        }
        const result = $('final-result');
        result.hidden=false;
        result.dataset.ok=String(!errors.length);
        result.textContent = errors.length ? '不一致　'+errors.slice(0,12).join(' ／ ')+(errors.length>12?' ほか':'') :
          '一致　検証IDと全文が今回の照合結果に一致しました。';
      }
      $('proof-insert').onclick=()=>{
        if (!proofReady()) return forgetProof();
        $('final-input').value=JSON.stringify(currentProof(),null,2);
        $('final-input').oninput();
        $('final-feedback').textContent='生成した検証JSON全文を入力しました。「再照合する」で確認できます。外部の報告文・保存ファイルは未確認です。';
        $('final-compare').scrollIntoView({block:'nearest'});
      };

      // Change one value per case. A missing save baseline uses a labelled, isolated fixture.
      function testProof(source) {
        const baseline=JSON.parse(JSON.stringify(source));
        const synthetic=!baseline.preservation;
        if (synthetic) baseline.preservation=verifyWrite(state,state,state);
        const checks=[
          ['全体と表示中の混同','matched_rows',baseline.selected_matched_rows],
          ['全体と保存前の混同','matched_rows',baseline.preservation.groups[2].before],
          ['表示中の行数','selected_matched_rows',baseline.matched_rows],
          ['公演数','groups.1.matched'],
          ['予定外の変更','preservation.unexpected'],
          ['維持判定','preservation.matched',false],
          ['公演の維持数','preservation.groups.1.preserved'],
          ['明細の維持数','preservation.groups.2.preserved'],
          ['曲の維持数','preservation.groups.0.preserved'],
          ['維持結果の削除','preservation',null],
          ['実際の追加数','preservation.actual.rows.added'],
          ['追加予定数','preservation.planned.rows.added'],
          ['検証ID','verification_id',crypto.randomUUID()],
          ['公演ID','event_id','別公演'],
          ['合計秒数','total_sec'],
          ['数値を文字列に変更','matched_rows',String(baseline.matched_rows)],
          ['照合日時','checked_at',new Date(Date.parse(baseline.checked_at)+1000).toISOString()],
          ['余分な項目','extra_test',true],
          ['用途','purpose',baseline.purpose==='テスト用'?'本番用':'テスト用'],
          ['シート名','sheet_name',baseline.sheet_name+'X'],
          ['明細一致数の削除','matched_rows',null],
          ['検証IDの削除','verification_id',null],
          ['接続先ID末尾の変更','sheet_id_suffix',baseline.sheet_id_suffix==='XXXXXXXX'?'YYYYYYYY':'XXXXXXXX'],
          ['接続先ID末尾の削除','sheet_id_suffix',null]
        ];
        const normal=inspectJson(JSON.stringify(source)).ok;
        const cases=checks.map(([name,path,value])=>{
          const sample=structuredClone(baseline),parts=path.split('.'),key=parts.pop();
          const node=parts.reduce((value,k)=>value[k],sample);
          const describe=v=>v===undefined?'項目なし':v && typeof v==='object'?'構造あり（'+Object.keys(v).length+'項目）':JSON.stringify(v);
          const original=describe(node[key]);
          if (value===null) delete node[key];
          else node[key]=value===undefined || value===node[key]?node[key]+1:value;
          const errors=[];
          compareVerification(baseline,sample,'検証結果',errors);
          return {name,path,original,modified:describe(node[key]),errors,
            detected:errors.length===1 && errors[0]==='検証結果.'+path};
        });
        return {app:source.app,event_id:source.event_id,revision:source.revision,verification_id:source.verification_id,
          tested_at:new Date().toISOString(),normal,synthetic_preservation:synthetic,
          detected_count:cases.filter(c=>c.detected).length,case_count:cases.length,cases};
      }
      // The manual recheck and the automated suite must use the same comparator.
      function testReportErrors(run,text,raw) {
        const value=raw.trim().replace(/\r\n?/g,'\n'),errors=[];
        if (value.startsWith('{')) {
          try {compareVerification(run,JSON.parse(value),'異常系テスト',errors);}
          catch {errors.push('JSON形式');}
        } else {
          const received=value.split('\n'),expected=text.split('\n');
          for (let i=0;i<Math.max(expected.length,received.length);i++)
            if (expected[i]!==received[i]) errors.push((i+1)+'行目');
        }
        return errors;
      }
      function checkTestReport(run,text) {
        const copy=fn=>{const c=structuredClone(run);fn(c);return JSON.stringify(c);};
        const lines=text.split('\n'),swap=lines.slice();
        [swap[5],swap[6]]=[swap[6],swap[5]];
        const samples=[
          ['正常な報告文',text,true],
          ['検出数',text.replace(' / 24件',' / 23件')],
          ['検証ID',text.replace(run.verification_id,'変更後の検証ID')],
          ['公演ID',text.replace(run.event_id,run.event_id+'X')],
          ['検出パス',text.replace('検証結果.matched_rows','検証結果.selected_matched_rows')],
          ['変更前の値',text.replace('　'+run.cases[0].original+' → ','　-1 → ')],
          ['行の欠落',lines.slice(0,-1).join('\n')],
          ['余分な行',text+'\n25. 追加'],
          ['行順',swap.join('\n')],
          ['接続先ID末尾',text.replace(run.cases[22].original,'"別の接続先"')],
          ['正常なJSON',JSON.stringify(run),true],
          ['ケース数',copy(c=>c.case_count--)],
          ['検出数の改変',copy(c=>c.detected_count--)],
          ['個別判定',copy(c=>c.cases[0].detected=!c.cases[0].detected)],
          ['JSONの検証ID',copy(c=>c.verification_id+='X')],
          ['ケース削除',copy(c=>c.cases.pop())],
          ['余分な項目',copy(c=>c.extra=true)],
          ['構文エラー',JSON.stringify(run).slice(0,-1)]
        ];
        return samples.map(([name,sample,normal=false],i)=>{
          const errors=testReportErrors(run,text,sample);
          return {id:String.fromCharCode(65+i),name,normal,passed:normal?!errors.length:!!errors.length,errors};
        });
      }
      // Run the same strict comparator as the import screen. Never mutate a live row.
      function setlistCases() {
        const live=museReport(),sample={...live,rows:[
          ['SE','SE01','SE','01'],['曲','S001','曲A','05'],['MC',null,'MC',null],['EC','S001','曲A','05']
        ].map(([type,song_id,title,track_no],i)=>({type,song_id,title,track_no,duration_sec:60,order_no:i+1,song_no:i===1?1:null}))};
        Object.assign(sample,trackCounts(sample.rows),countCues(sample.rows),{row_count:4,total_sec:240,remaining_sec:sample.slot_sec-240});
        const legacy=d=>{
          for (const key of ['schema_version',...Object.keys(trackCounts([]))]) delete d[key];
          for (const row of d.rows) if (row.track_no===null) delete row.track_no;
        };
        const checks=[];
        function run(name,edit,find,normal=false) {
          const src=!find || live.rows.some(find)?live:sample;
          const data=structuredClone(src),row=find?data.rows.find(find):null;
          edit(data,row);
          const errors=compareReport(src,JSON.parse(JSON.stringify(data)),{});
          checks.push({id:String.fromCharCode(65+checks.length),name,fixture:src===sample,normal,
            passed:normal?!errors:!!errors,detected:!!errors});
        }
        const assigned=r=>!!r.track_no,padded=r=>/^0+\d+$/.test(r.track_no),blank=r=>r.track_no===null;
        run('現行形式',()=>{},null,true);
        run('形式バージョンの改変',d=>d.schema_version++);
        run('Track対象数の改変',d=>d.track_target_count++);
        run('旧形式で空欄を省略',legacy,null,true);
        run('旧形式で設定済み番号を削除',(d,r)=>{legacy(d);delete r.track_no;},assigned);
        run('現行形式で空欄の項目を削除',(_,r)=>delete r.track_no,blank);
        run('nullを空文字に変更',(_,r)=>r.track_no='',blank);
        run('設定済み番号をnullに変更',(_,r)=>r.track_no=null,assigned);
        run('先頭ゼロを削除',(_,r)=>r.track_no=r.track_no.slice(1),padded);
        run('Track番号',(_,r)=>r.track_no+='9',assigned);
        run('Track番号を数値に変更',(_,r)=>r.track_no=Number(r.track_no),padded);
        run('設定済み数の改変',d=>d.track_assigned_count++);
        run('未設定数の改変',d=>d.track_unset_count++);
        run('番号種類数の改変',d=>d.track_distinct_count++);
        run('SE素材ID',(_,r)=>r.song_id=(r.song_id||'')+'X',r=>r.type==='SE');
        run('MC位置',(d,r)=>{
          const i=d.rows.indexOf(r),j=d.rows.findIndex(x=>x.type!=='MC');
          [d.rows[i],d.rows[j]]=[d.rows[j],d.rows[i]];
        },(r,i,rows)=>r.type==='MC' && rows.some(x=>x.type!=='MC'));
        run('EC素材',(_,r)=>r.song_id=(r.song_id||'')+'X',r=>r.type==='EC');
        run('曲名',(_,r)=>r.title+='X',r=>r.type==='曲');
        run('楽曲ID',(_,r)=>r.song_id='X'+r.song_id,r=>r.type==='曲');
        run('演奏時間',(_,r)=>r.duration_sec++,r=>r.type==='曲');
        run('明細行の欠落',d=>d.rows.pop(),()=>true);
        run('余分な項目',d=>d.extra_test=true);
        run('曲番変更',(_,r)=>r.song_no++,r=>r.type==='曲');
        run('合計時間の改変',d=>d.total_sec++);
        return checks;
      }
      $('json-cases').onclick=()=>{
        resetJson();
        if(!getCurrentEvent()) {jsonOut.textContent='公演を選択してください。';return;}
        const cases=setlistCases(),passed=cases.filter(c=>c.passed).length;
        const report={app:$('app-version').textContent,event_id:state.selectedEventId,revision:getCurrentEvent().revision,
          tested_at:new Date().toISOString(),verification_id:currentProof()?.verification_id??null,
          case_count:cases.length,passed_count:passed,passed:passed===cases.length,cases};
        jsonOut.dataset.valid=String(report.passed);
        jsonOut.textContent=['セトリJSON　'+passed+' / '+cases.length+'件成功（端末内のコピーで検証）',
          ...cases.map(c=>c.id+'　'+c.name+'　'+(c.passed?'成功':'失敗')+(c.fixture?'（模擬データ）':'（公演コピー）'))].join('\n');
        $('json-cases-save').hidden=false;
        $('json-cases-save').onclick=()=>downloadReport(report,'setlist-tests');
        if (proofReady()) storeTest('setlist',report);
      };

      function restoreDifferences(next) {
        const fields=[],before=tables(state);
        tables(next).forEach((table,i)=>{
          const index=rows=>new Map(rows.slice(1).map(row=>[JSON.stringify(row.slice(0,i===2?2:1)),row]));
          const prior=index(before[i]),after=index(table);
          for(const key of new Set([...prior.keys(),...after.keys()])) {
            const a=prior.get(key),b=after.get(key);
            const changes=headers[i].flatMap((field,k)=>a && b && String(a[k]??'')===String(b[k]??'')?[]:
              ['  '+(fieldNames[field]||field)+'　'+(a?JSON.stringify(a[k]??''):'なし')+' → '+(b?JSON.stringify(b[k]??''):'なし')]);
            if (changes.length) fields.push(tabs[i]+'　'+key+'　'+(!a?'追加':!b?'削除':'更新'),...changes);
          }
        });
        return fields.join('\n')||'3表・全項目に差分はありません。';
      }
      $('json-simulate').onclick=()=>{
        if (!restoreCandidate || !state.sheet || busy) return;
        const out=$('json-sim-result');
        out.hidden=false;
        try {
          const data=JSON.parse(restoreCandidate),backup=validateBackup(data),before=JSON.stringify(tables(state));
          const result=['復元テスト　端末・Googleとも変更なし'];
          for (const [mode,name] of [['single','選択公演'],['copy','別公演コピー'],['full','全体']]) {
            if(mode==='full' && data.base_hash!==state.sheet.hash) {
              result.push('全体　基準データが異なるため復元不可');continue;
            }
            try {
              const {next}=planRestore(data,backup,data.event_id,mode);
              const restored=validateBackup({...data,event_id:next.selectedEventId,
                revision:next.events.find(e=>e.event_id===next.selectedEventId).revision,tables:JSON.parse(JSON.stringify(tables(next)))});
              const check=changesForSave(next,restored);
              if (check.details.length || JSON.stringify(tables(state))!==before) throw new Error('復元予定と再読込結果が異なります。');
              result.push(name+'　再読込一致　曲／公演／明細 '+dataCounts(state).join('/')+' → '+dataCounts(next).join('/'),
                restoreDifferences(next));
              recordDevice('復元テスト・'+mode,'コピーで再読込一致',{before:dataCounts(state),after:dataCounts(next)});
            } catch(err){result.push(name+'　確認できません　'+err.message);recordDevice('復元テスト・'+mode,'未完了');}
          }
          out.textContent=result.join('\n');
        } catch(err) {out.textContent=err.message;}
      };

      // Run the actual planner and parser with an isolated edited baseline, never the commit step.
      // Synthetic tables only. Exercise the same guards as the Google flow, without I/O.
      function lossScenarios(){
        const events=['A','B'].map(event_id=>({event_id,event_name:'練習'+event_id,date:'2027-02-01',revision:1,slot_sec:2100}));
        const rows=events.flatMap(({event_id})=>Array.from({length:10},(_,i)=>({
          event_id,row_id:'row'+i,order_no:i+1,type:'MC',title:'練習'+i,duration_sec:60+i,track_no:String(i+1)
        })));
        const data={events,songs:[],rows},head={hash:'old',tables:tables(data)};
        const remote={hash:'new',data:{events:[],songs:[],rows:[]}};
        const draft={...structuredClone(remote.data),sheet:{hash:'new'}};
        const picks=events.map(ev=>({ev,rows:rows.filter(r=>r.event_id===ev.event_id)}));
        const partial=()=>planMissing(draft,remote,head,[picks[0]]);
        const detects=edit=>{
          const copy=structuredClone(data);edit(copy);
          return !!findLoss(head,{data:copy,hash:'edited'});
        };
        const rejects=fn=>{try{fn();return false;}catch{return true;}};
        const checks=[
          ['2公演・20行消失で保存保留',()=>findLoss(head,remote)?.message.includes('20 → 0')],
          ['同数の公演ID入れ替え',()=>detects(d=>{d.events[0].event_id='C';for(const r of d.rows)if(r.event_id==='A')r.event_id='C';})],
          ['既存曲順の入れ替え',()=>detects(d=>{d.rows[0].order_no=2;d.rows[1].order_no=1;})],
          ['明細だけ消失',()=>detects(d=>d.rows.pop())],
          ['一部復元後も残りを保留',()=>{
            const staged=partial(),risk=pendingLoss(head,remote,staged);
            return risk?.details.includes('練習B')&&!risk.details.includes('練習A')&&
              !pendingLoss(head,remote,planMissing(staged,remote,head,[picks[1]]));
          }],
          ['復元取り消しで元データ維持',()=>{const initial=JSON.stringify(draft);partial();return JSON.stringify(draft)===initial;}],
          ['復元中のシート変更を拒否',()=>rejects(()=>requireSameSource(remote,{...remote,hash:'later'}))],
          ['重複復元を拒否',()=>rejects(()=>planMissing(partial(),remote,head,[picks[0]]))]
        ];
        return checks.map(([name,run])=>{try{return {name,passed:!!run()};}catch{return {name,passed:false};}});
      }
      $('loss-test').onclick=()=>{
        const results=lossScenarios();
        $('loss-results').textContent='練習用データのみ　'+results.filter(c=>c.passed).length+' / '+results.length+
          '\n'+results.map(c=>(c.passed?'✓ ':'要確認 ')+c.name).join('\n');
      };
      async function recoveryTest(proof,live) {
        const initial=JSON.stringify(tables(state)),s=state.sheet,ev=getCurrentEvent(),cases=[];
        const result={app:proof.app,event_id:ev.event_id,revision:ev.revision,verification_id:proof.verification_id,
          tested_at:new Date().toISOString(),simulation:true,source:'端末内バックアップ',cases,passed:false};
        try {
          const entry=(await snapshotStore(s.id))[0];
          if (!proofReady() || proof!==currentProof()) return;
          if (!backupDifference(entry).matches) throw new Error('最新のバックアップが必要です。バックアップだけ再試行してください。');
          const data=structuredClone(entry.data),backup=validateBackup(data),id=ev.event_id;
          result.backup_created_at=data.created_at;
          const base=structuredClone(state);
          base.events.find(e=>e.event_id===id).event_name+='（復元テスト中）';
          const before=JSON.stringify(tables(base));
          function check(name,fn) {
            try {const details=fn(); cases.push({name,passed:true,...details});}
            catch {cases.push({name,passed:false});}
          }
          function blocked(action,pattern){
            try {action();}catch(err){if(pattern.test(err.message))return;}
            throw new Error('拒否されませんでした');
          }
          for (const [mode,name] of [['single','選択公演'],['copy','別公演コピー'],['full','全体']]) check(name,()=>{
            const {next,changed}=planRestore(data,backup,id,mode,base);
            const key=next.selectedEventId,copy=mode==='copy';
            const target=next.events.find(e=>e.event_id===key);
            if (!changed || (copy ? key===id||target.copied_from!==id||target.revision!==1||target.event_name!==ev.event_name+'（復元コピー）':key!==id))
              throw new Error();
            const expected=structuredClone(copy?base:state);
            if(copy){
              expected.events.push({...ev,event_id:key,event_name:ev.event_name+'（復元コピー）',copied_from:id,revision:1,updated_at:target.updated_at});
              expected.rows.push(...state.rows.filter(r=>r.event_id===id).map(r=>({...r,event_id:key})));
            }
            const restored=validateBackup({...data,event_id:key,revision:target.revision,tables:JSON.parse(JSON.stringify(tables(next)))});
            if(changesForSave(expected,next,true).details.length || changesForSave(expected,restored,true).details.length)
              throw new Error();
            return {before:dataCounts(base),after:dataCounts(restored),checked_fields:headers.flat().length};
          });
          check('古い基準の全体復元を拒否',()=>blocked(()=>planRestore({...data,base_hash:'old:'+s.hash},backup,id,'full',base),/基準データ/));
          check('破損JSONを拒否',()=>blocked(()=>inspectJson(JSON.stringify(data).slice(0,-1)),/JSONを読み取れません/));
          check('必須項目なしを拒否',()=>blocked(()=>validateBackup({...data,base_hash:null}),/基準データ/));
          check('キャンセル相当・元の3表を維持',()=>{
            if(JSON.stringify(tables(base))!==before || JSON.stringify(tables(state))!==initial)throw new Error();
          });
          cases.push(...lossScenarios());
          result.passed=cases.length===15&&cases.every(c=>c.passed);
        }catch(e){result.reason=e.message;}
        result.case_count=15;
        result.passed_count=cases.filter(c=>c.passed).length;
        if(proofReady() && proof===currentProof() && live()) storeTest('recovery',result);
        return result;
      }

      function phaseResults(run){
        const forId=(test,proof)=>test&&test.verification_id===proof?.verification_id?test:null;
        return {after_save:forId(run.savedSuite,run.after),final:forId(run.finalSuite,run.final)};
      }
      function batchRecords(run){
        return (run.batches||[]).map(b=>b.status==='実行中'&&b.id!==batchJob?.id?{...b,status:'中断・完了未確認'}:b);
      }
      function showBatches(){
        if(!proofReady())return;
        const run=currentRun();
        $('batch-history').textContent=batchRecords(run).map(b=>jst(b.started_at)+' ～ '+(b.ended_at?jst(b.ended_at):'—')+
          '　'+b.status+' ／ '+b.stage+'\n'+Object.entries(b.steps).map(([name,status])=>name+' '+status).join('　')).join('\n')||'未実施';
      }
      function batchStep(job,stage,status='実行中'){
        if(!state.sheet||job!==batchJob)return;
        const run=readRun();
        if(run.run_id!==job.run_id)return;
        job.stage=stage;job.steps[stage]=status;
        run.batches=[job,...(run.batches||[]).filter(b=>b.id!==job.id)].slice(0,30);
        keepRun(run);showBatches();
      }
      function closeBatch(job,status){
        job.status=status;job.ended_at=nowISO();
        batchStep(job,job.stage,job.steps[job.stage]==='実行中'?status:job.steps[job.stage]);
      }
      let batchJob=null,partialPhone=null;
      const batchControls=['submit-muse','submit-check','suite-run','bundle-start','bundle-save','proof-test','restore-test','retry-backup','check-device','check-all','copy-final','summary-copy'];
      function lockChecks(locked){
        for(const id of batchControls) $(id).disabled=locked||!!$(id).dataset.blocked;
      }
      function stopChecks(){
        if(!batchJob)return;
        if(partialPhone&&proofReady()&&partialPhone.event_id===state.selectedEventId&&partialPhone.verification_id===currentProof().verification_id){
          const snapshot=structuredClone(partialPhone);
          snapshot.reason='利用者が中止しました。';
          saveTestResult('phone',snapshot);
          partialPhone=null;
        }
        closeBatch(batchJob,'停止');
        partialPhone=null;batchJob=null;
        $('check-stop').hidden=true;
        $('audit-probe').replaceChildren();
        closeTestReview();
        lockChecks(false);
        $('batch-state').textContent='中止しました。完了した項目だけを記録しました。';
        refreshVerdict();
      }
      $('check-stop').onclick=stopChecks;
      $('final-dialog').addEventListener('close',stopChecks);
      $('retry-backup').onclick=async()=>{
        if(!proofReady() || batchJob || busy)return;
        const report=currentProof();
        lockChecks(true);
        try{
          const retry=await captureBackup(true,null,null,'手動・照合後の再試行');
          if(proofReady()&&report===currentProof()){
            const run=readRun();
            if(run.backups){run.backups.retry=retry;keepRun(run);}
          }
          $('batch-state').textContent='端末への再退避と読み戻しが完了しました。Googleへの再送はありません。';
          if(proofReady() && report===currentProof()) await renderSafety();
        }catch(e){$('batch-state').textContent='端末への退避を確認できません。'+e.message;}
        finally{lockChecks(false);refreshVerdict();}
      };
      async function runAll(onlyRestore){
        if(!proofReady() || batchJob)return;
        const proof=currentProof(),ev=getCurrentEvent(),job={},progress=$('batch-state');
        const live=()=>batchJob===job && $('final-dialog').open && proofReady() && currentProof()===proof;
        Object.assign(job,{id:crypto.randomUUID(),started_at:nowISO(),run_id:readRun().run_id,status:'実行中',
          verification_id:proof.verification_id,event_id:ev.event_id,steps:{総合:'未実施',復元:'未実施',画面幅:'未実施',公演PDF:'未実施',別公演PDF:'未実施'}});
        batchJob=job;
        batchStep(job,onlyRestore?'復元':'総合');
        lockChecks(true);
        $('check-stop').hidden=false;
        $('bundle-status').textContent='';
        const shows=gridEvents();
        const pdfEvents=shows.slice(0,2);
        const errors=[];
        try{
          if(!onlyRestore){
            if(!await approveTracks(pdfEvents,'一括検証')||!live())return stopChecks();
            const run=readRun(),tests=run.other?.verification_id===proof.verification_id?run.otherTests:run.tests;
            if(tests){
              for(const key of ['suite','phone','pdf','additional_pdf','recovery','verification','setlist']) delete tests[key];
              keepRun(run);
            }
            progress.textContent='1 / 5　総合テスト239件を確認中…';
            await runSuite();
            if(!live())return;
            const failed=$('suite-save').hidden||$('suite-result').dataset.fail==='true';
            batchStep(job,'総合',failed?'失敗':'完了');
            if (failed)errors.push('総合テスト未完了。再実行してください。');
            lockChecks(true);
          }
          progress.textContent='復元テストを実行中…';
          batchStep(job,'復元');
          const rec=await recoveryTest(proof,live);
          if(!live())return;
          batchStep(job,'復元',rec?.passed?'完了':'失敗');
          if(!rec?.passed)errors.push(rec?.reason||'復元テストに失敗しました。');
          if(!onlyRestore){
            try{
              batchStep(job,'画面幅');
              partialPhone=null;
              const phone=await runGrid($('audit-probe'),progress,live,false);
              if(!live())return;
              if(!phone)throw Error('診断対象が変わりました。再度確認してください。');
              partialPhone=null;storeTest('phone',phone);
              if(!phone.complete)errors.push(phoneStatus(phone)+'　'+phone.reason);
              batchStep(job,'画面幅',!phone.complete?'未完了':phone.checks.some(c=>c.review)?'要確認':'完了');
              recordDevice('プレビューのみ',phone.checks.length+'画面・要確認 '+phone.checks.filter(c=>c.review).length+'件');
            }catch(e){batchStep(job,'画面幅','失敗');errors.push('スマホ診断未完了　'+e.message);}
            for (const [index,target] of pdfEvents.entries()){
              if(!live())return;
              const doc=document.implementation.createHTMLDocument('');
              doc.body.append($('print-area').cloneNode(true));
              renderHandout(target,doc);
              const stage=index?'別公演PDF':'公演PDF';
              batchStep(job,stage);
              const audit=await auditPdfSet(target,live,progress,doc);
              if(!live())return;
              batchStep(job,stage,audit.results.passed?'完了':'失敗');
              storeTest(index?'additional_pdf':'pdf',audit.results);
              if(!audit.results.passed)errors.push(target.date+' PDF未完了　'+audit.results.error);
            }
            if(shows.length<3)errors.push('対象公演が少ないため、診断は'+shows.length+'公演です。');
          }
          await renderSafety();
          if(!live())return;
          progress.textContent=[onlyRestore?'復元テスト終了':'自動検証終了。検証結果をまとめて保存できます。',...errors].join('\n');
          closeBatch(job,errors.length?'失敗':Object.values(job.steps).includes('要確認')?'要確認':'完了');
          if(onlyRestore)$('recovery-detail').parentElement.open=true;
        }catch(e){if(live())progress.textContent='未完了　'+e.message+'　再実行してください。';}
        finally{
          if(batchJob===job){
            if(!job.ended_at)closeBatch(job,live()?'失敗':'停止');
            batchJob=null;
            $('audit-probe').replaceChildren();
            $('check-stop').hidden=true;
            lockChecks(false);
            refreshVerdict();
          }
        }
      }
      $('check-all').onclick=()=>runAll(false);
      $('restore-test').onclick=()=>runAll(true);
      let suiteTurn=0;
      $('suite-run').onclick=()=>runSuite();
      // Exercise the distribution rules on disposable receipts. Never touch a user's ledger or share files here.
      function distributionCases(rendered){
        const cases=[];
        function check(name,passed){cases.push({name,passed:!!passed,fixture:true});}
        const pdf={output_id:'p',filename:'a.pdf',sha256:'abc',bytes:4,layout:'all',content_sha256:'v1',current:true};
        const zip={...pdf,output_id:'z',filename:'z.zip',sha256:'xyz',layout:'zip',members:[pdf]};
        const read=(o,hash=o.sha256,target='',name=o.filename)=>compareFile([o],target,hash,{name,size:4});
        const old=o=>({...o,current:isCurrent(o,'v2')});
        const memberCopies=['all','artist','sound','light'].map(layout=>({...pdf,layout,output_id:'member-'+layout}));
        const pack={...zip,members:memberCopies},receipts=allOutputs({outputs:[pack,pdf]});
        const countFiles=checks=>fileTotals(receipts.map(o=>({...o,state:fileState(o,checks)})),checks);
        const checkedPack=[pack,...memberCopies].map(o=>read(o));
        check('単体とZIP内の共通PDFを別件で集計',countFiles([]).unverified===6);
        check('ZIPと中身を確認しても単体は未確認',countFiles(checkedPack).unverified===1&&countFiles(checkedPack).verified===5);
        check('同じ出力IDを二重加算しない',allOutputs({outputs:[pack,pdf,memberCopies[0]]}).length===6);
        check('最新版6出力を照合',countFiles([...checkedPack,read(pdf)]).verified===6);
        const aux=[digestCheck(pdf,pdf.sha256)];
        check('ハッシュ補助照合を実読込に含めない',countFiles(aux).verified===0&&aux[0].hash_match);
        const mismatch=[read(pdf,'wrong')];appendCheck(mismatch,digestCheck(pdf,pdf.sha256));
        check('貼り付けでは不一致を消さない',countFiles(mismatch).unresolved===1);
        const before={rows:[['MC',null,'MC',60,'','','','']],status:'未同期下書き'};
        check('保存状態単独の変更',comparePlans(before,{...before,status:'シート照合済み'})[0]?.includes('保存・照合状態'));
        check('MC尺変更を行別に表示',comparePlans(before,{...before,rows:[['MC',null,'MC',120,'','','','']]})[0]?.includes('01:00 → 02:00'));
        const test=filePolicy('test','シート照合済み'),draft=filePolicy('test','未同期下書き');
        const prod={...pdf,policy:filePolicy('production','シート照合済み'),state:'最新版と一致',file_checked_at:'now'};
        check('テスト用のファイル識別',test.prefix==='TEST_'&&test.warning.includes('本番使用禁止'));
        check('未同期の下書き表示',draft.warning.includes('下書き')&&draft.prefix==='TEST_DRAFT_');
        check('用途変更で旧版を判別',comparePlans({...before,purpose:'test'},{...before,purpose:'production'})[0].includes('テスト用'));
        check('配布準備完了と一致したPDF',eligibleForShare({kind:'ready'},prod,'abc'));
        check('要確認では共有停止',!eligibleForShare({kind:'review'},prod,'abc'));
        check('テスト用では共有停止',!eligibleForShare({kind:'ready'},{...prod,policy:test},'abc'));
        check('共有直前の不一致を拒否',!eligibleForShare({kind:'ready'},prod,'wrong'));
        check('未読込PDFを拒否',!eligibleForShare({kind:'ready'},{...prod,file_checked_at:null},'abc'));
        const item={output_id:'12345678',sha256:'a'.repeat(64)};
        check('外部一括照合の区別',batchDigests(JSON.stringify([item]),[item])[0].hash_match&&!batchDigests(JSON.stringify([item]),[item])[0].matched);
        let duplicate=false;try{batchDigests(JSON.stringify([item,item]),[item]);}catch{duplicate=true;}
        check('重複IDの一括取り込みを拒否',duplicate);
        check('再読込名と元の名前を保持',read(pdf,'abc','','b.pdf').read_filename==='b.pdf'&&read(pdf,'abc','','b.pdf').created_filename==='a.pdf');
        check('PC操作をSafari実機に含めない',modeSummary([{mode:'ブラウザ',iphone_hint:false}]).Safari.length===0);
        check('最新版のPDF',isCurrent(pdf,'v1')&&read(pdf).matched);
        check('改訂番号が同じ旧PDF',!read(old(pdf)).matched&&read(old(pdf)).byte_match);
        check('旧ZIP',read(old(zip)).message.includes('旧版のZIP'));
        check('再作成後の最新版',isCurrent({...pdf,content_sha256:'v2'},'v2'));
        check('ファイル名変更',read(pdf,'abc','','b.pdf').matched&&!read(pdf,'abc','','b.pdf').filename_matches);
        check('同名の別内容',!read(pdf,'x').matched);
        check('未登録ファイル',!read(pdf,'x','','b.pdf').output_id);
        check('指紋の計算待ち',!read({...pdf,current:null}).matched);
        const h=[],bad=read(pdf,'bad');
        appendCheck(h,bad);
        const totals=()=>fileTotals([pdf,zip].map(o=>({...o,state:fileState(o,h)})),h);
        check('不一致記録',totals().unresolved===1&&fileState(pdf,h)==='不一致');
        appendCheck(h,read(zip));
        check('別ファイルの成功後も保持',totals().unresolved===1);
        check('ZIPと中身の独立性',fileState(zip,h)==='最新版と一致'&&fileState(pdf,h)==='不一致');
        appendCheck(h,read(pdf));
        check('対象の再照合で解決',totals().resolved===1&&!totals().unresolved);
        check('元の失敗と解決時点を保持',h.length===3&&bad.resolved_by===h[0].check_id);
        check('過去の成功を旧版扱い',fileState(old(pdf),h)==='旧版のPDFです');
        check('競合時の注意',releaseWarnings(totals(),true,true,[]).length===1);
        check('未退避時の注意',releaseWarnings(totals(),false,false,[]).length===1);
        check('Track警告の維持',releaseWarnings(totals(),true,false,['Track重複注意']).includes('Track重複注意'));
        check('旧版の配布注意',releaseWarnings(fileTotals([old(zip)],h),true,false,[]).length===1);
        check('不一致解決後の判定',!releaseWarnings(totals(),true,false,[]).length);
        check('生成した本文の実サイズ',Number.isFinite(rendered)&&rendered>=9&&rendered<=15);
        check('自動調整時の実サイズ優先',actualSize({size:'auto',size_pt:11})===11);
        let rejected=false;try{actualSize({size:'auto',size_pt:null});}catch{rejected=true;}
        check('実サイズの欠落を検出',rejected);
        const run={after:{verification_id:'a'},final:{verification_id:'b'},savedSuite:{verification_id:'a'}};
        check('保存直後の結果を保持',phaseResults(run).after_save===run.savedSuite&&!phaseResults(run).final);
        check('前の最終照合を区別',!phaseResults({...run,finalSuite:run.savedSuite}).final);
        check('中断を完了扱いしない',batchRecords({batches:[{id:'old',status:'実行中'}]})[0].status==='中断・完了未確認');
        const plan={ids:['s','m1','m2','ec'],rows:[['曲','S006','Shining',230],['MC',null,'MC',60],['MC',null,'MC',120],['EC','S006','Shining',230]],slot:2100};
        const select=positions=>({slot:plan.slot,ids:positions.map(i=>plan.ids[i]),rows:positions.map(i=>plan.rows[i])});
        const changes=positions=>comparePlans(plan,select(positions)).join('\n');
        for(const type of ['曲','MC','SE','EC','その他']){
          for(const at of [0,4]){
            const next=select([0,1,2,3]);
            next.ids.splice(at,0,'new');next.rows.splice(at,0,[type,null,'追加行',30]);
            const info=comparePlans(plan,next).join('\n');
            check(type+' '+(at?'末尾':'先頭')+'追加',info.includes((at+1)+'行目 追加')&&!/削除|位置を変更/.test(info));
          }
        }
        const deletion=changes([0,2,3]);
        check('MCのみ削除',deletion.includes('2行目 削除　MC 01:00'));
        check('ECの誤削除防止',!deletion.includes('Shining'));
        check('行繰り上げの除外',!deletion.includes('位置を変更'));
        check('別のMCと区別',changes([0,1,3]).includes('削除　MC 02:00'));
        check('EC単独削除',changes([0,1,2]).includes('削除　EC Shining'));
        check('移動1件',changes([1,0,2,3]).split('位置を変更').length===2);
        check('同名MCの入替',changes([0,2,1,3]).includes('位置を変更'));
        check('通常曲とECの区別',changes([1,2,3]).includes('削除　曲 Shining'));
        check('複数削除',changes([0,3]).split('削除').length===3);
        check('古い行記録で削除を断定しない',comparePlans({...plan,ids:null},select([0,1])).join('').includes('行ID'));
        const sound={...pdf,layout:'sound',role:'音響スタッフ用',output_id:'12345678-0',filename:'音響スタッフ用_12345678.pdf'};
        const light={...sound,layout:'light',role:'照明スタッフ用',output_id:'abcdef12-0',filename:'照明スタッフ用_abcdef12.pdf',sha256:'def'};
        const testName=(o,name)=>compareFile([sound,light],'',o.sha256,{name,size:4});
        check('音響を照明名で検出',!testName(sound,light.filename).matched);
        check('照明を音響名で検出',!testName(light,sound.filename).matched);
        check('別の出力ID',testName(sound,'abc_abcd1234.pdf').name_issue.includes('出力ID'));
        check('用途の付け替え',!testName(light,'TEST_light.pdf').matched);
        check('用途の除去',!!filenameIssue({...light,filename:'TEST_light.pdf'},'light.pdf'));
        check('通常改名を許可',testName(light,'照明.pdf').matched);
        check('拡張子誤り',!testName(light,'資料.zip').matched);
        const history=[testName(light,sound.filename)];
        appendCheck(history,testName(light,light.filename));check('名称修正で解決',!!history[1].resolved_at);
        for(const key of ['matched_rows','venue','total_sec','revision','event_name','slot_sec','artist','remaining_sec','date','purpose','sheet_name','preservation']){
          const original={...currentProof()},other={...original,[key]:original[key]===null?1:null};
          check('ZIP基準比較 '+key,evidenceDifferences(original,other,'検証')[0]?.includes(key));
        }
        check('確認用専用ID',inspectionName(sound.filename,'ffff0000-1')==='CHECK_音響スタッフ用_ffff0000.pdf');
        check('ZIP確認用専用ID',inspectionName('全員_12345678.zip','ffff0000-1')==='CHECK_全員_ffff0000.zip');
        check('確認用の配布禁止表示',inspectionWarning('').includes('配布禁止'));
        check('確認用にもテスト表示',inspectionWarning(test.warning).includes('本番使用禁止'));
        check('確認用ファイルの共有を拒否',!eligibleForShare({kind:'ready'},{...prod,inspection:true},'abc'));
        check('確認用に改名を検出',!testName(light,'CHECK_light.pdf').matched);
        const level=(origin)=>fileLevels({outputs:[pdf],history:[{...digestCheck(pdf,pdf.sha256),origin}]});
        check('模擬一致',level('simulation').simulation===1);
        check('模擬と独立計算を分離',level('simulation').external===0);
        check('独立計算一致',level('external').external===1);
        check('自己申告を実読込に含めない',level('external').actual===0);
        check('旧記録の根拠不明',level(undefined).unspecified===1);
        check('対象外は実機成功に含めない',deviceGroup({manual:Object.fromEntries(deviceItems.map(k=>[k,{result:'対象外'}])),environment:{}}).success===0);
        check('停止理由の重複なし',stopReasons({unsafe:false},{unresolved:1,outdated:1}).length===2);
        const generated={...pdf,action:'作成',output_id:'preview'};
        const picked=receipts.map(o=>({...o,action:o===pack||o===pdf?'ダウンロード要求':'ZIP内に作成'}));
        const archive=[...picked,generated],checks=[...checkedPack,read(pdf)];
        classifyOutputs(archive,checks);
        const targetCounts=fileTotals(archive.map(o=>({...o,state:fileState(o,checks)})),checks);
        check('配布対象6件だけを数える',targetCounts.current===6);
        check('作成のみのPDFは別枠',targetCounts.preview===1&&generated.preview_only);
        check('6件照合後に未確認なし',targetCounts.verified===6&&!targetCounts.unverified);
        check('配布警告にプレビューを含めない',!releaseWarnings(targetCounts,true,false,[]).length);
        check('単体出力と同内容のプレビューを保持',archive.length===7&&generated.content_sha256===pdf.content_sha256);
        check('作成のみの旧版は配布停止に含めない',!fileTotals([old(generated)],[]).outdated);
        check('未解決の不一致は残す',fileTotals(archive,mismatch).unresolved===1);
        const tempPack={...pack,action:'作成',members:memberCopies.map(o=>({...o,action:'ZIP内に作成'}))};
        classifyOutputs([tempPack,...tempPack.members],[]);
        check('ZIP作成時に子も集計外',tempPack.members.every(o=>o.preview_only));
        check('ZIP取得時に子を照合対象に含める',picked.every(inScope));
        const ref={rows:[['曲','S006','Shining',230,'05','非公開'],['MC',null,'MC',60],['EC','S006','Shining',230,'05']],slot:600,ids:['a','b','c']};
        const changed={...ref,rows:[ref.rows[0],['MC',null,'MC',20],...ref.rows.slice(1)],ids:['a','new','b','c']};
        const diff=rowDelta(changed,ref,'11111111','22222222');
        check('途中MC20秒の差分',diff.difference_sec===-20&&diff.before_total_sec===540&&diff.after_total_sec===520);
        check('余裕時間と差の一致',diff.before_remaining_sec===60&&diff.after_remaining_sec===80);
        check('削除対象のIDと位置',diff.rows.length===1&&diff.rows[0].before.row_id==='new'&&diff.rows[0].before.row_no===2);
        check('出力の組を記録',diff.before_output_id==='11111111'&&diff.after_output_id==='22222222');
        check('追加時の符号',rowDelta(ref,changed).difference_sec===20);
        check('旧記録にIDがないときは推測しない',rowDelta({...ref,ids:null},ref).unavailable);
        const altered=rowDelta(ref,{...ref,rows:[['曲','S006','Shining',230,'06'],...ref.rows.slice(1)]});
        check('Trackの変更',altered.rows[0].before.track_no==='05'&&altered.rows[0].after.track_no==='06');
        check('指示を差分JSONに含めない',!JSON.stringify(altered).includes('非公開'));
        const message=deltaLine(diff);
        check('MC尺の混同を検出',reportLineErrors(message,message.replace('00:20','01:00')).length===1);
        check('合計の誤りを検出',reportLineErrors(message,message.replace('09:00','09:40')).length===1);
        const fixture={outputs:[...receipts,generated],history:checks,inspections:[{output_id:'check'}],summary:targetCounts};
        const evidence=auditLines(fixture).join('\n');
        const rejects=(from,to)=>evidence.includes(from)&&reportLineErrors(evidence,evidence.replace(from,to)).length===1;
        check('配布件数の混同を検出',rejects('配布確認対象 6件','配布確認対象 7件'));
        check('作成と保存要求の混同を検出',rejects('作成のみ 1件','保存要求 1件'));
        check('確認用の混入を検出',rejects('CHECK確認用 1件','CHECK確認用 0件'));
        check('ZIP収録漏れの誤報告を検出',rejects('setlist.json','未収録'));
        check('独立計算と実読込の混同を検出',rejects('独立計算一致（自己申告） 0件','独立計算一致（自己申告） 6件'));
        check('正しい差分報告は一致',!reportLineErrors(message,message).length);
        check('確認用は正式集計外',allOutputs({outputs:[],inspections:[pdf]}).length===0);
        return cases;
      }
      async function runSuite(){
        if (!proofReady()) return forgetProof();
        const run=runProofTests();
        if (!run) return;
        const turn=++suiteTurn,ev=getCurrentEvent(),box=$('suite-result');
        const live=()=>turn===suiteTurn && $('final-dialog').open && proofReady() && run.verification_id===currentProof().verification_id;
        lockChecks(true);
        box.hidden=false;
        box.textContent='報告文・セトリ・PDF本文を検査しています…';
        $('suite-run').disabled=$('proof-test').disabled=$('bundle-save').disabled=$('bundle-start').disabled=true;
        try {
          const reports=checkTestReport(run,$('proof-test-result').textContent);
          const cues=setlistCases();
          let pdfPassed=false,pdfError='',rendered;
          try {
            renderHandout();
            const {report}=handoutReport(ev,'all',true);
            await Promise.all([loadScript('./pdf-vendor.js?release=v51'),loadScript('./pdf.js?release=v51')]);
            if (!live()) return;
            const generated=await verifiedPdf(report,ev,'all',true);
            rendered=generated.size_pt;
            try {await window.checkStagePdf({...report,summary:report.summary+'X'},generated);}
            catch(err){pdfPassed=err.message.includes('本文が配布予定と異なります');}
          } catch(err){pdfError=err.message;}
          if (!live()) return;
          const pass=items=>items.filter(x=>x.passed).length;
          const distribution=distributionCases(rendered),gestures=gestureCases();
          const total=run.case_count+reports.length+cues.length+1+distribution.length+gestures.length;
          const count=run.detected_count+pass(reports)+pass(cues)+Number(pdfPassed)+pass(distribution)+pass(gestures);
          const result={app:run.app,verification_id:run.verification_id,event_id:run.event_id,revision:run.revision,
            tested_at:run.tested_at,case_count:total,passed_count:count,passed:run.normal && count===total,
            verification:run,report_checks:reports,cue_checks:cues,distribution_checks:distribution,gesture_checks:gestures,pdf:{passed:pdfPassed,error:pdfError}};
          storeTest('suite',result);
          box.dataset.fail=String(!result.passed);
          box.textContent=['総合テスト　'+count+' / '+total+'件成功　正常データ '+(run.normal?'一致':'不一致'),
            '検証結果 '+run.detected_count+' / 24　報告再照合 '+pass(reports)+' / 18　セトリ '+pass(cues)+' / 24　PDF '+Number(pdfPassed)+' / 1',
            '配布・検証履歴 '+pass(distribution)+' / '+distribution.length+'（模擬記録と生成PDF）',
            'ジェスチャー判定 '+pass(gestures)+' / 48（模擬・実機操作は別途確認）',
            ...gestures.filter(c=>!c.passed).map(c=>c.name+'　失敗'),
            ...distribution.filter(c=>!c.passed).map(c=>c.name+'　失敗'),
            'コピーと生成PDFで検査。Google送信・ファイル保存なし。',
            run.synthetic_preservation?'維持結果は模擬データを使用':'保存時の維持結果を使用',
            ...reports.map(c=>c.id+'　'+c.name+'　'+(c.passed?'成功':'失敗')),
            ...cues.map(c=>c.id+'　'+c.name+'　'+(c.passed?'成功':'失敗')+(c.fixture?'（模擬データ）':'（公演コピー）')),
            'スタッフ共通PDFの本文一致と合計改変の検出　'+(pdfPassed?'成功':'未完了 '+pdfError)].join('\n');
          $('suite-save').hidden=false;
          $('suite-save').onclick=()=>live()?downloadReport(result,'verification-suite'):forgetProof();
        } catch(err) {if(live()){box.dataset.fail='true';box.textContent='未完了　'+err.message;}}
        finally {if(turn===suiteTurn)lockChecks(!!batchJob);}
      };
      function closeTestReview() {
        suiteTurn++;
        lockChecks(!!batchJob);
        $('suite-run').disabled=$('proof-test').disabled=$('bundle-save').disabled=$('bundle-start').disabled=false;
        $('suite-result').hidden=$('suite-save').hidden=true;
        $('suite-result').textContent='';
        $('suite-save').onclick=null;
        $('proof-review').hidden=true;
        $('proof-copy-source').value=$('proof-answer').textContent='';
        $('proof-copy').onclick=$('proof-compare').onclick=$('proof-save').onclick=null;
      }
      function reviewTests(run,text) {
        const input=$('proof-copy-source'),answer=$('proof-answer');
        const live=()=>proofReady() && currentProof()?.verification_id===run.verification_id;
        $('proof-review').hidden=false;
        input.oninput=()=>{answer.textContent='';delete answer.dataset.ok;};
        $('proof-copy').onclick=async()=>{
          if (!live()) return forgetProof();
          input.oninput();
          try {await navigator.clipboard.writeText(text);answer.textContent='報告文をコピーしました。';}
          catch {input.value=text;input.select();answer.textContent='選択した全文を手動でコピーしてください。';}
        };
        $('proof-compare').onclick=()=>{
          if (!live()) return forgetProof();
          const errors=testReportErrors(run,text,input.value);
          answer.dataset.ok=String(!errors.length);
          answer.textContent=errors.length?'不一致　'+errors.slice(0,10).join('、'):'今回の異常系テスト結果と一致しました。';
        };
      }
      $('proof-test').onclick=runProofTests;
      function runProofTests(){
        if (!proofReady()) return forgetProof();
        closeTestReview();
        if(batchJob)lockChecks(true);
        const result=$('proof-test-result');
        result.hidden=false;
        $('proof-save').hidden=true;
        try {
          const run=testProof(currentProof());
          storeTest('verification',run);
          const passed=run.cases.filter(c=>c.detected).length;
          result.dataset.ok=String(run.normal && passed===run.cases.length);
          result.textContent=[run.app+' 異常系テスト　'+run.tested_at,run.event_id+' rev.'+run.revision+'　検証ID '+run.verification_id,
            '正常データ　'+(run.normal?'一致':'失敗')+' ／ 異常検出 '+passed+' / '+run.cases.length+'件',
            '照合処理のみ。端末データの変更・Google送信なし。実ファイルの操作は対象外です。',
            run.synthetic_preservation?'保存時の維持結果がないため、維持項目は模擬データです。':'保存時の維持結果を含むコピーで検査しました。',
            ...run.cases.map((c,i)=>(i+1)+'. '+(c.detected?'✓ 検出　':'! 未検出　')+c.name+'　'+c.path+
              '　'+c.original+' → '+c.modified+'　検出箇所　'+(c.errors.join('、')||'なし'))].join('\n');
          $('proof-save').hidden=false;
          $('proof-save').onclick=()=>proofReady()?downloadReport(run,'verification-tests'):forgetProof();
          reviewTests(run,result.textContent);
          return run;
        } catch(err) {result.dataset.ok='false';result.textContent='テスト未完了　'+err.message;}
      };
      $('after-test').onclick=()=>{if(proofReady()&&!busy){showFinal();selectReportTab('tests');}};
      $('btn-final').onclick=showFinal;
      $('final-compare').onclick=compareFinal;
      let finalRead=0;
      $('final-input').oninput=()=>{finalRead++;$('final-result').hidden=true;};
      $('final-dialog').onclose=()=>{updateSaveGuide();closeTestReview();finalRead++;$('proof-raw').value=$('final-input').value=$('final-text').textContent='';$('proof-save').onclick=null;};
      $('final-choose').onclick=()=>$('final-file').click();
      $('final-file').onchange=async e=>{
        const file=e.target.files[0],token=++finalRead;
        e.target.value='';
        if (!file) return;
        $('final-result').hidden=true;
        try {
          const raw=await file.text();
          if (token!==finalRead || !$('final-dialog').open) return;
          $('final-input').value=raw;
          compareFinal();
          recordDevice('ファイル選択・最終報告',$('final-result').dataset.ok==='true'?'一致':'不一致',
            {rows:currentProof()?.matched_rows??null,bytes:file.size});
        } catch { recordDevice('ファイル選択・最終報告','読込失敗');$('final-feedback').textContent='ファイルを読み取れませんでした。'; }
      };
      async function copyFinal(json) {
        if (!proofReady()) return forgetProof();
        const value=json ? JSON.stringify(currentProof(),null,2) : finalText(currentProof());
        try {
          await navigator.clipboard.writeText(value);
          $('final-feedback').textContent='コピーしました。';
        } catch {
          selectReportTab('data');
          $('final-input').value=value;
          $('final-input').oninput();
          $('final-input').select();
          $('final-feedback').textContent='選択した全文を手動でコピーしてください。';
        }
      }
      $('summary-copy').onclick=$('copy-final').onclick=()=>copyFinal(false);
      $('copy-verification').onclick=()=>copyFinal(true);
      $('save-verification').onclick=()=>proofReady() && downloadReport(currentProof(),'verification');
      for (const btn of document.querySelectorAll('dialog [data-dismiss]')) {
        const title=btn.closest('dialog').querySelector('h2')?.textContent;
        if (title) {
          const name=({'gesture-lab':'練習','offline-panel':'準備状況','track-dialog':'採番','json-dialog':'JSON確認','pack-dialog':'配布一覧','pdf-dialog':'PDF','device-dialog':'実機確認',
            'trial-dialog':'練習','safety-dialog':'運用チェック','mobile-dialog':'表示確認'})[btn.closest('dialog').id] || title;
          btn.textContent=['role-dialog','protection-dialog','feedback-dialog'].includes(btn.closest('dialog').id)?'閉じる':name+'を閉じる';
          btn.setAttribute('aria-label',btn.textContent);
        }
      }
      for (const button of document.querySelectorAll('[data-dismiss]'))
        button.onclick=()=>button.closest('dialog').close();

      window.addEventListener('storage',e=>{
        const id=state.sheet?.id;
        if (!id || (e.key!==null && e.key!==draftKey(id) && e.key!==profileKey(id))) return;
        externalChange = true;
        resetOrderCheck();
        if ($('pdf-dialog').open) $('pdf-dialog').close();
        clearRowUndo();
        if (activeTab==='handout') renderHandout();
        if ($('safety-dialog').open) renderSafety();
        showToast('別の画面でデータまたは設定が変わりました。再読み込みして確認してください。');
      });
      document.addEventListener('input',e=>{
        if (lastProof && e.target.matches('[data-field],[data-mfield],#ed-meta-fields input,#artist-name-input,#artist-name-input-mobile')) resetOrderCheck();
      });

      const recoveryKey = id => 'backstage.recovery.' + id;
      const auditKey = id => 'backstage.audit.' + id;

      // Compare typed records by stable IDs, including every column of all three tabs.
      function inspection(from,to) {
        const changes = changesForSave(from,to,true);
        const groups = Object.values(changes.totals).map((counts,i)=>{
          const different = counts.changed + counts.device_only + counts.sheet_only;
          return {table:tabs[i],matched:counts.device-counts.changed-counts.device_only,mismatched:different,...counts};
        });
        const onlySelected=data=>({songs:[],events:[],rows:data.rows.filter(r=>r.event_id===state.selectedEventId)});
        const selected=changesForSave(onlySelected(from),onlySelected(to),true).totals.rows;
        return {
          checked_at:new Date().toISOString(),verification_id:crypto.randomUUID(),sheet_id_suffix:state.sheet.id.slice(-8),sheet_name:state.sheet.name,purpose:uses[sheetProfile(state.sheet.id).purpose],
          selected_matched_rows:selected.device-selected.changed-selected.device_only,
          selected_mismatched_rows:selected.changed+selected.device_only+selected.sheet_only,
          scope_id:'sheet_all',checked_fields:Object.fromEntries(tabs.map((t,i)=>[t,headers[i]])),
          matched_rows:groups[2].matched,mismatched_rows:groups[2].mismatched,groups,changes
        };
      }

      const jst = time => new Date(time).toLocaleString('ja-JP',{timeZone:'Asia/Tokyo',hour12:false}) + ' JST';
      const historyKey = id => 'backstage.history.' + id;
      function readHistory(id) {
        const list = JSON.parse(localStorage.getItem(historyKey(id)) || '[]');
        return Array.isArray(list) ? list : [];
      }
      let operation = null, progressClock;
      function startAudit(action) {
        operation = {action,stages:[],started_at:new Date().toISOString()};
        clearInterval(progressClock);
        progressClock=setInterval(renderProgress,1000);
      }
      function renderProgress() {
        const step=operation?.stages.at(-1);
        let message='';
        if (step) {
          const elapsed=Math.floor((Date.now()-Date.parse(operation.started_at))/1000);
          const sent=state.sheet?.pendingCheck || operation.stages.some(s=>s.stage==='送信');
          message=operation.action+'　'+step.stage+'　／　経過 '+elapsed+'秒';
          if (elapsed>=12) message+='\n'+(sent?'再送せずお待ちください。照合待ちになったら「シートと照合」で確認できます。':
            operation.action==='手動照合'?'読み取り中です。Googleへの書き込みはありません。':'まだ送信していません。確認画面と通信状況をご確認ください。');
        }
        document.querySelectorAll('.sheet-progress').forEach(el=>el.textContent=message);
      }
      function recordStage(stage) {
        if (!operation) return;
        const previous=operation.stages.at(-1);
        const now=Date.now();
        if (previous) previous.elapsed_ms=now-Date.parse(previous.at);
        operation.stages.push({stage,at:new Date(now).toISOString()});
        renderProgress();
      }
      function endAudit(outcome,result,details={}) {
        if (!operation) return;
        recordStage(outcome);
        const s = state.sheet, ev = getCurrentEvent();
        const record = {app:'舞台裏セトリ v51',scope_id:operation.action==='Google再接続'?'session':'sheet_all',sheet_id_suffix:s.id.slice(-8),...operation,outcome,
          checked_at:new Date().toISOString(),event_id:ev?.event_id || '',revision:ev?.revision || 0,
          sheet_name:s.name,purpose:uses[sheetProfile(s.id).purpose],event_name:ev?.event_name || '',result,...details};
        record.elapsed_ms=Date.now()-Date.parse(record.started_at);
        operation = null;
        clearInterval(progressClock);
        renderProgress();
        try {storeVerified(historyKey(s.id),[record,...readHistory(s.id)].slice(0,20));}
        catch {showToast('履歴を記録できません。端末の空き容量をご確認ください。');}
      }
      function renderHistory(id) {
        const box = $('audit-list');
        try {
          const records = readHistory(id);
          if (!records.length) { box.textContent = 'まだ履歴はありません。'; return; }
          box.replaceChildren(...records.map(item=>{
            const entry = document.createElement('details');
            const label = document.createElement('summary');
            const sec=ms=>Number.isFinite(ms)?(ms/1000).toFixed(3)+'秒':'未記録';
            const waiting=item.stages.reduce((ms,step)=>ms+(step.stage.includes('承認待ち')?step.elapsed_ms || 0:0),0);
            label.textContent = [item.action,item.outcome,item.stages.length+'段階','承認待ち '+sec(waiting),'終了 '+jst(item.checked_at),'合計 '+sec(item.elapsed_ms)].join('　');
            const content = document.createElement('pre');
            content.textContent = [item.app,item.sheet_name+' ／ '+item.purpose+' ／ ID末尾 '+(item.sheet_id_suffix || id.slice(-8)),
              '開始 '+jst(item.started_at)+'　終了 '+jst(item.checked_at),
              '承認待ち '+sec(waiting)+' ／ その他の処理 '+sec(item.elapsed_ms-waiting),
              item.event_name+'　'+item.event_id+' rev.'+item.revision,
              ...item.stages.map(step=>jst(step.at)+'　'+step.stage+
                (step.elapsed_ms==null?'':'　'+sec(step.elapsed_ms))),
              item.elapsed_ms==null?'':'合計 '+sec(item.elapsed_ms),item.result,
              ...(item.preservation && !item.result.includes(item.preservation.text)?[item.preservation.text]:[]),
              ...(item.changes?.details || [])].join('\n');
            if (item.groups) content.textContent += '\n'+item.groups.map(g=>
              g.table+'　一致 '+g.matched+' ／ 不一致 '+g.mismatched).join('\n');
            const copy = document.createElement('button');
            copy.textContent = '履歴をコピー';
            copy.onclick = async()=>{
              try {await navigator.clipboard.writeText(content.textContent);copy.textContent='コピーしました';}
              catch {getSelection().selectAllChildren(content);copy.textContent='選択した本文をコピーしてください';}
            };
            const save = document.createElement('button');
            save.textContent = '処理履歴JSONを保存（再照合用ではありません）';
            for (const button of [save,copy]) button.setAttribute('aria-label',button.textContent+'　'+item.action+' '+jst(item.checked_at));
            save.onclick = ()=>downloadReport(item,'operation-history');
            entry.append(label,content,copy,save);
            return entry;
          }));
        } catch {box.textContent = '履歴を読み取れませんでした。';}
      }

      // Keep missing events outside both rotating ten-entry shelves, in the same transaction.
      const protectedKey=id=>'missing-events:'+id;
      function protectMissing(store,id,stack){
        const sheet=id.startsWith('confirmed:')?id.slice(10):id;
        const newest=stack[0].data||stack[0];
        if(newest.pending_check||!newest.tables)return;
        const present=new Set(newest.tables[1].slice(1).map(r=>r[0]));
        const additions=[];
        for(const old of stack.slice(1)){
          const source=old.data||old;
          if(source.pending_check||(source.sheet_id||source.id)!==sheet)continue;
          const [songs,events,rows]=source.tables;
          for(const event of events.slice(1)){
            if(present.has(event[0]))continue;
            const details=rows.slice(1).filter(r=>r[0]===event[0]);
            const refs=new Set(details.map(r=>r[3]));
            const subset=[[songs[0],...songs.slice(1).filter(r=>refs.has(r[0]))],[events[0],event],[rows[0],...details]];
            additions.push({id:sheet,kind:'別枠保護',at:source.created_at||source.at,tables:subset});
          }
        }
        if(!additions.length)return;
        const key=protectedKey(sheet),q=store.get(key);
        q.onsuccess=()=>{
          const saved=q.result||[],known=new Set(saved.map(o=>JSON.stringify(o.tables)));
          for(const entry of additions){
            const signature=JSON.stringify(entry.tables);
            if(!known.has(signature)){saved.push(entry);known.add(signature);}
          }
          store.put(saved,key);
        };
      }

      // Use a single transaction per sheet so concurrent tabs cannot lose snapshots.
      function snapshotStore(id, additions=[],expectedHash=undefined) {
        return new Promise((resolve,reject)=>{
          const request=indexedDB.open('backstage.snapshots',1);
          request.onupgradeneeded=()=>request.result.createObjectStore('sheets');
          request.onerror=request.onblocked=()=>reject(new Error('バックアップ領域を開けません。'));
          request.onsuccess=()=>{
            const db=request.result;
            const tx=db.transaction('sheets',additions.length?'readwrite':'readonly');
            const store=tx.objectStore('sheets');
            const read=store.get(id);
            let entries;
            read.onsuccess=()=>{
              const prior=read.result || [];
              if(expectedHash!==undefined&&(prior[0]?.hash||null)!==expectedHash){tx.abort();return;}
              // Frequent edits may replace the latest automatic copy, never a manual recovery point.
              if(id===LOCAL_SHELF && additions[0]?.kind==='自動' && prior[0]?.kind==='自動' &&
                Date.parse(additions[0].data.created_at)-Date.parse(prior[0].data.created_at)<300000)prior.shift();
              const stack=[...additions,...prior];
              if(additions.length&&id!==LOCAL_SHELF)protectMissing(store,id,stack);
              entries=id.startsWith('missing-events:')?stack:stack.slice(0,10);
              if (additions.length) store.put(entries,id);
            };
            tx.oncomplete=()=>{db.close();resolve(entries);};
            tx.onabort=()=>{db.close();reject(new Error('端末内バックアップに失敗しました。空き容量を確認してください。'));};
          };
        });
      }
      function makeEntry(kind,data) {
        const ev=data.tables[1].find(row=>row[0]===data.event_id);
        return {kind,data,label:[ev[1],ev[3],'rev.'+data.revision].join('　')};
      }
      async function captureBackup(manual,remote,changes,label='手動') {
        const s=state.sheet;
        if (!s || s.pendingCheck) throw new Error('照合待ちの場合は「シートと照合」を先に実行してください。');
        if (externalChange) throw new Error('別のタブの更新を確認してください。');
        const entries=[makeEntry(manual?label:'自動・送信前の端末',draftBackup())];
        if (remote && changes.needsReview && remote.data.events.length) {
          const ev=remote.data.events.find(e=>e.event_id===state.selectedEventId) || remote.data.events[0];
          entries.push(makeEntry('自動・変更前のシート',{...draftBackup(),base_hash:remote.hash,sheet_name:remote.name,
            draft_since:null,event_id:ev.event_id,revision:ev.revision,tables:tables(remote.data)}));
        }
        await snapshotStore(s.id,entries);
        const saved=await snapshotStore(s.id);
        if (entries.some((entry,i)=>JSON.stringify(entry)!==JSON.stringify(saved[i])) ||
            s!==state.sheet || externalChange || !backupDifference(saved[0]).matches)
          throw new Error('端末のバックアップを読み戻した結果が一致しません。再度バックアップしてください。');
        refreshBackupInfo();
        $('backup-result').textContent='端末内に保存しました　'+jst(entries[0].data.created_at)+'　'+entries[0].kind;
        return {at:entries[0].data.created_at,kind:entries[0].kind,matches:true,counts:dataCounts(state),base_hash:entries[0].data.base_hash};
      }
      let shelfRead=0;
      async function refreshShelf() {
        const turn=++shelfRead, id=state.sheet?.id;
        const box=$('backup-list');
        if (!id) {box.replaceChildren();return;}
        try {
          const list=await snapshotStore(id);
          if (turn!==shelfRead || state.sheet?.id!==id) return;
          $('backup-shelf').querySelector('summary').textContent='端末内バックアップ　'+list.length+' / 10件';
          if (!list.length) {box.textContent='このシートのバックアップはまだありません。';return;}
          box.replaceChildren(...list.map(({kind,data,label})=>{
            const item=document.createElement('article');
            const title=document.createElement('strong');
            title.textContent=jst(data.created_at)+'　'+kind;
            const body=document.createElement('p');
            const counts=data.tables.map(t=>t.length-1);
            body.textContent=label+'　／　曲 '+counts[0]+'件・公演 '+counts[1]+'件・明細 '+counts[2]+'行　'+
              (data.base_hash===state.sheet.hash?'全体・公演別':'公演別のみ（基準変更あり）');
            const open=document.createElement('button');
            open.textContent='復元プレビュー';
            open.disabled=busy || !!state.sheet.pendingCheck;
            open.onclick=()=>run(()=>restoreBackup(JSON.stringify(data)));
            const download=document.createElement('button');
            download.textContent='JSONを保存';
            download.disabled=busy;
            download.onclick=()=>downloadReport(data,'backstage-draft');
            item.append(title,body,open,download);
            return item;
          }));
        } catch {if (turn===shelfRead) box.textContent='端末内の履歴を開けません。下書きをJSONで保存してください。';}
      }
      $('backup-now').onclick=()=>run(async()=>{
        await captureBackup(true);
        $('backup-shelf').open=true;
        status('現在の状態をこのブラウザに保存しました。Googleには送信していません。');
      });
      $('backup-shelf').ontoggle=()=>{if ($('backup-shelf').open) refreshShelf();};

      function backupDifference(entry) {
        if (!entry) return {matches:false,reason:'端末内のバックアップなし'};
        const data=entry.data, current=tables(state), other=data.tables;
        if (!Array.isArray(other) || other.length!==3 || data.sheet_id!==state.sheet.id)
          return {matches:false,reason:'バックアップの形式・対象が異なります'};
        const changed=new Set();
        for (const [i,table] of current.entries()) {
          if (!Array.isArray(other[i]) || table.length!==other[i].length) changed.add(tabs[i]+'の行数');
          else table.forEach((row,j)=>{
            const prior=other[i][j];
            if (!Array.isArray(prior) || row.length!==prior.length) changed.add(tabs[i]+'の列数');
            else row.forEach((value,k)=>{if(value!==prior[k]) changed.add(j?headers[i][k]:'見出し');});
          });
        }
        const fields=[...changed];
        const metadata=fields.length>0 && fields.every(f=>['revision','updated_at'].includes(f));
        const matches=!fields.length && data.base_hash===state.sheet.hash && !data.pending_check;
        return {matches,fields,metadata_only:metadata,reason:matches?'現在の3表と一致':
          (!fields.length?'基準データまたは照合状態に差があります':(metadata?'更新日時・版のみの差':'内容に差があります')+'（'+fields.join('・')+'）')+'。再度バックアップしてください。'};
      }
      let safetyTurn=0,latestSafety=null;
      async function renderSafety() {
        const token=++safetyTurn;
        const s=state.sheet, profile=sheetProfile(s?.id), proof=currentProof();
        const warning=s ? purposeWarning(s.name,profile.purpose) : '';
        const summary=$('safety-summary'), list=$('safety-list');
        $('safety-export').disabled=true;
        const canCheck=s && onlineSession() && !busy && $('profile-notice').hidden;
        $('safety-check').disabled=!canCheck;
        $('safety-backup').disabled=!s || !!s.pendingCheck || busy;
        $('safety-final').disabled=busy || !proofReady();
        list.replaceChildren();
        const issues=[];
        function item(name,ok,value) {
          const row=document.createElement('li'), title=document.createElement('b'), detail=document.createElement('span');
          row.dataset.ok=String(!!ok);
          title.textContent=(ok?'✓ ':'! ')+name;
          detail.textContent=value;
          if (!ok) issues.push(name);
          row.append(title,detail);list.append(row);
        }
        item('名義',!!state.artistName.trim(),state.artistName || '未設定');
        item('保存先',s && !warning && s.name=== (proof?.sheet_name || s.name),
          s ? s.name+'　ID末尾 '+s.id.slice(-8)+(warning?'　'+warning:'') : '端末保存中。シート連携から接続してください。');
        item('用途',!!s && ['production','test'].includes(profile.purpose) && !warning && $('profile-notice').hidden,
          uses[profile.purpose]+(profile.purpose==='test'?'　テスト専用です。本番には使用しません。':'')+
          (!$('profile-notice').hidden?'　設定に未保存の変更があります。':''));
        item('認証',!!onlineSession(),onlineSession()?'Google接続中':navigator.onLine?'Googleへの接続が必要です':'オフライン');
        if(s)item('前回との差',!currentRisk(),currentRisk()?.message||'未承認の変更なし');
        item('下書き',s && !s.dirty && !s.pendingCheck && !draftWriteFailed,
          !s?'シート未接続':draftWriteFailed?'端末保存に失敗':s.pendingCheck?'送信後の照合待ち':s.dirty?'未同期の変更あり':'同期済み');
        item('完全照合',proofReady(),proof ? (proof.matched?'全項目一致':'要確認')+'　'+jst(proof.checked_at)+'　'+proof.verification_id :
          'この画面での最新の照合なし。シートと照合してください。');
        const keys=new Set(), dup=[];
        for (const ev of state.events) {
          const key=eventKey(ev);
          if (keys.has(key)) dup.push(ev.date+' '+ev.event_name);
          keys.add(key);
        }
        item('重複公演',!dup.length,dup.length?dup.join(' ／ '):'同日・同会場・同名の重複なし');
        const songs=new Set(state.songs.map(s=>s.song_id));
        const unknown=state.rows.filter(r=>r.song_id ? !songs.has(r.song_id) : r.type==='曲');
        item('曲ID',!unknown.length,unknown.length ? unknown.length+'件を確認　'+unknown.slice(0,5).map(r=>
          r.event_id+' '+r.order_no+'行目（'+(r.song_id || '未設定')+'）').join(' ／ ') : '不明な曲IDなし');
        item('競合',!conflict && !externalChange && proofReady(),externalChange?'他のタブで変更あり':
          conflict?'未解決の競合あり':proofReady()?'照合時点で競合なし':'最新の照合が必要です');
        summary.textContent='バックアップを確認中…';
        let recent, error=false;
        if (s) {
          try {recent=(await snapshotStore(s.id))[0];} catch {error=true;}
        }
        if (token!==safetyTurn || state.sheet!==s) return;
        const backup=error?{matches:false,reason:'保存領域を開けません'}:backupDifference(recent);
        item('最終退避',backup.matches,(recent?jst(recent.data.created_at)+'　'+recent.kind+'　':'')+backup.reason);
        const snapshot={backup,backup_kind:recent?.kind||null,test_only:profile.purpose==='test' && !warning && $('profile-notice').hidden,app:$('app-version').textContent,checked_at:new Date().toISOString(),event_id:state.selectedEventId,
          revision:getCurrentEvent()?.revision,verification_id:proof?.verification_id || null,
          checks:Array.from(list.children,li=>({item:li.firstElementChild.textContent.slice(2),ok:li.dataset.ok==='true',detail:li.lastElementChild.textContent}))};
        latestSafety=snapshot;
        showLedger();
        $('safety-export').disabled=snapshot.checks.length!==10;
        $('safety-export').onclick=()=>downloadReport(snapshot,'readiness');
        summary.dataset.ok=String(!issues.length);
        if(snapshot.test_only){
          summary.textContent='テスト用・本番利用不可　'+(issues.length?'要確認　'+issues.join('・'):'テスト運用のチェック項目はすべて良好です。');
          return;
        }
        summary.textContent=issues.length?'本番運用前に確認　'+issues.join('・'):'チェック項目はすべて良好です。本番保存の前に保存先と変更内容を確認してください。';
      }
      function openSafety() {
        if (busy) return;
        $('safety-dialog').showModal();
        renderSafety();
      }
      $('safety-open').onclick=()=>{closeSidebar();openSafety();};
      $('btn-safety').onclick=$('sheet-safety').onclick=openSafety;
      $('safety-check').onclick=async()=>{
        await run(checkSelectedSheet);
        renderSafety();
      };
      $('safety-backup').onclick=async()=>{
        await run(()=>captureBackup(true));
        renderSafety();
      };
      $('safety-final').onclick=()=>{$('safety-dialog').close();showFinal();};
      $('safety-dialog').onclose=()=>{safetyTurn++;};

      function draftBackup() {
        const s = state.sheet;
        const ev = getCurrentEvent();
        return {format:'backstage-draft-1',created_at:new Date().toISOString(),
          sheet_id:s.id, sheet_name:s.name, base_hash:s.hash, pending_check:!!s.pendingCheck,
          draft_since:s.draftSince || null, artist:state.artistName,
          event_id:ev.event_id,revision:ev.revision, tables:tables(state)};
      }

      function storeVerified(key,value) {
        const encoded = JSON.stringify(value);
        try {
          localStorage.setItem(key,encoded);
          if (localStorage.getItem(key) === encoded) return;
        } catch {}
        throw new Error('端末への退避に失敗しました。下書きをJSONでバックアップし、空き容量を確認してください。');
      }

      function checkpoint() {
        const s = state.sheet;
        if (!s?.dirty) return;
        if (s.pendingCheck) throw new Error('送信後の照合待ちです。「シートと照合」で結果を確認してください。');
        storeVerified(recoveryKey(s.id),draftBackup());
      }

      function draftPanel() {
        const s = state.sheet;
        $('draft-tools').hidden = !s;
        $('backup-now').disabled=busy || !!s?.pendingCheck;
        if (!s || !busy) refreshShelf();
        if ($('safety-dialog').open) renderSafety();
        $('btn-draft').disabled = busy;
        $('purpose-warning').hidden = true;
        if (!s) return;
        const risk = purposeWarning(s.name,sheetProfile(s.id).purpose);
        $('purpose-warning').hidden = !risk;
        $('purpose-warning').textContent = risk;
        const ev = getCurrentEvent();
        const since = s.draftSince ? new Date(s.draftSince).toLocaleString('ja-JP') : '作成日時不明';
        $('draft-download').disabled = busy || !!s.pendingCheck;
        $('draft-summary').textContent = [
          s.pendingCheck ? '送信済み・照合待ち' : s.dirty ? '未同期の下書き　' + since : 'シートに保存済み',
          '曲マスター ' + state.songs.length + '件 ／ 公演 ' + state.events.length + '件 ／ 明細 ' + state.rows.length + '行',
          ev ? '表示中　' + ev.date + '　' + ev.event_name : ''
        ].join('\n');
        $('draft-diff').disabled = busy || !onlineSession();
        renderHistory(s.id);
        $('backup-preview').disabled = $('draft-restore').disabled = $('draft-recover').disabled = busy || !!s.pendingCheck;
        $('draft-recover').hidden = $('last-audit').hidden = true;
        $('last-diff').textContent = '';
        try {
          const rescue = JSON.parse(localStorage.getItem(recoveryKey(s.id)));
          if (rescue?.sheet_id === s.id) {
            $('draft-recover').hidden = false;
            $('draft-recover').textContent = '退避した下書きを復元（' + new Date(rescue.created_at).toLocaleString('ja-JP') + '）';
          }
          const last = JSON.parse(localStorage.getItem(auditKey(s.id)));
          if (last) {
            $('last-diff').textContent = [new Date(last.at).toLocaleString('ja-JP'),last.name,last.result,...last.details].join('\n');
            $('last-audit').hidden = false;
          }
        } catch {}
      }

      function validateBackup(data) {
        if (data?.checked_at) throw new Error('検証結果・履歴JSONは復元できません。backstage-draft の下書き専用JSONを選んでください。');
        if (data?.format !== 'backstage-draft-1' && Array.isArray(data?.rows)) throw new Error('セトリJSONは進行表の報告照合用です。復元には下書き専用JSONを選んでください。');
        if (data?.format !== 'backstage-draft-1') throw new Error('下書き専用JSONを選んでください。Muse用JSONや検証結果は復元に使えません。');
        if (data.sheet_id !== state.sheet.id) throw new Error('保存先IDが異なります。元のスプレッドシートに接続してください。');
        if (data.pending_check || state.sheet.pendingCheck) throw new Error('送信後の照合待ちです。先に「シートと照合」を実行してください。');
        if (typeof data.base_hash !== 'string' || !data.base_hash) throw new Error('基準データがありません。');
        if ((data.draft_since != null && !Number.isFinite(Date.parse(data.draft_since))) ||
            !Number.isFinite(Date.parse(data.created_at)) || !Array.isArray(data.tables) || data.tables.length !== 3 ||
            data.tables.some((table,i)=>!Array.isArray(table) || !table.length ||
            table.some(row=>!Array.isArray(row) || row.length !== headers[i].length ||
              row.some(v=>v !== null && typeof v !== 'string' && !Number.isSafeInteger(v)))))
          throw new Error('バックアップの表形式を確認してください。');
        if (data.tables[2].slice(1).some(r=>r[7]!=null && typeof r[7]!=='string'))
          throw new Error('Track Noが文字列ではありません。先頭ゼロを確認してください。');
        const next = parseTables(data.tables);
        if (!next.events.some(e=>e.event_id===data.event_id && e.revision===data.revision))
          throw new Error('バックアップの公演IDと更新版が一致しません。');
        const songIds=new Set(next.songs.map(song=>song.song_id));
        if (next.rows.some(row=>row.song_id ? !songIds.has(row.song_id) : row.type==='曲'))
          throw new Error('不明な曲IDがあります。復元前に曲マスターを確認してください。');
        if (data.tables.some((table,i)=>table.length !== [next.songs,next.events,next.rows][i].length+1))
          throw new Error('空のデータ行を検出したため復元を中止しました。');
        if (!next.events.some(e=>e.event_id === data.event_id)) throw new Error('復元する公演IDを確認できません。');
        const seen = new Map();
        const byEvent = new Map(next.events.map(ev=>[ev.event_id,[]]));
        for (const row of next.rows) byEvent.get(row.event_id).push(row.order_no);
        for (const ev of next.events) {
          const key = eventKey(ev);
          const ids = seen.get(key) || [];
          ids.push(ev.event_id);
          seen.set(key,ids);
          const order = byEvent.get(ev.event_id).sort((a,b)=>a-b);
          if (order.some((n,i)=>n!==i+1)) throw new Error('曲順の重複または欠番があります。' + ev.event_name);
        }
        const duplicates = [...seen.values()].filter(ids=>ids.length>1);
        if (duplicates.length) throw new Error('同じ日付・会場・公演名の公演があります。復元を中止しました。' + duplicates[0].join(' ／ '));
        return next;
      }

      function planRestore(data,backup,id,mode,base=state) {
        const source = backup.events.find(ev=>ev.event_id===id);
        const ev = {...source};
        const rows = backup.rows.filter(row=>row.event_id===id).sort((a,b)=>a.order_no-b.order_no);
        const full = mode === 'full';
        const copy = mode === 'copy';
        if (full && data.base_hash !== base.sheet.hash) throw new Error('基準データが異なり、全体は復元できません。');
        const next = full ? structuredClone(backup) : structuredClone(base);
        const master = new Map(next.songs.map(song=>[song.song_id,song]));
        const original = new Map(backup.songs.map(song=>[song.song_id,song]));
        for (const row of full ? backup.rows : rows) {
          if (!row.song_id) continue;
          const song = master.get(row.song_id), prior = original.get(row.song_id);
          if (!song || !prior || song.title !== prior.title || song.type !== prior.type)
            throw new Error('曲ID '+row.song_id+' が見つからないか、曲マスターの曲名・区分が異なります。復元を中止しました。');
        }
        if (!full) {
          const current = next.events.find(e=>e.event_id===id);
          if (copy) {
            do {ev.event_id = 'EV_'+ev.date.replace(/\D/g,'')+'_'+crypto.randomUUID().slice(0,8);}
            while (next.events.some(e=>e.event_id===ev.event_id));
            ev.event_name += '（復元コピー）';
            ev.copied_from = id;
          }
          if (next.events.some(e=>e.event_id!==ev.event_id && eventKey(e)===eventKey(ev)))
            throw new Error('同じ日付・会場・公演名の公演があります。重複するため追加できません。');
          const replace = current && !copy;
          ev.revision = replace ? current.revision : 1;
          ev.updated_at = replace ? current.updated_at : new Date().toISOString();
          if (replace) Object.assign(current,ev);
          else next.events.push(ev);
          const incoming = rows.map(r=>({...r,event_id:ev.event_id}));
          const at = next.rows.findIndex(r=>r.event_id===ev.event_id);
          next.rows = next.rows.filter(r=>r.event_id!==ev.event_id);
          next.rows.splice(at<0 ? next.rows.length : at,0,...incoming);
        }
        next.artistName = base.artistName;
        next.selectedEventId = ev.event_id;
        const changes = changesForSave(base,next);
        const order = rows.map(r=>r.order_no+'　'+r.type+'　'+materialTitle(r)+'　'+formatSec(r.duration_sec)+(r.track_no?'　Track '+r.track_no:''));
        const review = [ev.date+'　'+ev.event_name,ev.venue+'　'+ev.event_id+'　rev.'+ev.revision,
          cueSummary(rows),setlistSummary(snapshot(next,ev.event_id)),'','現在の端末データ → 復元後',
          changes.text,...changes.details,'','復元する曲順',...order].join('\n');
        return {next,review,changed:!!changes.details.length};
      }

      async function restoreBackup(raw,route='端末バックアップ') {
        const before=dataCounts(state);
        try {
          const result=await reviewRestore(raw);
          recordDevice('復元・'+route,result || 'キャンセル',{before,after:dataCounts(state)});
        } catch(err) {
          recordDevice('復元・'+route,'失敗',{before,after:dataCounts(state)});
          throw err;
        }
      }
      async function reviewRestore(raw) {
        if (!$('profile-notice').hidden) throw new Error('設定を保存してから復元してください。');
        let data;
        try { data = JSON.parse(raw); } catch { throw new Error('JSONを読み取れません。元の下書きファイルを確認してください。'); }
        const backup = validateBackup(data);
        const originalSheet=state.sheet, originalKey=draftKey(state.sheet.id), draftAtOpen=localStorage.getItem(originalKey);
        const dialog = $('restore-dialog'), mode = $('restore-mode'), events = $('restore-event');
        const stale = data.base_hash !== state.sheet.hash;
        $('restore-source').textContent = [data.sheet_name,data.artist,jst(data.created_at),
          '公演 '+backup.events.length+'件 ／ 明細 '+backup.rows.length+'行 ／ 曲マスター '+backup.songs.length+'件'].join('　');
        $('restore-limit').textContent = stale ? '基準データが異なるため全体復元はできません。公演単位で確認してください。' :
          '復元先はこの端末の下書きです。確認だけでは変更されません。';
        mode.querySelector('[value=full]').disabled = stale;
        mode.value = 'single';
        events.replaceChildren(...backup.events.map(e=>new Option(e.date+'　'+e.event_name+'　rev.'+e.revision,e.event_id)));
        events.value = data.event_id;
        let plan;
        function preview() {
          plan = null;
          $('restore-diff').textContent='';
          try {
            plan = planRestore(data,backup,events.value,mode.value);
            $('restore-diff').textContent=restoreDifferences(plan.next);
            $('restore-plan').textContent = (plan.changed ? '' : '差分がないため復元は不要です。\n')+plan.review;
          } catch (error) { $('restore-plan').textContent = error.message; }
          $('restore-next').disabled = !plan?.changed;
          $('restore-plan').scrollTop = 0;
        }
        mode.onchange = events.onchange = preview;
        preview();
        const choice = await chooseDialog(dialog,'restore-cancel','restore-next');
        mode.onchange = events.onchange = null;
        if (choice !== 'continue' || !plan?.changed) return status('復元をキャンセルしました。');
        const {next,review} = plan;
        if (!await ask(mode.selectedOptions[0].textContent+'しますか？',state.sheet.name+'\n'+review,
          (mode.value === 'full' ? '端末の3つの表を置き換えます。' : 'ほかの公演と曲マスターを維持します。') +
          '直前の状態を1件退避し、用途とアーティスト設定は維持します。Googleには送信しません。',
          '端末に復元する')) return status('復元をキャンセルしました。');
        if (state.sheet!==originalSheet || externalChange || localStorage.getItem(originalKey)!==draftAtOpen)
          throw new Error('復元先のデータが変わりました。復元を中止しました。再確認してください。');
        storeVerified(recoveryKey(state.sheet.id),draftBackup());
        next.sheet = {...state.sheet,dirty:true,draftSince:state.sheet.draftSince || data.draft_since || data.created_at,
          draftEdited:new Date().toISOString(),restored:true};
        switchDraft(next);
        status('端末に下書きを復元しました。Googleには未送信です。変更内容を確認してください。');
        return '端末に復元済み（'+mode.selectedOptions[0].textContent+'）・Google未送信';
      }

      async function reviewDraft() {
        const remote = await readRemote(state.sheet.id);
        const diff = changesForSave(remote.data,state);
        const comparison = changesForSave(state,remote.data,true);
        await ask('変更内容の確認', [remote.name,'端末とシートの現在の違い',comparison.text,...comparison.details,'','Googleシートへの反映予定',diff.text,...diff.details].join('\n'),
          (state.sheet.hash !== remote.hash ? 'Google側で変更があります。' : '') +
          '送信前の比較です。保存時に更新される日時・リビジョンは含みません。');
      }

      function switchDraft(next) {
        externalChange=false;
        $('backup-result').textContent='';
        $('backup-input').value = '';
        const id = next.sheet?.id || '';
        restoreProfile(next);
        if(!id&&migrationNotice)throw Error(migrationNotice);
        localStorage.setItem(draftKey(id), JSON.stringify(next));
        if(!id)localSeen=JSON.stringify(next);
        localStorage.setItem(ACTIVE_KEY, id);
        state = next;
        clearTimeout(localTimer);fillProfile();
        draftWriteFailed = false;
        activeTab = 'editor';
        conflict = null;
        $('conflict-banner').classList.add('hidden');
        expandedRowIds.clear();
        expandedMasterIds.clear();
        $('create-panel').open = false;
        pastedText=formSource='';
        $('sheet-name').value = $('ai-input-text').value = '';
        $('copy-current').checked = false;
        if (museMode) history.replaceState(null, '', location.pathname);
        invalidateConditions();
        renderAll();
        refreshPanel();
      }


      // Build a second projection directly from the event to catch shifted or extra columns.
      function checkDistribution(report,ev,key,pack) {
        const indices=[0,1,2,...(pack?handoutFields[key]:
          [...document.querySelectorAll('#pdf-tools [data-column]:checked')].map(el=>Number(el.dataset.column))).map(i=>i+1)];
        const rows=getEventRows(ev.event_id),labels=runningOrderLabels(rows);
        const columns=[...document.querySelector('.handout-table thead tr').cells];
        const names=indices.map(i=>columns[i].textContent);
        const expected=rows.map((r,i)=>{
          const title=r.type==='SE'?materialTitle(r):(r.type!=='曲' && r.title===labels[i]?'—':r.title);
          const fields=[labels[i],title,formatSec(r.duration_sec),r.track_no||'—',r.cue||'—',r.audio_req||'—',r.lighting_req||'—'];
          return indices.map(k=>String(fields[k]??'').trim());
        });
        const total=rows.reduce((n,r)=>n+Number(r.duration_sec),0),left=ev.slot_sec-total;
        const duration='合計 '+formatSec(total)+' ／ '+formatSec(ev.slot_sec)+(left<0?'　超過 ':'　余裕 ')+formatSec(Math.abs(left));
        if (report.summary!==duration || JSON.stringify(names)!==JSON.stringify(report.columns.map(c=>c.title)) ||
            JSON.stringify(expected)!==JSON.stringify(report.rows)) throw new Error('配布先の列・曲順・時間・素材またはTrackが進行表と異なります。');
      }
      async function verifiedPdf(report,ev,key,pack) {
        if(!state.artistName.trim())throw Error('名義を設定してください。');
        checkDistribution(report,ev,key,pack);
        // Standalone and ZIP copies can be rendered in the same second.
        report.output_id=crypto.randomUUID();
        const output=await window.createStagePdf(report);
        await window.checkStagePdf(report,output);
        report.size_pt=output.size_pt;
        return output;
      }
      function noteDelivery(ev,summary,failed=false) {
        const box=$('pdf-verdict');
        box.hidden=false;
        box.textContent=summary;
        box.dataset.fail=String(failed);
        if (failed) return;
        const key=deliveryKey(ev),snapshot=deliverySnapshot(ev);
        deliveryHistory.set(key,snapshot);
        $('pdf-outdated').hidden=true;
        fingerprint([[[snapshot]]]).then(digest=>{
          if (deliveryHistory.get(key)===snapshot) localStorage.setItem(key,digest);
        }).catch(()=>{});
      }
      const deliveryHistory=new Map();
      const deliveryKey=ev=>'backstage.pdf.'+trackPrefsKey(ev);
      const deliverySnapshot=ev=>JSON.stringify([state.artistName,ev.date,ev.venue,ev.event_name,ev.revision,ev.slot_sec,
        getEventRows(ev.event_id).map(r=>[r.type,r.song_id,r.title,r.duration_sec,r.track_no,r.cue,r.audio_req,r.lighting_req]),deliveryState(),outputPolicy().purpose,outputPolicy().warning]);
      let historyRead=0;
      async function showOutdated(ev) {
        const key=deliveryKey(ev),value=deliverySnapshot(ev),turn=++historyRead;
        const previous=deliveryHistory.get(key);
        let changed=previous && previous!==value;
        if (!previous) {
          try {
            const digest=localStorage.getItem(key);
            if (digest) changed=digest!==await fingerprint([[[value]]]);
          } catch {}
          if (turn!==historyRead || deliveryHistory.has(key)) return;
        }
        $('pdf-outdated').hidden=!changed;
        if(changed) $('pdf-outdated').textContent='前回のPDF作成後に公演内容または照合状態が変わりました。配布前に再作成してください。';
      }
      function pdfSummary(report,pages) {
        return report.role+'　'+actualSize(report)+'pt　A4横 '+pages+'ページ・全'+report.rows.length+'行の本文一致\n'+
          '曲順・SE・時間・合計・配布列を確認 ／ Track '+(report.columns.some(c=>c.title==='Track No')?'一致':'対象外')+' ／ 内部メモ列なし';
      }
      function filePolicy(purpose,status,testName=false){
        const test=purpose==='test'||testName;
        const draft=!['シート照合済み','端末版'].includes(status);
        const warning=[test?'テスト用・本番使用禁止':'',draft?'下書き':'',!test&&purpose==='unset'?'用途未設定':''].filter(Boolean).join(' ／ ');
        return {purpose,test,draft,warning,prefix:(test?'TEST_':'')+(draft?'DRAFT_':'')};
      }
      function outputPolicy(){
        const s=state.sheet;
        return filePolicy(s?sheetProfile(s.id).purpose:'local',deliveryState(),!!state.demo||!!s&&!!purposeWarning(s.name,'production'));
      }
      function deliveryName(ev,label,ext){
        return outputPolicy().prefix+[filePart(ev.date),filePart(state.artistName),filePart(ev.venue),label,'rev'+ev.revision].join('_')+'.'+ext;
      }
      function deliveryState() {
        if (draftWriteFailed) return '端末保存失敗';
        if (!state.sheet) return '端末版';
        if (externalChange || conflict) return '変更あり・再確認';
        if (state.sheet.pendingCheck) return '照合待ち';
        if (state.sheet.dirty) return '未同期下書き';
        return proofReady()?'シート照合済み':'シート未照合';
      }
      function deliverySummary(ev) {
        const rows=getEventRows(ev.event_id);
        const effects=rows.filter(r=>r.type==='SE');
        const missing=effects.filter(r=>!r.song_id).length;
        const total=rows.reduce((n,r)=>n+Number(r.duration_sec),0);
        const tracks=trackSummary(rows);
        const notes=[];
        if (!rows.length) notes.push('明細なし');
        if (missing) notes.push('SE素材ID未設定 '+missing+'件');
        if (total>ev.slot_sec) notes.push('持ち時間超過 '+formatSec(total-ev.slot_sec));
        if (trackAnalysis(rows).conflicts.length) notes.push('Track重複注意');
        const empty=rows.filter(r=>usesTrack(r) && !trackKey(r.track_no)).length;
        if (empty) notes.push('Track未設定 '+empty+'行');
        const summary=['配布前確認　rev.'+ev.revision,deliveryState(),...notes].join(' ／ ');
        const info=[cueSummary(rows),$('ho-duration').textContent,tracks,
          'SE素材　'+(effects.map(materialTitle).join('、')||'なし'),
          '音響指示 '+rows.filter(r=>r.audio_req).length+'行 ／ 照明指示 '+rows.filter(r=>r.lighting_req).length+'行 ／ 内部メモは配布対象外'].join('\n');
        return {summary,info,notes,risk:notes.length>0 || (state.sheet && !proofReady()) || draftWriteFailed};
      }
      function renderPreflight() {
        const ev=getCurrentEvent();
        if (!ev) return;
        showOutdated(ev);
        const {summary,info,risk}=deliverySummary(ev);
        $('preflight').dataset.conflict=String(!!trackAnalysis(getEventRows(ev.event_id)).conflicts.length);
        $('preflight').dataset.risk=String(!!risk);
        $('preflight-status').textContent=summary+'　／ 配布項目・ZIP内訳';
        const selected=handoutReport(ev,$('pdf-recipient').value);
        $('pdf-preview').setAttribute('aria-label',selected.report.role+'の'+$('pdf-preview').textContent);
        $('pdf-download').setAttribute('aria-label',selected.report.role+'のA4横PDFを通常ダウンロード');
        $('preflight-info').textContent=info+'\n個別PDF　'+selected.report.role+' ／ '+selected.report.columns.map(c=>c.title).join('・');
        $('preflight-files').textContent=['ZIPに含む4種類（標準項目）',...Object.keys(handoutFields).map(key=>{
          const job=handoutReport(ev,key,true);
          return job.name+'　'+job.report.columns.slice(3).map(c=>c.title).join('・');
        })].join('\n');
      }
      function applyHandoutOptions() {
        pdfRevision++;
        $('pdf-audit-panel').hidden=true;
        if ($('pack-dialog').open) $('pack-dialog').close();
        pdfFile = null;
        $('pdf-share').hidden = true;
        $('pdf-status').textContent = '';
        $('pdf-verdict').hidden=true;
        $('ho-counts').hidden = !$('pdf-counts').checked;
        document.querySelector('.handout-table').classList.toggle('mono',$('pdf-mono').checked);
        $('pdf-availability').textContent=navigator.share && navigator.canShare?
          'PDF作成時にファイル共有の可否を確認します。':'この環境では直接共有できません。保存後に配布ファイル一括確認を行ってください。';
        for (const input of document.querySelectorAll('#pdf-tools [data-column]')) {
          for (const row of document.querySelector('.handout-table').rows)
            row.cells[1+Number(input.dataset.column)].hidden = !input.checked;
        }
        renderPreflight();
        showLedger();
      }
      const handoutFields={all:[2,3,4,5],artist:[3],sound:[2,3,4],light:[2,3,5]};
      $('pdf-tools').onchange = e=>{
        const recipient=$('pdf-recipient');
        const inputs=document.querySelectorAll('#pdf-tools [data-column]');
        if (e.target===recipient) {
          for (const input of inputs) input.checked=handoutFields[recipient.value].includes(Number(input.dataset.column));
        } else if (e.target.hasAttribute('data-column')) recipient.value='custom';
        applyHandoutOptions();
      };
      // An open viewer may outlive an edit, a settings change or a new sheet check.
      const deliveryFiles=new WeakMap(),receipts=new WeakMap(),ledgers=new Map();
      // The export includes receipt hashes, never the private comparison plans.
      const ledgerKey=()=> 'backstage.delivery.26.'+JSON.stringify([state.sheet?.id,state.selectedEventId]);
      const allOutputs=l=>[...new Map(l.outputs.flatMap(o=>[o,...(o.members||[])]).map(o=>[o.output_id,o])).values()];
      const nowISO=()=>new Date().toISOString();
      // A ZIP request covers its children, but generating a pack alone does not.
      // Legacy receipts without an action stay in scope so warnings cannot disappear.
      function classifyOutputs(outputs,history){
        const used=new Set(history.filter(c=>c.method!=='sha256'&&c.byte_match).map(c=>c.output_id));
        const requested=o=>![o.action,...(o.actions||[]).map(a=>a.action)].every(a=>['作成','ZIP内に作成','ZIP作成'].includes(a))||
          used.has(o.output_id)||!!o.received_at;
        for(const o of outputs)if(requested(o)){
          used.add(o.output_id);
          for(const m of o.members||[])used.add(m.output_id);
        }
        for(const o of outputs)o.preview_only=!used.has(o.output_id);
      }
      const inScope=o=>!o.preview_only&&!o.inspection&&!o.superseded_by;
      // One current root per identical output. Keep each ZIP and its four receipts together.
      function groupEditions(l,outputs){
        const groups=new Map();
        for(const o of outputs){delete o.superseded_by;delete o.previous_output_ids;}
        for(const o of outputs){
          if(o.parent_output_id||!o.current||!o.content_sha256||!inScope(o)||!o.generated_verified)continue;
          if(o.members&&(o.members.length!==4||!o.members.every(m=>m.current&&m.generated_verified&&inScope(m))))continue;
          const key=JSON.stringify([o.event_id,o.revision,o.run_id,o.app,o.channel,o.layout,o.role,o.content_sha256,
            o.members?.map(m=>[m.role,m.layout,m.content_sha256])]);
          if(!groups.has(key))groups.set(key,[]);
          groups.get(key).push(o);
        }
        for(const group of groups.values()){
          if(group.length<2)continue;
          group.sort((a,b)=>b.created_at.localeCompare(a.created_at));
          const chosen=group.find(o=>l.editions?.includes(o.output_id))||group[0];
          const roots=o=>[o,...(o.members||[])];
          for(const [i,current] of roots(chosen).entries()){
            current.previous_output_ids=group.filter(o=>o!==chosen).map(o=>{
              const old=roots(o)[i];old.superseded_by=current.output_id;return old.output_id;
            });
          }
        }
      }
      // A missing live proof changes the PDF watermark. Keep previous editions
      // grouped for history without relaxing the live approval or ZIP checks.
      function generationHistory(ledger){
        const byId=new Map(allOutputs(ledger).map(o=>[o.output_id,{...o,current:true}]));
        for(const o of byId.values())if(o.members)o.members=o.members.map(m=>byId.get(m.output_id));
        const outputs=[...byId.values()];
        groupEditions(ledger,outputs);
        return outputs.filter(o=>inScope(o)&&o.event_id===ledger.event_id&&o.revision===ledger.revision&&
          o.run_id===ledger.run_id&&o.generated_verified);
      }
      function showEditions(l,rows){
        const box=$('edition-choice');box.replaceChildren();
        for(const root of rows.filter(o=>o.previous_output_ids&&!o.parent_output_id).sort((a,b)=>a.layout.localeCompare(b.layout))){
          const list=[root,...rows.filter(o=>o.superseded_by===root.output_id)].sort((a,b)=>b.created_at.localeCompare(a.created_at));
          const label=document.createElement('label'),pick=document.createElement('select');
          label.append(root.role+'　今回の対象');
          pick.setAttribute('aria-label',root.role+'の提出対象');
          for(const [i,o] of list.entries())pick.add(new Option((i?'履歴 ':'最新 ')+jst(o.created_at)+'　'+o.output_id.slice(0,8),o.output_id));
          pick.value=root.output_id;
          pick.onchange=()=>{
            if(l!==deliveryReport()||!list.some(o=>o.output_id===pick.value&&o.current))return showLedger();
            l.editions=(l.editions||[]).filter(id=>!list.some(o=>o.output_id===id));
            if(pick.value!==list[0].output_id)l.editions.push(pick.value);
            persistLedger();
          };
          label.append(pick);box.append(label);
        }
        box.hidden=!box.childElementCount;
      }
      function deliveryReport(){
        const key=ledgerKey(),scope=deviceScope();
        if(!ledgers.has(key)){
          let old;
          try {old=JSON.parse(sessionStorage.getItem(key)||sessionStorage.getItem(key.replace('delivery.26.','delivery.25.'))||sessionStorage.getItem(key.replace('delivery.26.','delivery.24.'))||sessionStorage.getItem(key.replace('delivery.26.','delivery.23.')));}catch{}
          ledgers.set(key,old?.outputs?old:{outputs:[],history:[]});
        }
        const ledger=ledgers.get(key);
        const run=state.sheet?readRun():null;
        const same=p=>p&&p.event_id===scope.event_id&&p.revision===scope.revision;
        const after=same(run?.after)?run.after.verification_id:null;
        const final=proofReady()&&[run?.final,run?.other].some(p=>same(p)&&p.verification_id===scope.verification_id)?scope.verification_id:null;
        Object.assign(ledger,scope,{after_save_verification_id:after,final_verification_id:final,
          phase:final?'final':after&&after===scope.verification_id?'after_save':scope.verification_id?'initial':'unverified',
          generation_verification_id:ledger.outputs.reduce((newest,o)=>!newest||o.created_at>newest.created_at?o:newest,null)?.verification_id||null});
        const parents=new Map(ledger.outputs.flatMap(o=>(o.members||[]).map(m=>[m.output_id,o.output_id])));
        const outputs=allOutputs(ledger);
        classifyOutputs(outputs,ledger.history);
        for(const o of outputs){
          o.current=isCurrent(o,knownDigest(o.layout));
          o.state=fileState(o,ledger.history);
          o.parent_output_id=parents.get(o.output_id)||null;
          o.channel=o.members?'ZIP':o.parent_output_id?'ZIP内':'単体';
          o.generation_verification_id=o.verification_id||null;
          const last=ledger.history.find(c=>c.output_id===o.output_id&&c.method!=='sha256');
          o.checked_verification_id=last?.checked_verification_id||null;
          o.read_filename=last?.read_filename||null;
          o.filename_changed=last?.read_filename?last.filename_matches===false:null;
          o.file_checked_at=last?.checked_at||null;
          o.differences=o.current===false?explainChanges(o):[];
        }
        // A member may also have been downloaded separately under the same output ID.
        const byId=new Map(outputs.map(o=>[o.output_id,o]));
        ledger.outputs=ledger.outputs.map(o=>byId.get(o.output_id));
        for(const o of ledger.outputs)if(o.members)o.members=o.members.map(m=>byId.get(m.output_id));
        groupEditions(ledger,outputs);
        ledger.summary=fileTotals(outputs,ledger.history);
        return ledger;
      }
      function sourceFor(layout){
        const ev=getCurrentEvent();
        if(!ev)return '';
        const columns=layout==='custom'?[...document.querySelectorAll('#pdf-tools [data-column]:checked')].map(el=>el.dataset.column):layout;
        const snap=JSON.parse(deliverySnapshot(ev));
        const fields=layout==='custom'?columns.map(Number):handoutFields[layout];
        if(fields)snap[6]=snap[6].map(row=>row.map((v,i)=>i<4||fields.includes(i-2)?v:null));
        return JSON.stringify([ev.event_id,JSON.stringify(snap),layout,columns,$('pdf-size').value,$('pdf-break').value,
          $('pdf-counts').checked,$('pdf-id').checked,$('pdf-mono').checked]);
      }
      // Never add raw performance snapshots to exported receipts. The comparison plan stays in this tab.
      const reasons=new Map();
      function changePlan(source){
        const [,snapshot,layout,cols,size,balance,counts,id,mono]=JSON.parse(source);
        const [artist,date,venue,name,rev,slot,rows,status,purpose,warning]=JSON.parse(snapshot);
        const ids=getEventRows(getCurrentEvent().event_id).map(r=>r.row_id);
        return {artist,date,venue,name,rev,slot,rows,ids,status,purpose,warning,layout,cols:JSON.stringify(cols),size,balance,counts,id,mono};
      }
      function rememberPlan(layout,digest){
        const item=digests.get(layout);
        if(item?.hash!==digest)return;
        const plan=changePlan(item.source);
        // Only the local tab holds this comparison copy of the whitelisted handout fields.
        reasons.set(digest,plan);
        try{sessionStorage.setItem('backstage.plan.26.'+digest,JSON.stringify(plan));}catch{}
      }
      function priorPlan(o){
        let a=reasons.get(o.content_sha256);
        if(!a)try{
          a=JSON.parse(sessionStorage.getItem('backstage.plan.26.'+o.content_sha256)||sessionStorage.getItem('backstage.plan.25.'+o.content_sha256)||sessionStorage.getItem('backstage.plan.24.'+o.content_sha256));
          if(a)reasons.set(o.content_sha256,a);
        }catch{}
        return a;
      }
      function explainChanges(o){
        const a=priorPlan(o);
        if(!a)return ['旧記録のため変更箇所は特定できません'];
        try{return comparePlans(a,changePlan(sourceFor(o.layout)));}
        catch{return ['旧版の詳細を比較できません。進行表を確認し、配布資料を再作成してください。'];}
      }
      // Export only identity, timing and Track. Never include cues or staff/private notes.
      function rowDelta(a,b,beforeId,afterId){
        const stable=p=>p.ids?.length===p.rows.length&&p.ids.every(Boolean)&&new Set(p.ids).size===p.ids.length;
        const sum=p=>p.rows.reduce((n,r)=>n+Number(r[3]),0);
        const before=sum(a),after=sum(b);
        const record={before_output_id:beforeId,after_output_id:afterId,before_total_sec:before,after_total_sec:after,
          before_remaining_sec:a.slot-before,after_remaining_sec:b.slot-after,difference_sec:after-before,
          before_count:a.rows.length,after_count:b.rows.length,rows:[]};
        if(!stable(a)||!stable(b))return {...record,unavailable:'行IDを確認できません'};
        const info=(p,i)=>{
          const [type,song_id,title,duration_sec,track_no]=p.rows[i];
          return {row_id:p.ids[i],row_no:i+1,type,song_id,title,duration_sec,track_no};
        };
        const index=new Map(a.ids.map((id,i)=>[id,i])),kept=new Set(b.ids);
        a.ids.forEach((id,i)=>{if(!kept.has(id))record.rows.push({operation:'delete',before:info(a,i),after:null});});
        const stationary=stationaryRows(b.ids.map(id=>index.get(id)));
        b.ids.forEach((id,i)=>{
          const j=index.get(id),cur=info(b,i);
          if(j==null){record.rows.push({operation:'add',before:null,after:cur});return;}
          const prev=info(a,j),moved=!stationary.has(i);
          const changed=Object.keys(cur).filter(k=>k!=='row_no'&&cur[k]!==prev[k]);
          if(moved||changed.length)record.rows.push({operation:moved?'move':'update',changed,before:prev,after:cur});
        });
        return record;
      }
      // Keep consecutive output comparisons separate from the comparison to today's editor.
      function outputHistory(l){
        const last=new Map(),changes=[];
        for(const next of allOutputs(l).sort((x,y)=>String(x.created_at||'').localeCompare(y.created_at||''))){
          const channel=next.channel+'|'+next.layout,prev=last.get(channel);
          last.set(channel,next);
          if(!prev||prev.content_sha256===next.content_sha256)continue;
          const a=priorPlan(prev),b=priorPlan(next);
          if(a&&b)changes.push(rowDelta(a,b,prev.output_id,next.output_id));
          else changes.push({before_output_id:prev.output_id,after_output_id:next.output_id,unavailable:'比較元の記録なし'});
        }
        return changes;
      }
      function changeRecords(l){
        const outputs=allOutputs(l);
        return outputs.filter(o=>o.current===false).map(o=>{
          const plan=priorPlan(o),after=outputs.find(n=>n.current&&n.layout===o.layout&&n.channel===o.channel&&inScope(n));
          if(!plan)return {before_output_id:o.output_id,after_output_id:after?.output_id||null,unavailable:'比較元の記録なし'};
          return rowDelta(plan,changePlan(sourceFor(o.layout)),o.output_id,after?.output_id||null);
        });
      }
      function stationaryRows(from){
        // Find a longest increasing subsequence of surviving rows. Inserts and removals
        // shift positions but only rows outside this subsequence actually need a move.
        const tails=[],links=[],stationary=new Set();
        from.forEach((pos,i)=>{
          if(pos==null)return;
          let lo=0,hi=tails.length;
          while(lo<hi){const mid=(lo+hi)>>1;if(from[tails[mid]]<pos)lo=mid+1;else hi=mid;}
          links[i]=tails[lo-1];tails[lo]=i;
        });
        for(let i=tails.at(-1);i!=null;i=links[i])stationary.add(i);
        return stationary;
      }
      function comparePlans(a,b){
        const diffs=[];
        for(const [k,label] of Object.entries({name:'公演名',artist:'名義',date:'公演日',venue:'会場',rev:'改訂',slot:'持ち時間',
          cols:'配布列',size:'文字サイズ',balance:'改ページ',counts:'内訳表示',id:'公演ID表示',mono:'白黒印刷',status:'保存・照合状態',purpose:'ファイル用途',warning:'配布警告'})){
          if(a[k]===b[k])continue;
          const display=x=>k==='purpose'?(uses[x]||'未記録'):k==='warning'?(x||'なし'):k==='size'?(x==='auto'?'自動調整':x+'pt'):k==='slot'?formatSec(x):k==='balance'?(x==='balanced'?'均等':'上詰め'):
            typeof x==='boolean'?(x?'あり':'なし'):x;
          diffs.push(label+'　'+(display(a[k])||'未設定')+' → '+(display(b[k])||'未設定'));
        }
        if(a.rows.length!==b.rows.length)diffs.push('行数 '+a.rows.length+' → '+b.rows.length);
        const titles=['区分','素材・曲ID','曲名・内容','演奏時間','Track','きっかけ','音響指示','照明指示'];
        const valid=p=>Array.isArray(p.ids)&&p.ids.length===p.rows.length&&p.ids.every(Boolean)&&new Set(p.ids).size===p.ids.length;
        // Old receipts have no row IDs. Never infer a deletion or a move from a shifted index.
        const stable=valid(a)&&valid(b);
        const label=r=>[r[0],r[2]!==r[0]?r[2]:'',formatSec(r[3])].filter(Boolean).join(' ');
        const prevIndex=new Map((stable?a.ids:[]).map((id,i)=>[id,i]));
        if(!stable&&(a.rows.length!==b.rows.length||b.rows.some((r,i)=>JSON.stringify(r.slice(0,3))!==JSON.stringify(a.rows[i].slice(0,3)))))
          return [...diffs,'旧記録に行IDがないため追加・削除・移動を区別できません。曲順を確認してください。'];
        const from=b.rows.map((_,i)=>stable?prevIndex.get(b.ids[i]):i);
        const kept=new Set(from);
        const stationary=stationaryRows(from);
        a.rows.forEach((r,i)=>{if(!kept.has(i))diffs.push((i+1)+'行目 削除　'+label(r));});
        b.rows.forEach((row,i)=>{
          const line=(i+1)+'行目 ',prev=a.rows[from[i]];
          if(!prev){diffs.push(line+'追加　'+label(row));return;}
          if(!stationary.has(i))diffs.push(line+'曲順・位置を変更（元の'+(from[i]+1)+'行目） '+label(row));
          row.forEach((x,j)=>{
            if((x??'')===(prev[j]??''))return;
            const display=v=>j===3?formatSec(v):v||'未設定';
            diffs.push(line+(j===3&&row[0]==='MC'?'MC時間':titles[j])+' '+display(prev[j])+' → '+display(x));
          });
        });
        if(diffs.length){
          const sum=p=>p.rows.reduce((n,r)=>n+Number(r[3]),0);
          const time=p=>formatSec(sum(p))+'（'+(p.slot<sum(p)?'超過 ':'余裕 ')+formatSec(Math.abs(p.slot-sum(p)))+'）';
          if(Number.isFinite(a.slot)&&Number.isFinite(b.slot)&&(sum(a)!==sum(b)||a.slot!==b.slot))
            diffs.push('合計　'+time(a)+' → '+time(b));
        }
        return diffs.length?diffs:['公演情報または出力設定を変更'];
      }
      const digests=new Map();
      function knownDigest(layout){
        const item=digests.get(layout);
        return item?.source===sourceFor(layout)?item.hash:null;
      }
      async function planDigest(layout){
        const source=sourceFor(layout);
        if(digests.get(layout)?.source!==source){
          const item={source};
          item.promise=fingerprint([[[source]]]).then(hash=>item.hash=hash);
          digests.set(layout,item);
        }
        return digests.get(layout).promise;
      }
      async function refreshDigests(){
        const list=allOutputs(deliveryReport());
        await Promise.all([...new Set(list.map(o=>o.layout))].map(planDigest));
      }
      const isCurrent=(o,hash)=>hash?o.content_sha256===hash:null;
      function fileState(o,history){
        const last=history.find(c=>c.output_id===o.output_id&&c.method!=='sha256');
        if(history.some(c=>c.output_id===o.output_id&&rejectedCheck(c)&&!c.resolved_at))return '不一致';
        if(last&&rejectedCheck(last))return '不一致';
        if(o.preview_only)return o.current===false?'作成のみ（旧版）':'作成のみ';
        if(o.current===false)return o.members?'旧版のZIPです':'旧版のPDFです';
        if(o.current==null)return '判定中';
        return last?'最新版と一致':'再読込未確認';
      }
      function appendCheck(history,check){
        if(check.method!=='sha256'&&check.byte_match&&!check.name_issue&&check.output_id){
          for(const old of history)if(old.output_id===check.output_id&&rejectedCheck(old)&&!old.resolved_at)
            Object.assign(old,{resolved_at:check.checked_at,resolved_by:check.check_id});
        }
        history.unshift(check);
      }
      function fileTotals(outputs,history){
        const targets=outputs.filter(inScope),active=targets.filter(o=>o.current!==false);
        const verified=active.filter(o=>o.current===true&&o.state==='最新版と一致').length;
        const obsolete=targets.filter(o=>o.current===false);
        const channel=o=>o.layout+'|'+(o.channel||'');
        const missing=obsolete.filter(o=>!active.some(n=>channel(n)===channel(o)));
        return {total:outputs.length,historical:outputs.filter(o=>o.superseded_by).length,preview:outputs.filter(o=>o.preview_only).length,current:active.filter(o=>o.current===true).length,pending:active.filter(o=>o.current==null).length,
          unresolved:history.filter(c=>rejectedCheck(c)&&!c.resolved_at).length,
          resolved:history.filter(c=>c.resolved_at&&!c.resolution).length,excluded:history.filter(c=>c.resolution).length,
          old:obsolete.length,outdated:new Set(missing.map(channel)).size,unverified:active.length-verified,verified};
      }
      function dispatchInfo(ledger){
        const review=releaseReview(ledger);
        const list=allOutputs(ledger).filter(o=>inScope(o)&&o.current===true&&!o.members);
        const count=a=>list.filter(o=>o.actions?.some(x=>x.action.startsWith(a))).length;
        return {kind:review.kind,mode:review.mode,phase:ledger.phase,verification_id:ledger.verification_id,
          reasons:[...new Set([...stopReasons(review,ledger.summary),...(review.issues||[])])],
          approved:count('共有を承認'),shared:count('共有操作完了'),received:list.filter(o=>o.received_at).length};
      }
      function deliveryExport(ledger){
        const clean=o=>({...o,differences:o.differences.map(t=>{
          if(t.startsWith('保存・照合状態')||t.startsWith('ファイル用途')||t.startsWith('配布警告'))return t;
          if(/^\d+行目/.test(t))return t.split(' ').slice(0,2).join(' ');
          return t.includes(' → ')?t.split('　')[0]+'を変更':t;
        }),members:o.members?.map(clean)});
        return {...ledger,channels:verificationChannels(ledger),output_history:outputHistory(ledger),changes:changeRecords(ledger),dispatch:dispatchInfo(ledger),levels:fileLevels(ledger),outputs:ledger.outputs.map(clean),exported_at:nowISO(),finalized:!!ledger.final_verification_id,
          file_checks:allOutputs(ledger).map(o=>({output_id:o.output_id,channel:o.channel,state:o.state,
            generation_verification_id:o.generation_verification_id,checked_verification_id:o.checked_verification_id,
            final_verification_id:ledger.final_verification_id,file_checked_at:o.file_checked_at,created_filename:o.filename,
            read_filename:o.read_filename,filename_changed:o.filename_changed,hash_origin:hashSource(ledger,o),external_match:externalMatch(ledger,o),generated_verified:!!o.generated_verified}))};
      }
      function releaseWarnings(summary,backupOK,conflicted,risks){
        return [...(conflicted?['競合・未同期または未照合']:[]),...(!backupOK?['退避を確認']:[]),...risks,
          ...(summary.unresolved?['不一致未解決 '+summary.unresolved+'件']:[]),
          ...(summary.outdated?['旧版のまま '+summary.outdated+'件']:[]),
          ...(summary.unverified?['ファイル再読込未確認 '+summary.unverified+'件']:[])];
      }
      function releaseReview(l){
        const ev=getCurrentEvent(),s=l.summary;
        if(!ev)return {text:'公演を選択してください。',risk:true};
        const ready=proofReady()&&latestSafety?.verification_id===currentProof()?.verification_id?latestSafety:null;
        const {summary,info,notes}=deliverySummary(ev);
        const issues=releaseWarnings(s,ready?.backup.matches,conflict||externalChange||draftWriteFailed||!!currentRisk()||!proofReady(),notes);
        if(ready)for(const check of ready.checks)if(!check.ok&&!['競合','下書き','完全照合','最終退避'].includes(check.item))issues.push(check.item+'を確認');
        const files=allOutputs(l).filter(inScope);
        const test=outputPolicy().test;
        const unsafe=!!(draftWriteFailed||externalChange||conflict||state.sheet?.dirty||state.sheet?.pendingCheck);
        const commonReview=!state.sheet||sheetProfile(state.sheet.id).purpose!=='production'||!ready?.backup.matches||!proofReady()||notes.length>0||ready?.checks.some(c=>!c.ok);
        const stop=!!(s.unresolved||s.outdated||unsafe);
        if(!state.sheet||sheetProfile(state.sheet.id).purpose!=='production')issues.push('本番共有には本番用シートが必要です');
        const kind=stop?'stop':test?'test':issues.length||!files.length?'review':'ready';
        const mode=test?'テスト用・本番利用不可':state.sheet?'シート連携':'端末版';
        const text=[summary,mode+' ／ バックアップ　'+(ready?.backup.reason||'未確認'),info,issues.join(' ／ '),
          '作成のみ '+s.preview+'件 ／ CHECK確認用 '+(l.inspections||[]).length+'件（配布確認の対象外）',
          '最新版 '+s.current+'件 ／ 一致 '+s.verified+'件 ／ 未確認 '+s.unverified+'件'+(s.pending?'（判定中 '+s.pending+'件を含む）':''),
          ...(s.outdated?['旧版が残る配布先をすべて作成してから保存してください。']:[]),
          '旧版履歴 '+s.old+'件 ／ 解決済み '+s.resolved+'件 ／ 対象外 '+s.excluded+'件',
          ...[...new Set(files.filter(o=>o.current===false).flatMap(o=>o.differences))].slice(0,4).map(t=>'旧版の理由　'+t)].filter(Boolean).join('\n');
        return {risk:kind!=='ready',kind,mode,text,stop,test,unsafe,commonReview,issues};
      }
      function paintRoles(files,review){
        const options=[...$('pdf-recipient').options].filter(opt=>opt.value!=='custom'||files.some(o=>o.layout==='custom'));
        const labels={ready:'配布準備完了',review:'要確認',stop:'配布停止',test:'テスト用'};
        $('dispatch-status').textContent=labels[review.kind];
        $('dispatch-status').dataset.kind=review.kind;
        $('dispatch-mode').textContent=review.mode;
        $('dispatch-mode').hidden=!review.test;
        const cards=options.map(opt=>[opt.value,opt.textContent]).concat([['zip','配布先別4種 ZIP']]);
        $('dispatch-roles').replaceChildren(...cards.map(([layout,role])=>{
          const box=document.createElement('section'),title=document.createElement('b');
          const group=files.filter(o=>inScope(o)&&o.layout===layout),current=group.filter(o=>o.current!==false);
          const ok=current.filter(o=>o.state==='最新版と一致').length;
          const staleChannel=group.some(o=>o.current===false&&!current.some(n=>o.channel===n.channel));
          const status=review.unsafe||group.some(o=>o.state==='不一致')||staleChannel?'stop':
            !group.length||ok!==current.length?'review':review.test?'test':review.kind==='stop'?'stop':review.commonReview||review.kind!=='ready'?'review':'ready';
          box.dataset.kind=status;
          title.textContent=role+'　'+(!group.length?files.some(o=>o.layout===layout)?'作成のみ':'未作成':labels[status]);
          box.append(title);
          for(const o of current)box.append('\n'+o.channel+' '+o.output_id.slice(0,8)+'　'+o.state+
            (o.actions?.some(a=>a.action==='ダウンロード要求')?'（保存要求済み）':''));
          if(staleChannel)box.append('\n旧版だけの出力があります。作り直してください。');
          for(const o of current)if(o.actions?.some(a=>a.action.startsWith('共有操作完了')))
            box.append('\n'+o.output_id.slice(0,8)+' '+(o.received_at?'受信確認済み（手動）':'共有操作完了・受信未確認'));
          if(current[0]?.columns.length)box.append('\n'+current[0].columns.join('・'));
          return box;
        }));
      }
      function renderDifferences(files){
        const list=$('dispatch-diff'),old=files.filter(o=>o.current===false);
        list.replaceChildren();
        if(!old.length)list.textContent='旧版はありません。';
        for(const o of old){
          const newer=files.find(n=>n.current===true&&n.layout===o.layout&&n.channel===o.channel);
          const card=document.createElement('section'),title=document.createElement('strong');
          title.textContent=o.role+'（'+o.channel+' '+o.output_id.slice(0,8)+'） ／ '+(newer?'作成済み '+newer.output_id.slice(0,8):'再作成が必要');
          card.append(title,'\n'+o.differences.join('\n'));
          list.append(card);
        }
      }
      let onlyMismatch=false,pendingOnly=false,lastLedgerKey='';
      $('pending-only').onclick=()=>{pendingOnly=!pendingOnly;onlyMismatch=false;showLedger();};
      function lastHash(l,o){
        return l.history.find(c=>c.output_id===o.output_id&&c.method==='sha256');
      }
      function hashSource(l,o){
        const c=lastHash(l,o);
        return c?.hash_match?c.origin||'unspecified':null;
      }
      function hashLabel(o){
        return ({external:'外部照合一致（自己申告）',simulation:'模擬一致',unspecified:'取得方法不明の一致'})[o]||'';
      }
      function externalMatch(l,o){
        return hashSource(l,o)==='external';
      }
      function fileLevels(l){
        const list=allOutputs(l).filter(o=>inScope(o)&&o.current===true);
        return {current:list.length,generated:list.filter(o=>o.generated_verified).length,
          simulation:list.filter(o=>hashSource(l,o)==='simulation').length,
          unspecified:list.filter(o=>hashSource(l,o)==='unspecified').length,
          external:list.filter(o=>externalMatch(l,o)).length,actual:list.filter(o=>o.state==='最新版と一致').length};
      }
      // Only file reads count here. Previews, inspection copies and hash declarations stay separate.
      let postponedFiles='';
      function quickFiles(ledger){
        const stats=ledger.summary,dispatch=dispatchInfo(ledger);
        const active=allOutputs(ledger).filter(o=>inScope(o)&&o.current!==false);
        const generated=active.filter(o=>o.generated_verified).length;
        const key=JSON.stringify(active.map(o=>o.output_id));
        const deferred=key===postponedFiles&&!stats.unresolved;
        const root=$('quick-files');
        root.hidden=!active.length&&!stats.unresolved&&!stats.outdated;
        root.dataset.warn=String(!!(stats.unresolved||stats.outdated));
        $('quick-title').textContent=stats.unresolved?'ファイルに不一致があります':stats.outdated?'旧版があります。再作成してください。':
          stats.pending?'最新版を判定中です':stats.unverified?'配布用ファイルを作成しました':'保存ファイルの内容が一致しました';
        const counts='今回 '+stats.current+'件　同内容の履歴 '+stats.historical+'件　生成時の検証 '+generated+' / '+active.length+'件　保存後の一致 '+stats.verified+' / '+active.length+'件';
        const stage='共有承認 '+dispatch.approved+'件　共有操作完了 '+dispatch.shared+'件　受信確認 '+dispatch.received+'件';
        const tip=stats.unresolved?'「配布ファイル一括確認・出力記録」で不一致の対象を確認してください。':
          stats.unverified?'保存したファイルを選択してください。配布ZIPは中の4種類も照合します。':'';
        const roots=ledger.outputs.filter(o=>active.includes(o));
        const titles=roots.map(o=>{
          const files=[o,...(o.members||[])];
          const n=files.filter(m=>m.state==='最新版と一致').length;
          return (o.members?'配布先別ZIP（中の4種を含む）':o.role+'PDF')+'　'+
            (files.some(m=>m.state==='不一致')?'不一致':n===files.length?'✓ 照合済み':n?n+' / '+files.length+'件一致':'保存後は未確認');
        });
        const next=stats.unresolved||stats.outdated?tip:stats.unverified?
          (deferred?'未確認のまま保留中です。':'ダウンロードの完了は自動判定できません。保存した'+
          (roots.some(o=>o.members)?roots.some(o=>!o.members)?'単体PDFと元のZIP':'元のZIP':'PDF')+'を選択してください。'):'';
        $('quick-note').textContent=[...titles.slice(0,3),titles.length>3?'ほか '+(titles.length-3)+'件':'',next,
          counts+'　不一致未解決 '+stats.unresolved+'件',
          document.body.hasAttribute('data-advanced')?stage:''].filter(Boolean).join('\n');
        if($('quick-original'))$('quick-original').textContent=stats.unverified?
          '未確認の原本　'+roots.filter(o=>[o,...(o.members||[])].some(m=>m.state!=='最新版と一致')).map(o=>o.filename).join(' ／ ')+
          '。提出ZIP内の原本確認と、端末に保存したファイルの照合は別です。':'';
        $('quick-pick').hidden=!active.length;
        $('quick-pick').textContent=!stats.unverified&&!stats.unresolved?'もう一度確認する':deferred?'保存ファイルを確認する':'保存したPDF・ZIPをまとめて確認';
        $('quick-pick').disabled=readingDelivery;
        $('quick-pick').classList.toggle('primary',!!stats.unverified&&!deferred);
        $('quick-later').hidden=deferred||!stats.unverified||!!stats.unresolved;
        $('quick-later').onclick=()=>{postponedFiles=key;showLedger();};
        const labels=active.map(o=>o.channel+' '+o.role+'　'+(o.state==='最新版と一致'?'✓ 一致':o.state));
        $('quick-breakdown').hidden=deferred;
        $('quick-items').replaceChildren(...labels.map(label=>{
          const item=document.createElement('li');item.textContent=label;return item;
        }));
        $('report-pick').disabled=!active.length||readingDelivery;
        const requests=roots.filter(o=>o.actions?.some(a=>a.action==='ダウンロード要求')).length;
        const methods=active.filter(o=>o.state==='最新版と一致').map(o=>{
          const c=ledger.history.find(c=>c.output_id===o.output_id&&c.method!=='sha256');
          return c?.via||c?.method;
        });
        const auto=methods.filter(m=>m==='saved_file').length;
        $('readback-hint').textContent=readbackHint();
        renderChannels(ledger);
        $('readback-totals').textContent='保存先からの一致 '+methods.length+' / '+active.length+'件　自動 '+auto+'件・ファイル選択など '+(methods.length-auto)+'件';
        $('readback-guide').hidden=!active.length;
        $('report-files-info').textContent=[active.length?counts:'現在の配布対象はありません。',
          'ダウンロード要求 '+requests+'ファイル ／ 外部照合一致（自己申告） '+fileLevels(ledger).external+'件 ／ PWA実再読込一致 '+stats.verified+'件',
          ...labels,
          '旧版 '+stats.old+'件　未解決 '+stats.unresolved+'件',stage,dispatch.mode].filter(Boolean).join('\n');
      }
      function readbackHint(){
        if(!directAvailable)return '自動確認はこの環境で非対応です。ダウンロード後に共通PDFと配布ZIPをまとめて選択してください。';
        if(directDenied)return '保存先を指定できませんでした。通常ダウンロード後に2点を選びます。選択できない場合は外部照合が使えます。';
        return '配布表のPDFプレビューか4種ZIPから「保存・自動確認」を選びます。通常ダウンロード後は2点を選びます。';
      }
      $('external-open').onclick=()=>{
        $('report-ledger').click();$('external-tools').open=true;
        $('hash-origin').scrollIntoView({block:'center'});$('hash-origin').focus();
      };
      $('verify-package').onclick=()=>{selectReportTab('output');$('submit-check').focus();};
      function pickSavedFiles(){
        if(readingDelivery)return;
        postponedFiles='';
        $('delivery-target').value='';
        $('delivery-input').click();
      }
      $('quick-pick').onclick=$('report-pick').onclick=pickSavedFiles;
      $('report-ledger').onclick=()=>{
        $('final-dialog').close();
        document.querySelector('[data-tab="handout"]').click();
        $('distribution-open').click();
      };
      function showLedger(){
        const l=deliveryReport(),last=l.comparison,rows=allOutputs(l),target=$('delivery-target'),old=target.value;
        $('archive-log').textContent=(l.archive_reads||[]).map(r=>jst(r.at)+'　検証 '+r.verification_id.slice(0,8)+'　'+(r.ok?r.count+'件一致':'照合失敗')).join('\n')||'保存した検証ZIPの再読込は未確認です。';
        $('inspection-list').textContent=(l.inspections||[]).map(c=>jst(c.requested_at)+'　'+c.filename+'\n'+c.reasons.join(' ／ ')).join('\n\n')||'確認用コピーはありません。';
        if(rows.some(o=>o.current==null)&&getCurrentEvent()&&crypto.subtle)
          refreshDigests().then(()=>{if(l===deliveryReport()&&allOutputs(l).every(o=>o.current!=null)){showLedger();refreshVerdict();}}).catch(()=>{});
        if(lastLedgerKey!==ledgerKey()+'|'+l.verification_id){
          for(const id of ['batch-hashes','digest-input'])$(id).value='';
          for(const id of ['batch-result','digest-result','file-evidence'])$(id).textContent='';
          resetOrigin();lastLedgerKey=ledgerKey()+'|'+l.verification_id;
        }
        quickFiles(l);
        const review=releaseReview(l);
        repairs=repairs.filter(job=>job.live()&&job.o.current&&l.history.some(c=>c.output_id===job.o.output_id&&c.name_issue&&!c.resolved_at));
        if(!repairs.includes(repairFile))repairFile=repairs[0]||null;
        $('repair-select').replaceChildren(...repairs.map(j=>new Option(j.o.filename,j.o.output_id)));
        $('repair-select').hidden=repairs.length<2;
        if(repairFile)$('repair-select').value=repairFile.o.output_id;
        $('repair-hint').textContent=repairFile?'正しい保存名　'+repairFile.o.filename+'　保存後は必ず再選択してください。':'';
        $('fix-filename').hidden=!(repairFile?.live()&&repairFile.o.current&&l.history.some(c=>c.output_id===repairFile.o.output_id&&c.name_issue&&!c.resolved_at));
        if(review.kind)paintRoles(rows,review);
        else{$('dispatch-status').textContent='';$('dispatch-mode').hidden=true;$('dispatch-roles').replaceChildren();}
        $('distribution-check').textContent=review.text;
        $('distribution-check').dataset.risk=String(review.risk);
        renderDifferences(rows);
        const mismatches=rows.filter(o=>o.state==='不一致');
        if(!mismatches.length)onlyMismatch=false;
        const visible=onlyMismatch?mismatches:pendingOnly?rows.filter(o=>o.state==='不一致'||inScope(o)&&o.current!==false&&o.state!=='最新版と一致'):rows;
        $('pending-only').setAttribute('aria-pressed',String(pendingOnly));
        $('pending-only').textContent=pendingOnly?'全出力を表示':'未確認のみ表示';
        const active=rows.filter(o=>inScope(o)&&o.current===true&&(!pendingOnly||o.state!=='最新版と一致')),levels=fileLevels(l);
        const stats=l.summary;
        showEditions(l,rows);
        $('target-stats').textContent='出力累計 '+stats.total+'件　今回 '+stats.current+'件　同内容の履歴 '+stats.historical+'件\n配布確認対象　'+stats.verified+' / '+(stats.current+stats.pending)+'件一致　未確認 '+stats.unverified+'件　不一致未解決 '+stats.unresolved+'件'+
          '\n作成のみ '+stats.preview+'件　CHECK確認用 '+(l.inspections||[]).length+'件　旧版履歴 '+stats.old+'件'+
          '\n'+(stats.unresolved?'不一致の内容と元の名前を確認し、正しいファイルを再選択してください。':
            stats.unverified?'未確認のPDF・ZIPをまとめて選択してください。ZIP内の4種も照合します。':
            stats.current?'現在の配布対象は照合済みです。共有・受信の記録は別に確認してください。':'配布確認対象はありません。');
        $('file-levels').textContent='最新版 '+levels.current+'件　生成内容一致 '+levels.generated+'件 ／ 模擬一致 '+levels.simulation+'件 ／ 取得方法不明 '+levels.unspecified+'件 ／ 外部照合一致（自己申告） '+levels.external+
          '件 ／ 実ファイル一致 '+levels.actual+'件（重複あり）\n'+active.map(o=>o.output_id.slice(0,8)+' '+o.channel+' '+o.role+'　'+
          (o.state==='不一致'?'不一致':o.state==='最新版と一致'?'実ファイル一致':hashSource(l,o)?hashLabel(hashSource(l,o))+'・実ファイル未確認':'実ファイル未確認')).join('\n');
        const picker=$('receipt-target'),selected=picker.value,targets=rows.filter(o=>inScope(o)&&o.current===true&&!o.members);
        picker.replaceChildren(...targets.map(o=>new Option(o.channel+' '+o.role+' '+o.output_id.slice(0,8),o.output_id)));
        if(targets.some(o=>o.output_id===selected))picker.value=selected;
        refreshReceipt();
        $('mismatch-only').hidden=!mismatches.length;
        $('mismatch-only').textContent=onlyMismatch?'全件を表示':'未解決だけ再確認（'+mismatches.length+'件）';
        const label=o=>o.channel+' '+o.role+' '+o.output_id.slice(0,8)+' '+o.state;
        const outstanding=rows.filter(o=>o.state==='不一致'||inScope(o)&&o.current!==false&&o.state!=='最新版と一致');
        $('delivery-pending').textContent=[outstanding.length?'未確認・不一致のファイル':'未確認・不一致の出力なし',...outstanding.map(o=>label(o)+'　'+o.filename+(o.parent_output_id?'（元のZIPでも照合可）':''))].join('\n')+
          '\n検証時点　'+({final:'最終確認後',after_save:'保存直後・最終確認前',initial:'照合時・最終確認前',unverified:'未照合'})[l.phase];
        target.replaceChildren(new Option('自動判別（複数可）',''),...visible.map(o=>new Option(label(o),o.output_id)));
        if(visible.some(o=>o.output_id===old))target.value=old;
        else if(onlyMismatch)target.value=visible[0].output_id;
        const unknown=l.history.find(c=>!c.output_id&&rejectedCheck(c)&&!c.resolved_at);
        $('exclude-file').hidden=!unknown;
        $('exclude-file').onclick=async()=>{
          if(!unknown||!await ask('未登録ファイルを対象外にしますか？',jst(unknown.checked_at)+' に選択した未登録ファイルです。',
             '誤って選んだ場合だけ対象外にしてください。履歴は残り、一致扱いにはなりません。','対象外にする')||l!==deliveryReport())return;
          unknown.resolved_at=nowISO();unknown.resolution='誤選択・利用者が対象外と指定';persistLedger();
        };
        $('delivery-list').textContent=visible.map(o=>jst(o.requested_at||o.created_at)+'　'+o.action+'　'+o.filename+
          '\n'+o.role+'　'+(o.members?o.members.map(m=>m.size_pt).join('/') :o.size_pt)+'pt　'+o.pages+'ページ　'+o.bytes+' B　'+o.state+
          (o.read_filename?'\n再読込名　'+o.read_filename+(o.filename_changed?'（名前変更あり）':''):'')+
          (o.differences.length?'\n旧版の理由　'+o.differences.join(' ／ '):'')+
          (o.superseded_by?'\n同内容の履歴 → 今回 '+o.superseded_by.slice(0,8):'')+'\nSHA-256 '+o.sha256).concat(l.history.filter(c=>(!pendingOnly||visible.some(o=>o.output_id===c.output_id))&&(!onlyMismatch||rejectedCheck(c)&&!c.resolved_at)).map(c=>jst(c.checked_at)+'　'+(c.output_id?.slice(0,8)||'未登録')+'　'+c.message+
            (c.resolved_at?' → '+(c.resolution||'解決済み')+' '+jst(c.resolved_at):''))).join('\n\n')||'配布記録はありません。';
        $('delivery-result').textContent=(last?.message?'前回の照合時点\n'+last.message+'\n':'')+
          '未解決 '+l.summary.unresolved+'件 ／ 解決済み '+l.summary.resolved+'件 ／ 旧版 '+l.summary.old+'件。受信状況は「照合済みPDFの共有・受信記録」で個別に確認してください。';
        $('delivery-result').dataset.risk=String(!!(l.summary.unresolved||l.summary.outdated));
        $('delivery-verification').textContent=[
          '保存直後　'+(l.after_save_verification_id||'未取得'),
          '直近の出力時　'+(l.generation_verification_id||'未照合'),
          '最終確認　'+(l.final_verification_id||'未実施'),
          ...rows.map(o=>o.output_id.slice(0,8)+'　作成 '+(o.verification_id||'未照合')+' ／ ファイル照合 '+
            (o.file_checked_at?jst(o.file_checked_at)+'　'+(o.checked_verification_id||'シート未照合'):'未実施'))
        ].join('\n');
        $('delivery-export').disabled=$('match-batch').disabled=$('match-delivery').disabled=!rows.length;
      }
      $('mismatch-only').onclick=()=>{pendingOnly=false;onlyMismatch=!onlyMismatch;$('delivery-target').value='';showLedger();};
      $('distribution-open').onclick=()=>{$('actual-files').open=true;$('actual-files').scrollIntoView({block:'center'});};
      $('distribution-refresh').onclick=async()=>{await renderSafety();await refreshDigests();showLedger();};
      function persistLedger(){
        showLedger();
        try{sessionStorage.setItem(ledgerKey(),JSON.stringify(deliveryReport()));}
        catch{$('delivery-result').textContent+='　このタブの再読み込み前に配布記録を保存してください。';}
        refreshVerdict();
      }
      // Hash the same UTF-8 representation as jsonFile without reading a
      // transient Blob while WebKit is unloading the practice screen.
      function jsonHash(value){
        return byteHash(new TextEncoder().encode(JSON.stringify(value,null,2)));
      }
      async function fileHash(file){
        return byteHash(await file.arrayBuffer());
      }
      async function byteHash(bytes){
        const hash=await crypto.subtle.digest('SHA-256',bytes);
        return [...new Uint8Array(hash)].map(n=>n.toString(16).padStart(2,'0')).join('');
      }
      function actualSize(report){
        const pt=report.size_pt;
        if(!Number.isFinite(pt)||pt<=0)throw Error('PDF文字サイズを確認できません。');
        return pt;
      }
      async function identify(file,report,pages,members){
        const scope=deviceScope(),output_id=members?crypto.randomUUID():report.output_id,layout=members?'zip':report.layout;
        const filename=file.name.replace(/(\.\w+)$/,'_'+output_id.slice(0,8)+'$1');
        const output=markFile(new File([file],filename,{type:file.type}),deliveryFiles.get(file));
        const [sha256,content_sha256]=await Promise.all([fileHash(output),planDigest(layout)]);
        const receipt={...scope,output_id,created_at:nowISO(),filename,layout,policy:outputPolicy(),generated_verified:true,content_sha256,sha256,
          bytes:output.size,pages,size_setting:report.size,size_pt:members?members.map(m=>m.size_pt):actualSize(report),
          columns:members?[]:report.columns.map(c=>c.title),role:members?'配布先別4種':report.role,members,action:members?'ZIP作成':'作成'};
        rememberPlan(layout,content_sha256);
        receipts.set(output,receipt);
        return output;
      }
      function recordDelivery(file,action){
        const receipt=receipts.get(file);
        if(!receipt || receipt.run_id!==deviceScope().run_id || receipt.event_id!==state.selectedEventId)return;
        const ledger=deliveryReport();
        if(state.sheet?.id&&receipt.verification_id&&!receipt.inspection&&
          ['ダウンロード要求','保存先を指定して保存'].includes(action)&&(receipt.members||receipt.role==='スタッフ共通'))
          keepOriginal(receipt,file);
        const previous=ledger.outputs.find(o=>o.output_id===receipt.output_id);
        if(previous&&action==='作成')return;
        const requested_at=nowISO(),actions=[...(previous?.actions||[]),{action,at:requested_at}];
        // Keep previews for audit even if later superseded or used for CHECK.
        ledger.outputs=ledger.outputs.filter(o=>o!==previous);
        const item={...receipt,action,requested_at,actions,receipt_device:action.startsWith('共有操作完了')?null:previous?.receipt_device,received_at:action.startsWith('共有操作完了')?null:previous?.received_at};
        for(const o of ledger.outputs)if(o.members)o.members=o.members.map(m=>m.output_id===item.output_id?item:m);
        ledger.outputs.unshift(item);
        persistLedger();
      }
      $('delivery-export').onclick=async()=>{await refreshDigests();downloadReport(deliveryExport(deliveryReport()),'delivery-files');};
      $('match-delivery').onclick=()=>$('delivery-input').click();
      $('delivery-target').onchange=()=>{$('digest-result').textContent='';$('digest-input').value='';};
      function filenameIssue(o,name,named){
        if(!o||name===o.filename)return '';
        const reasons=[];
        const role=name.match(/(音響スタッフ用|照明スタッフ用|スタッフ共通|アーティスト用|個別設定|配布先別4種)(?:_|\.|$)/)?.[1];
        const id=name.match(/_([0-9a-f]{8})(?: ?\(\d+\))?\.(?:pdf|zip)$/i)?.[1];
        if(role&&o.role&&role!==o.role||named&&named.layout!==o.layout)reasons.push('配布先不一致');
        if(named&&named.output_id!==o.output_id||id&&!o.output_id.startsWith(id.toLowerCase()))reasons.push('出力ID不一致');
        const prefix=n=>n.match(/^(?:CHECK_|TEST_|DRAFT_)+/i)?.[0]||'';
        if(prefix(name)!==prefix(o.filename))reasons.push('用途表示不一致');
        if(/\.(zip|pdf)$/i.test(name)&&name.split('.').pop().toLowerCase()!==o.filename.split('.').pop().toLowerCase())reasons.push('ファイル形式不一致');
        return reasons.join('・');
      }
      function rejectedCheck(c){return c.byte_match===false||!!c.name_issue;}
      function compareFile(outputs,target,hash,file){
        const same=o=>o.bytes===file.size&&o.sha256===hash;
        const candidates=outputs.filter(same);
        const named=outputs.find(o=>o.filename===file.name);
        const o=target?outputs.find(o=>o.output_id===target):candidates.length===1?candidates[0]:named;
        const byte_match=!!o&&same(o),name_issue=byte_match?filenameIssue(o,file.name,named):'';
        const matched=byte_match&&!name_issue&&o.current===true;
        const message=name_issue?name_issue+'。内容は'+(o.current===false?'旧版の':'')+(o.role||'')+' '+o.output_id.slice(0,8)+'。元の名前で再照合してください。':!hash?'読込失敗・不一致':!byte_match?(candidates.length>1&&!o?'同じ内容の出力が複数あります。照合対象を指定してください。':'登録されていないファイル／不一致'):
          '作成時のファイルと一致 ／ '+(matched?'最新版と一致':o.current==null?'現在の内容は未確認':o.members?'旧版のZIPです':'旧版のPDFです')+
          (o.filename!==file.name?'（ファイル名変更あり）':'');
        return {check_id:crypto.randomUUID(),checked_at:nowISO(),matched,byte_match,name_issue,current:o?.current,output_id:o?.output_id,
          verification_id:o?.verification_id,created_filename:o?.filename||null,read_filename:o?file.name:null,filename_matches:o?.filename===file.name,message};
      }
      function saveComparisons(ledger,checks){
        const scope=deviceScope();
        for(const check of checks){
          check.checked_verification_id=scope.verification_id;
          appendCheck(ledger.history,check);
        }
        ledger.comparison={checked_at:nowISO(),matched:checks.every(c=>c.matched),checks,
          message:checks.map((c,i)=>(i+1)+'件目　'+c.message).join('\n')};
        persistLedger();
      }
      function resetOrigin(){
        $('hash-origin').value='simulation';$('hash-tool-label').hidden=true;$('hash-tool').value='';
      }
      $('hash-origin').onchange=()=>{$('hash-tool-label').hidden=$('hash-origin').value!=='external';};
      function markOrigin(checks){
        const external=$('hash-origin').value==='external';
        const tool=external?$('hash-tool').value.trim():'画面表示値';
        if(!tool)throw Error('独立計算に使用したツール名を入力してください。');
        for(const c of checks){
          c.origin=external?'external':'simulation';c.tool=tool;
          c.message=(external?'独立計算（自己申告）':'模擬照合')+'　'+c.message;
          if(!external&&!c.hash_match){c.byte_match=null;c.message='模擬照合　不一致（実ファイルの判定に影響しません）';}
        }
        resetOrigin();
        return external?'外部照合のみ（自己申告）':'模擬照合のみ';
      }
      function digestCheck(o,value){
        const equal=o.sha256===value;
        return {check_id:crypto.randomUUID(),checked_at:nowISO(),output_id:o.output_id,method:'sha256',byte_match:equal?null:false,
          matched:false,hash_match:equal,current:o.current,verification_id:o.verification_id,
          message:'SHA-256補助照合　'+(equal?'ハッシュ一致（実ファイル未読込）':'不一致。実ファイルで再確認してください。')};
      }
      function batchDigests(input,outputs){
        if(input.length>150000)throw Error('入力が長すぎます。');
        const data=JSON.parse(input),items=Array.isArray(data)?data:data?.files;
        if(!Array.isArray(items)||!items.length||items.length>200)throw Error('1〜200件の配列を指定してください。');
        const ids=new Set();
        return items.map((item,i)=>{
          const id=item?.output_id,hash=item?.sha256;
          const rows=outputs.filter(o=>typeof id==='string'&&(id===o.output_id||id.length===8&&o.output_id.startsWith(id)));
          if(rows.length!==1||ids.has(rows[0].output_id)||typeof hash!=='string'||!/^[a-f0-9]{64}$/i.test(hash))
            throw Error((i+1)+'件目の出力ID・重複・SHA-256を確認してください。');
          ids.add(rows[0].output_id);
          const o=rows[0],check=digestCheck(o,hash.toLowerCase());
          if(item.bytes!=null&&(!Number.isSafeInteger(item.bytes)||item.bytes<1))throw Error((i+1)+'件目のバイト数が正しくありません。');
          if($('hash-origin').value==='external'&&(item.bytes==null||!inScope(o)||!o.current))
            throw Error((i+1)+'件目は今回の対象の出力ID・bytes・sha256が必要です。');
          if(item.bytes!=null&&item.bytes!==o.bytes){
            check.hash_match=false;check.byte_match=false;check.message='ファイルサイズ不一致';
          }
          return {...check,reported_bytes:item.bytes??null,source:'external_json'};
        });
      }
      $('batch-json').onchange=async e=>{
        const file=e.target.files[0],key=ledgerKey();
        e.target.value='';
        if(!file)return;
        const result=$('batch-result');
        $('batch-hashes').value='';
        try{
          if(file.size>150000)throw Error('ファイルが大きすぎます。');
          const text=await file.text();
          if(key!==ledgerKey())return;
          batchDigests(text,allOutputs(deliveryReport()));
          $('batch-hashes').value=text;
          result.textContent='内容を確認し「JSONを一括照合」を押してください。';
        }catch(err){result.textContent=err instanceof SyntaxError?'JSONの形式を確認してください。':err.message;}
      };
      $('batch-compare').onclick=()=>{
        if(readingDelivery)return;
        const box=$('batch-result'),l=deliveryReport();
        try{
          const checks=batchDigests($('batch-hashes').value,allOutputs(l)),label=markOrigin(checks);
          saveComparisons(l,checks);
          $('batch-hashes').value='';
          box.textContent=label+'（実ファイル未読込）\n'+checks.map(c=>c.output_id.slice(0,8)+'　'+(c.hash_match?'一致':'不一致')+(c.current===false?'・旧版':'')).join('\n');
          recordDevice(label,'一致 '+checks.filter(c=>c.hash_match).length+' / '+checks.length);
        }catch(e){box.textContent=e instanceof SyntaxError?'JSONを読み取れません。':e.message;}
      };
      $('digest-check').onclick=()=>{
        if(readingDelivery)return;
        const ledger=deliveryReport(),o=allOutputs(ledger).find(x=>x.output_id===$('delivery-target').value);
        const value=$('digest-input').value.trim().toLowerCase(),result=$('digest-result');
        if(!o||!/^[a-f0-9]{64}$/.test(value)){result.textContent='対象を指定し、64桁のSHA-256を入力してください。';return;}
        const check=digestCheck(o,value);
        try{markOrigin([check]);}catch(e){result.textContent=e.message;return;}
        saveComparisons(ledger,[check]);
        result.textContent=o.output_id.slice(0,8)+'　'+check.message;
        $('digest-input').value='';
        recordDevice(check.origin==='simulation'?'模擬照合':'独立計算（自己申告）',check.hash_match?'一致・実ファイル未読込':'不一致');
      };
      let repairFile=null,readingDelivery=false,repairs=[];
      $('repair-select').onchange=()=>{repairFile=repairs.find(j=>j.o.output_id===$('repair-select').value);showLedger();};
      $('match-batch').onclick=pickSavedFiles;
      $('fix-filename').onclick=async()=>{
        const job=repairFile;
        if(!job||!job.live())return;
        const {file,o}=job;
        if(!await ask('元の名前でコピーを保存しますか？',o.filename,'元ファイルは変更しません。保存後に正しい名前のファイルを選び直してください。','保存し直す'))return;
        if(!job.live()||job!==repairFile||!o.current||readingDelivery||$('fix-filename').hidden)return;
        const ledger=deliveryReport();
        if(ledger.summary.outdated||releaseReview(ledger).unsafe||
           ledger.history.some(c=>rejectedCheck(c)&&!c.resolved_at&&(!c.name_issue||!repairs.some(j=>j.o.output_id===c.output_id)))){
          $('delivery-result').textContent='ほかの不一致や未同期を解消してから、再度選択してください。';return;
        }
        downloadCopy(file,o.filename);
        $('delivery-result').textContent='保存を要求しました。正しい名前のファイルを再選択すると不一致を解消できます。';
      };
      async function compareDeliveries(files,method,exactId){
        if(!files.length||readingDelivery)return;
        const ledger=deliveryReport(),target=files.length>1?'':exactId||$('delivery-target').value,result=$('delivery-result');
        if(!ledger.outputs.length){result.textContent='この公演の配布ファイルを作成してください。';return;}
        if(files.length>1){$('delivery-target').value='';}
        const ev=getCurrentEvent(),context=deliveryToken(ev),verification=deviceScope().verification_id;
        const live=()=>ev===getCurrentEvent()&&context===deliveryToken(ev)&&ledger===deliveryReport()&&deviceScope().verification_id===verification;
        repairFile=null;repairs=[];$('fix-filename').hidden=true;
        readingDelivery=true;result.textContent='ファイルを照合中…';
        $('quick-pick').disabled=$('report-pick').disabled=true;
        $('quick-note').textContent=$('report-files-info').textContent=result.textContent;
        try{
          await refreshDigests();
          if(!live()){showLedger();return;}
          const outputs=allOutputs(ledger),checks=[],members=[],jobs=[];
          for(const file of files){
            const hash=file.size<=64*1024*1024?await fileHash(file).catch(()=>null):null;
            const copy=(ledger.inspections||[]).flatMap(c=>[c,...(c.members||[])]).find(c=>c.sha256===hash);
            if(copy){
              checks.push({check_id:crypto.randomUUID(),checked_at:nowISO(),matched:false,method,byte_match:null,
                inspection_id:copy.output_id,message:'確認用・配布禁止。正式版の一致には含めません。'});
              continue;
            }
            const check={...compareFile(outputs,target,hash,file),method};
            checks.push(check);
            const o=outputs.find(r=>r.output_id===check.output_id);
            if(check.name_issue&&o?.current&&!jobs.some(j=>j.o===o))jobs.push({file,o,live});
            if(!o?.members||!check.byte_match)continue;
            try{
              await loadScript('./pdf.js?release=v51');
              const inner=await window.readStageArchive(file,4);
              if(inner.length!==4||o.members.length!==4)throw Error();
              const subchecks=await Promise.all(inner.map(async (pdf,i)=>{
                const m=o.members[i];
                if(!pdf.name.endsWith('.pdf')||pdf.name!==m.filename)throw Error();
                return {...compareFile(outputs,m.output_id,await fileHash(pdf),pdf),method:'zip_member',via:method,parent_output_id:o.output_id};
              }));
              members.push(...subchecks);
              if(subchecks.some(c=>rejectedCheck(c)))throw Error();
              check.message+=' ／ ZIP内4件を展開・照合';
            }catch{
              check.byte_match=check.matched=false;
              check.message='ZIP内部の照合未完了・不一致。元のZIPを再選択してください。';
            }
          }
          if(!live()){showLedger();showToast('公演または照合状態が変わりました。再選択してください。');return;}
          // Do not let a different file in the same batch silently clear a failed selection.
          repairs=jobs;
          const batch=[...checks,...members];
          saveComparisons(ledger,[...batch.filter(c=>!rejectedCheck(c)),...batch.filter(c=>rejectedCheck(c))]);
          recordDevice('配布ファイル再読込',ledger.comparison.matched?'一致':'要確認',{rows:batch.length});
          return ledger.comparison;
        }catch{result.textContent='照合できませんでした。ファイルと公演を確認してください。';}
        finally{
          readingDelivery=false;
          if(getCurrentEvent())quickFiles(deliveryReport());
          if(result.textContent.startsWith('照合できませんでした。')){
            $('quick-note').textContent=$('report-files-info').textContent=result.textContent;
          }
        }
      }
      $('delivery-input').onchange=e=>{
        const files=Array.from(e.target.files);e.target.value='';
        compareDeliveries(files,'file');
      };
      const drop=$('delivery-drop');
      drop.ondragover=e=>{e.preventDefault();drop.classList.add('drag');};
      drop.ondragleave=()=>drop.classList.remove('drag');
      drop.ondrop=e=>{e.preventDefault();drop.classList.remove('drag');compareDeliveries(Array.from(e.dataTransfer.files),'drop');};

      const deliveryToken=ev=>JSON.stringify([state.sheet?.id,ev.event_id,deliverySnapshot(ev),
        [...document.querySelectorAll('#pdf-tools input,#pdf-tools select')].map(el=>el.type==='checkbox'?el.checked:el.value)]);
      function markFile(file,token) {
        deliveryFiles.set(file,token);
        return file;
      }
      function freshFile(file,feedback){
        const ev=getCurrentEvent();
        const receipt=receipts.get(file);
        if (ev && !externalChange && deliveryFiles.get(file)===deliveryToken(ev) &&
            receipt?.run_id===deviceScope().run_id && (receipt.verification_id===deviceScope().verification_id || (proofReady()&&isCurrent(receipt,knownDigest(receipt.layout))))) return true;
        feedback.textContent='データ・照合状態・出力設定が変わりました。保存や共有の前にPDFを作り直してください。';
        showToast(feedback.textContent);
        return false;
      }
      async function auditPdfSet(ev,live,out,doc) {
        const results={app:$('app-version').textContent,event_id:ev.event_id,revision:ev.revision,
          tested_at:new Date().toISOString(),verification_id:currentProof()?.verification_id??null,
          rows:getEventRows(ev.event_id).length,files:[],archives:[],multipage:false,passed:false};
        const lines=[ev.date+'　'+ev.event_name+' を端末内で検証します。配布用ファイルは保存しません。'];
        out.textContent='PDFの検証を準備しています…';
        try {
          await Promise.all([loadScript('./pdf-vendor.js?release=v51'),loadScript('./pdf.js?release=v51')]);
          for (const size of ['12','15']) {
            const files=[];
            for (const key of Object.keys(handoutFields)){
              if (!live()) return;
              const {report,name}=handoutReport(ev,key,true,doc);
              report.size=size;
              out.textContent=lines.join('\n')+'\n'+size+'pt '+report.role+'を検証中…';
              const {bytes,pages,pageRows}=await verifiedPdf(report,ev,key,true);
              if (!live()) return;
              const ranges=pageRows.map(rows=>rows.length?[rows[0].index+1,rows.at(-1).index+1]:[]);
              files.push(new File([bytes],name,{type:'application/pdf'}));
              results.files.push({role:report.role,size_pt:Number(size),pages,ranges,bytes:bytes.length,passed:true});
              if (pages>1) results.multipage=true;
              lines.push(size+'pt '+report.role+'　'+pages+'ページ　'+ranges.map(r=>r.join('〜')+'行').join(' ／ '));
            }
            const archive=await window.stagePdfArchive(files);
            await window.checkStageArchive(archive,files);
            results.archives.push({size_pt:Number(size),count:files.length,passed:true});
            lines.push(size+'pt ZIP　4 / 4件一致');
          }
          results.passed=true;
          lines.push('A4横・全ページの公演名・更新版・本文・明細の連続性を確認しました。',
            results.multipage?'複数ページを検証しました。':'複数ページは未確認です。行の多い公演でも実行してください。');
        } catch(e){
          results.error=e.message;lines.push('検証未完了　'+e.message);
        }
        return {results,lines};
      }
      $('pdf-audit').onclick=async()=>{
        const ev=getCurrentEvent(),btn=$('pdf-audit'),panel=$('pdf-audit-panel'),out=$('pdf-audit-result');
        if (!ev || !await approveTracks([ev],'PDF・ZIP検証') || ev!==getCurrentEvent()) return;
        renderHandout();
        const token=deliveryToken(ev),version=pdfRevision;
        const live=()=>version===pdfRevision && ev===getCurrentEvent() && token===deliveryToken(ev) && !externalChange;
        panel.hidden=false;panel.dataset.error='false';btn.disabled=true;
        $('pdf-audit-save').hidden=true;
        let results,lines;
        try {
          const audit=await auditPdfSet(ev,live,out,document);
          if(!audit) return;
          ({results,lines}=audit);
          panel.dataset.error=String(!results.passed);
        } finally {
          btn.disabled=false;
          if (live() && results) {
            out.textContent=lines.join('\n');
            $('pdf-audit-save').hidden=false;
            $('pdf-audit-save').onclick=()=>live()?downloadReport(results,'pdf-validation'):showToast('再検証してください。');
            if (proofReady()) storeTest('pdf',results);
            else if (state.sheet && !state.sheet.dirty && !state.sheet.pendingCheck && !conflict && !externalChange) {
              const run=readRun();
              if(run.hash===state.sheet.hash && run.after && run.after.event_id!==ev.event_id){
                if(run.other?.event_id!==ev.event_id) delete run.otherTests;
                (run.otherTests??={}).pdf=results;
                keepRun(run);
              }
            }
          } else panel.hidden=true;
        }
      };


      function canSharePdf(file) {
        try {return !!navigator.share && !!navigator.canShare?.({files:[file]});}
        catch {return false;}
      }
      function eligibleForShare(review,output,hash){
        return !output?.inspection&&review.kind==='ready'&&!review.commonReview&&!review.unsafe&&!review.test&&
          !!output&&!output.members&&output.current===true&&output.state==='最新版と一致'&&
          output.policy?.purpose==='production'&&!output.policy.test&&!output.policy.draft&&
          output.sha256===hash&&!!output.file_checked_at;
      }
      const receiptSelection=()=>allOutputs(deliveryReport()).find(o=>o.output_id===$('receipt-target').value);
      function refreshReceipt(){
        const o=receiptSelection();
        $('share-file').disabled=!o||!navigator.share;
        $('receipt-confirm').disabled=!o?.actions?.some(a=>a.action.startsWith('共有操作完了'))||!!o.received_at;
        $('receipt-note').textContent=(!navigator.share?'この端末は直接共有に非対応です。 ':'')+
          (o?.received_at?'受信確認済み（手動） '+jst(o.received_at):o?.actions?.some(a=>a.action.startsWith('共有操作完了'))?'共有操作完了・受信未確認':'共有操作未完了');
      }
      $('receipt-target').onchange=refreshReceipt;
      $('receipt-confirm').onclick=async()=>{
        const o=receiptSelection(),l=deliveryReport();
        if(!o||$('receipt-confirm').disabled)return;
        if(await ask('相手が受け取ったことを確認しましたか？',o.filename,'受信の連絡を得た場合だけ記録します。','受信を記録')&&l===deliveryReport()&&receiptSelection()===o&&o.current){
          o.received_at=nowISO();o.receipt_device={...deviceScope(),device_id:deviceId};persistLedger();recordDevice('受信確認','手動確認済み');
        }
      };
      $('share-file').onclick=()=>$('share-input').click();
      $('share-input').onchange=async e=>{
        const file=e.target.files[0],o=receiptSelection(),box=$('receipt-note');
        e.target.value='';
        if(!file||!o)return;
        if(file.size>64*1024*1024){box.textContent='選択したPDFのサイズが違います。共有を中止しました。';return;}
        const selected=markFile(new File([file],o.filename,{type:'application/pdf'}),deliveryToken(getCurrentEvent()));
        receipts.set(selected,o);
        await sharePdf(selected,box,file.name);
      };
      async function sharePdf(file,feedback,readName=file?.name) {
        if(!file||readingDelivery||!freshFile(file,feedback))return;
        const o=receipts.get(file),scope=deviceScope();
        let hash;
        try{hash=await fileHash(file);await renderSafety();await refreshDigests();}
        catch{feedback.textContent='共有前の照合に失敗しました。';return;}
        if(!freshFile(file,feedback))return;
        const l=deliveryReport(),dialog=$('share-confirm');
        const check=compareFile(allOutputs(l),o.output_id,hash,{name:readName,size:file.size});
        if(!check.matched){
          saveComparisons(l,[{...check,method:'share_preflight'}]);
        }
        const review=releaseReview(l);
        const blocked=()=>{
          const ledger=deliveryReport(),target=allOutputs(ledger).find(x=>x.output_id===o.output_id);
          return !check.matched||readingDelivery||!onlineSession()||!navigator.onLine||!$('profile-notice').hidden||
            scope.verification_id!==deviceScope().verification_id||ledger!==l||!canSharePdf(file)||
            !eligibleForShare(releaseReview(ledger),target,hash);
        };
        $('share-review').textContent=[file.name,o.role+'　'+o.columns.join('・'),review.text,
          check.name_issue?check.message:hash!==o.sha256?'ファイル内容が異なるため共有できません。':review.test?'テスト用のため共有できません。':
          blocked()?'共有停止。対象PDFの再読込と配布準備完了、端末の共有対応を確認してください。':'ファイル一致。配布先と内容を確認してください。'].join('\n');
        $('share-approve').disabled=blocked();
        $('share-approve').onclick=()=>{
          dialog.close();
          if(freshFile(file,feedback)&&!blocked()){
            recordDelivery(file,'共有を承認');
            sendPdf(file,feedback);
          }
          else feedback.textContent='照合状態が変わったため共有を中止しました。';
        };
        dialog.showModal();
      }
      async function sendPdf(file,feedback){
        try {await navigator.share({files:[file],title:file.name});recordDelivery(file,'共有操作完了・受信未確認');recordDevice('PDF共有','共有操作完了・受信未確認');}
        catch (error) {recordDevice('PDF共有',error.name==='AbortError'?'キャンセル':'失敗');if (error.name!=='AbortError') feedback.textContent='共有できませんでした。配布先と端末の共有設定を確認してください。';}
      }
      $('pdf-share').onclick=()=>sharePdf(pdfFile,$('pdf-status'));
      function downloadCopy(file,name){
        const a=document.createElement('a');
        a.download=name;
        a.href=URL.createObjectURL(file);
        document.body.append(a);
        a.click();
        a.remove();
        setTimeout(()=>URL.revokeObjectURL(a.href),60000);
      }
      function inspectionName(name,id){
        return 'CHECK_'+name.replace(/_[a-f0-9]{8}(?=\.(?:pdf|zip)$)/i,'_'+id.slice(0,8));
      }
      function inspectionWarning(warning){
        return ['確認用・配布禁止',warning].filter(Boolean).join(' ／ ');
      }
      function stopReasons(review,s){
        return [review.unsafe?'競合・未同期または保存待ち':'',s.outdated?'旧版のみ '+s.outdated+'件':'',
          s.unresolved?'不一致未解決 '+s.unresolved+'件':'',review.test?'テスト用・本番利用不可':''].filter(Boolean);
      }
      // Render a separate document. Its bytes and output IDs must never enter the official receipt list.
      async function inspectionCopy(original,ev,live){
        const members=[],files=[];
        for(const src of original.members||[original]){
          const pack=!!original.members||src.action==='ZIP内に作成'||!!src.parent_output_id;
          const {report}=handoutReport(ev,src.layout,pack);
          report.warning=inspectionWarning(report.warning);
          const {bytes,pages}=await verifiedPdf(report,ev,src.layout,pack);
          if(!live())throw Error('公演または照合状態が変わりました。再作成してください。');
          const filename=inspectionName(src.filename,report.output_id);
          const pdf=new File([bytes],filename,{type:'application/pdf'});
          files.push(pdf);
          members.push({filename,output_id:report.output_id,original_id:src.output_id,role:src.role,
            pages,sha256:await fileHash(pdf),bytes:pdf.size,inspection:true});
        }
        if(!original.members)return {file:files[0],entry:members[0]};
        const blob=await window.stagePdfArchive(files);
        await window.checkStageArchive(blob,files);
        const output_id=crypto.randomUUID(),filename=inspectionName(original.filename,output_id);
        return {file:new File([blob],filename,{type:'application/zip'}),
          entry:{filename,output_id,original_id:original.output_id,members,inspection:true,sha256:await fileHash(blob),bytes:blob.size}};
      }
      // A fresh user gesture is required for each file. Never retain file handles.
      let writingFile=false;
      async function saveAndRead(file,feedback){
        if(writingFile||readingDelivery)return;
        const ledger=deliveryReport(),scope=deviceScope(),token=deliveryToken(getCurrentEvent());
        const fresh=()=>getCurrentEvent()&&ledger===deliveryReport()&&token===deliveryToken(getCurrentEvent())&&
          scope.verification_id===deviceScope().verification_id&&freshFile(file,feedback)&&!readingDelivery;
        let written=false;
        writingFile=true;
        try{
          feedback.textContent='保存先を指定してください。保存後にファイルを読み戻します。';
          const handle=await window.showSaveFilePicker({suggestedName:file.name});
          directDenied=false;$('verify-method').textContent=$('verify-zip').textContent=$('save-support').textContent=readbackHint();
          if(!fresh()||!feedback.closest('dialog')?.open)throw Error();
          if(handle.name!==file.name){feedback.textContent='出力IDを含む元のファイル名で保存してください。書き込みは行っていません。';return;}
          const stream=await handle.createWritable();
          try{
            await stream.write(file);
            if(!fresh()||!feedback.closest('dialog')?.open)throw Error();
            await stream.close();written=true;
          }catch(e){await stream.abort().catch(()=>{});throw e;}
          if(!fresh())throw Error();
          recordDelivery(file,'保存先を指定して保存');
          feedback.textContent='保存済み。保存先から読み戻して照合しています…';
          const saved=await handle.getFile();
          if(!fresh())throw Error();
          const check=await compareDeliveries([saved],'saved_file',receipts.get(file).output_id);
          if(!fresh())throw Error();
          feedback.textContent=check?.matched?'✓ 保存した'+(file.type==='application/zip'?'ZIPと中の4種類':'PDF')+'を読み戻し、内容が一致しました。'+(file.type==='application/zip'?'（5件）':'（1件）'):
            check?'不一致です。配布前に出力記録を確認してください。':'保存後の照合は未完了です。保存したファイルを選択してください。';
        }catch(e){
          if(e.name!=='AbortError'){
            if(e.name==='NotAllowedError'||e.name==='SecurityError'){
              directDenied=true;$('verify-method').textContent=$('verify-zip').textContent=$('save-support').textContent=readbackHint();
              $('readback-hint').textContent=readbackHint();
            }
            const fallback=feedback.closest('dialog')?.querySelector('.manual-download');
            if(fallback){fallback.open=true;fallback.classList.add('save-fallback');}
          }
          feedback.textContent=written?'保存後の読み戻しは未確認です。閉じて「まとめて確認」で保存したファイルを選択してください。':
            e.name==='AbortError'?'保存をキャンセルしました。':
            (e.name==='NotAllowedError'||e.name==='SecurityError'?'ブラウザで保存先の指定が許可されていません。':'自動確認が中断されました。')+'通常ダウンロード後に「まとめて確認」をご利用ください。';
        }finally{writingFile=false;}
      }
      async function savePdf(file=pdfFile,direct=false) {
        const feedback=viewer?$('pdf-feedback'):$('pack-dialog').open?$('pack-status'):$('pdf-status');
        if (!file || !freshFile(file,feedback)) return;
        const ledger=deliveryReport(),review=releaseReview(ledger);
        // Test and draft exports already have their own mandatory warning. A blocking
        // file conflict also needs an inspection watermark, even on a test sheet.
        // When every stale channel has been regenerated, let the user save the replacements.
        // Keep warnings and block sharing until they are requested and checked.
        const candidate=ledger.outputs.find(o=>o.output_id===receipts.get(file)?.output_id);
        const projected=allOutputs(ledger).map(o=>o.current&&o.preview_only?{...o,preview_only:false}:o);
        const replacing=!review.unsafe&&!ledger.summary.unresolved&&ledger.summary.outdated&&candidate?.current&&
          !fileTotals(projected,ledger.history).outdated&&[candidate,...(candidate.members||[])].some(n=>
            projected.some(o=>!o.current&&inScope(o)&&o.layout===n.layout&&o.channel===n.channel));
        if(review.stop&&!replacing&&(!outputPolicy().warning||ledger.summary.unresolved||ledger.summary.outdated)){
          const reasons=stopReasons(review,ledger.summary),scope=deviceScope(),ev=getCurrentEvent();
          const live=()=>freshFile(file,feedback)&&ledger===deliveryReport()&&ev===getCurrentEvent()&&scope.verification_id===deviceScope().verification_id;
          if(!await ask('配布停止中です',file.name,'確認用・配布禁止を全ページに表示します。正式版は問題を解消して再作成してください。','確認用に保存')||!live())return;
          try{
            feedback.textContent='確認用コピーを作成中…';
            const {file:copy,entry}=await inspectionCopy(receipts.get(file),ev,live);
            if(!live())return;
            downloadCopy(copy,entry.filename);
            (ledger.inspections??=[]).unshift({...entry,reasons,verification_id:scope.verification_id,requested_at:nowISO()});
            persistLedger();
            feedback.textContent='確認用コピーの保存を要求しました。正式配布には使えません。';
            recordDevice('確認用コピー','保存要求・配布禁止');
          }catch(err){feedback.textContent='確認用コピーの作成を中止しました。'+err.message;}
          return;
        }
        if(direct)return saveAndRead(file,feedback);
        downloadCopy(file,file.name);
        feedback.textContent='通常ダウンロードを開始しました。保存先は未確認です。配布表の「まとめて確認」でファイルを選択してください。';
        recordDelivery(file,'ダウンロード要求');
        recordDevice(file.type==='application/zip'?'ZIP保存':'PDF保存','ダウンロード要求・保存先未確認');
      }
      let viewer=null;
      async function paintPage() {
        const v=viewer;
        if (!v?.doc) return;
        const token=++v.token;
        const live=()=>viewer===v && v.token===token;
        $('pdf-prev').disabled=v.number<=1;
        $('pdf-next').disabled=v.number>=v.doc.numPages;
        $('pdf-plus').disabled=v.zoom>=3;
        $('pdf-minus').disabled=v.zoom<=0.5;
        $('pdf-page').textContent=v.number+' / '+v.doc.numPages;
        $('pdf-zoom').textContent=Math.round(v.zoom*100)+'%';
        $('pdf-dimensions').textContent='PDFを描画中…';
        const scroller=$('pdf-scroll');
        $('pdf-canvas').style.visibility='hidden';
        try {
          const page=await v.doc.getPage(v.number);
          if (!live()) return;
          const base=page.getViewport({scale:1});
          const mm=n=>(n*25.4/72).toFixed(1);
          const width=Math.max(220,scroller.clientWidth-18)*v.zoom;
          const view=page.getViewport({scale:Math.min(3600,width*2)/base.width});
          const canvas=document.createElement('canvas');
          canvas.width=Math.ceil(view.width);
          canvas.height=Math.ceil(view.height);
          canvas.style.width=width+'px';
          canvas.id='pdf-canvas';
          canvas.setAttribute('aria-label','進行表のPDF '+v.number+'ページ');
          await page.render({canvasContext:canvas.getContext('2d'),viewport:view}).promise;
          if (!live()) return;
          $('pdf-canvas').replaceWith(canvas);
          scroller.scrollTop=scroller.scrollLeft=0;
          $('pdf-dimensions').textContent='A4横　'+mm(base.width)+' × '+mm(base.height)+' mm　／　'+
            base.width.toFixed(2)+' × '+base.height.toFixed(2)+' pt';
        } catch {
          if (live()) $('pdf-dimensions').textContent='PDFを表示できません。保存して確認してください。';
        }
      }
      async function previewPdf(missing,file=pdfFile) {
        const v=viewer={number:1,zoom:1,token:0,file};
        $('pdf-keep').setAttribute('aria-label','表示中のPDFを保存　'+file.name);
        $('pdf-name').textContent=file.name;
        $('pdf-feedback').textContent=missing?'未対応の文字を□に置き換えました。対象 '+missing:'';
        $('pdf-send').hidden=!canSharePdf(file);
        $('pdf-method').textContent=$('pdf-send').hidden?'直接共有できない場合はPDFを保存し、端末の「ファイル」から共有してください。':'配布先と掲載項目を確認してから共有してください。';
        $('pdf-dimensions').textContent='PDFを読み込んでいます…';
        $('pdf-page').textContent=$('pdf-zoom').textContent='';
        $('pdf-canvas').style.visibility='hidden';
        $('pdf-dialog').showModal();
        try {
          const lib=await import('./pdf.min.mjs?release=v51');
          if (viewer!==v) return;
          lib.GlobalWorkerOptions.workerSrc=new URL('./pdf.worker.min.mjs?release=v51',document.baseURI).href;
          const data=await file.arrayBuffer();
          if (viewer!==v) return;
          v.task=lib.getDocument({data,disableFontFace:true,isEvalSupported:false,useSystemFonts:false});
          v.doc=await v.task.promise;
          if (viewer===v) await paintPage();
        } catch {
          if (viewer===v) $('pdf-dimensions').textContent='プレビューを開けません。PDFを保存して確認してください。';
        }
      }
      $('pdf-dialog').onclose=()=>{
        const v=viewer;
        viewer=null;
        v?.task?.destroy().catch(()=>{});
        $('pdf-canvas').width=1;
      };
      $('pdf-prev').onclick=()=>{if (viewer?.number>1) {viewer.number--;paintPage();}};
      $('pdf-next').onclick=()=>{if (viewer?.number<viewer?.doc?.numPages) {viewer.number++;paintPage();}};
      $('pdf-fit').onclick=()=>{viewer.zoom=1;paintPage();};
      $('pdf-minus').onclick=()=>{viewer.zoom=Math.max(0.5,viewer.zoom-0.25);paintPage();};
      $('pdf-plus').onclick=()=>{viewer.zoom=Math.min(3,viewer.zoom+0.25);paintPage();};
      let directDenied=false;
      const directAvailable=typeof window.showSaveFilePicker==='function';
      $('pdf-direct').hidden=!directAvailable;
      $('pdf-direct').classList.toggle('primary',directAvailable);
      $('zip-direct').classList.toggle('primary',directAvailable);
      $('pdf-keep').classList.toggle('primary',!directAvailable);
      $('pack-zip').classList.toggle('primary',!directAvailable);
      $('save-support').textContent=directAvailable?'PDFはプレビューから、4種ZIPは作成後に「保存・自動確認」を選びます。単体1件＋ZIPと中の4件で合計6件を照合できます。':
        'このブラウザでは保存先を指定して自動確認できません。保存後に単体PDFと配布用ZIPを一緒に選ぶと、中の4種類も確認できます。';
      if(directAvailable){
        for(const id of ['pdf-keep','pack-zip','pdf-download']){
          const other=document.createElement('details'),label=document.createElement('summary');
          other.className='manual-download';label.textContent='通常ダウンロードを使う';
          $(id).before(other);other.append(label,$(id));
        }
        $('pdf-direct').textContent='PDFを保存・自動確認';
        $('zip-direct').textContent='4種ZIPを保存・自動確認';
        $('pdf-keep').textContent='通常ダウンロード（PDF）';
        $('pack-zip').textContent='通常ダウンロード（ZIP）';
      }
      $('pdf-direct').onclick=()=>viewer&&savePdf(viewer.file,true);
      $('pdf-keep').onclick=()=>viewer && savePdf(viewer.file);
      $('pdf-send').onclick=()=>viewer && sharePdf(viewer.file,$('pdf-feedback'));
      $('pdf-download').onclick=()=>generatePdf(false);
      $('pdf-preview').onclick=()=>generatePdf(true);
      $('pdf-preview').textContent='PDFを作る';
      $('verify-method').textContent=$('verify-zip').textContent=directAvailable?
        '保存先を指定すると自動照合します。通常ダウンロード後は「まとめて確認」でファイルを選んでください。':
        'この環境では保存後に「まとめて確認」からファイルを選んでください。再選択できない場合は未確認のままです。';
      $('print-preview').onclick=()=>{
        if(!viewer||!freshFile(viewer.file,$('pdf-feedback')))return;
        $('pdf-dialog').close();$('btn-print-handout').click();
      };
      const proofSheet=$('print-sheet-wrapper');
      $('pdf-tools').after($('quick-files'),proofSheet);
      $('pdf-options').append($('btn-print-handout'));
      $('pdf-tools').querySelector('label').after($('pdf-preview'),$('pdf-pack'));
      $('pdf-options').after($('pdf-status'));
      $('pdf-options').append($('save-support'),$('pdf-availability'));
      for(const note of $('pdf-tools').querySelectorAll(':scope > .share-note'))$('pdf-options').append(note);
      $('pdf-tools').querySelectorAll(':scope > p').forEach(note=>{if(!note.id)$('pdf-options').append(note);});
      $('pdf-audit').classList.add('advanced-only');
      $('pdf-download').classList.add('advanced-only');
      $('quick-files').querySelector('#quick-note').after(Object.assign(document.createElement('p'),{id:'quick-original'}));

      // Render a static DOM copy at the requested CSS width. Do not start another PWA or Google session.
      function phoneFrame(stage,width,view,ev,mode=$('preview-mode').value) {
        const frame=document.createElement('iframe');
        frame.title='表示確認 '+width+'px';
        frame.style.width=width+'px';
        frame.setAttribute('sandbox','allow-same-origin');
        stage.replaceChildren(frame);
        const doc=frame.contentDocument;
        if (!doc) {
          $('mobile-result').textContent='表示確認を利用できません。';
          return;
        }
        doc.documentElement.lang='ja';
        for (const style of document.querySelectorAll('head style,head link[rel=stylesheet]')) {
          if(style.href && style.sheet && new URL(style.href).origin===location.origin){
            const sheet=doc.createElement('style');
            sheet.media=style.media;
            sheet.textContent=Array.from(style.sheet.cssRules,rule=>rule.cssText).join('\n');
            doc.head.append(sheet);
          }else doc.head.append(style.cloneNode(true));
        }
        doc.body.className=document.body.className;
        doc.body.toggleAttribute('data-advanced',mode==='advanced');
        for (const el of document.querySelectorAll('body > header,body > nav,body > .flex-1,body > #workspace-strip,body > #demo-label,body > #sync-bar')) {
          const clone=el.cloneNode(true);
          clone.querySelectorAll('iframe,script,object,embed').forEach(node=>node.remove());
          clone.inert=true;
          doc.body.append(clone);
        }
        const byId=id=>doc.getElementById(id);
        const advanced=mode==='advanced';
        byId('editor-table').classList.toggle('table-compact',!advanced);
        byId('chk-show-detail-cols').checked=advanced;
        byId('column-status').textContent=advanced?'詳細列表示中':'主要列表示中';
        if(byId('mode-control')){
          byId('mode-control').textContent=advanced?'Muse・検証 ▾':'アーティスト ▾';
          byId('mode-control').setAttribute('aria-pressed',String(advanced));
        }
        if (ev) {
          if (view==='handout') renderHandout(ev,doc);
          if (view==='table' || view==='card') renderEditor(ev,doc);
          if(view==='table'||view==='card')labelFields(byId(view==='table'?'editor-tbody':'editor-mobile-list'));
        }
        const tab=view==='current'?(!advanced&&activeTab==='export'?'editor':activeTab):['handout','master'].includes(view)?view:'editor';
        doc.querySelectorAll('.tab-panel').forEach(el=>el.classList.toggle('hidden',el.id!=='tab-'+tab));
        byId('sidebar')?.classList.add('-translate-x-full');
        byId('sidebar-backdrop')?.classList.add('hidden');
        if (view==='card' || view==='table') {
          const card=view==='card';
          byId('editor-table-wrap').classList.toggle('hidden',card);
          byId('editor-table-wrap').classList.toggle('block',!card);
          byId('editor-mobile-list').classList.toggle('hidden',!card);
          byId('wrap-toggle-detail-cols').classList.toggle('hidden',card);
          for (const type of ['table','card']) {
            const button=byId('btn-view-'+type);
            button.setAttribute('aria-pressed',String(view===type));
            button.className=view===type?'px-2.5 py-1 rounded-md bg-white text-indigo-700 shadow-sm':'px-2.5 py-1 rounded-md text-slate-600';
          }
        }
        doc.querySelectorAll('nav .nav-tab').forEach(el=>{
          el.classList.toggle('text-indigo-600',el.dataset.tab===tab);
          el.classList.toggle('text-slate-500',el.dataset.tab!==tab);
          el.classList.toggle('bg-indigo-50/60',el.dataset.tab===tab);
        });
        return frame;
      }
      function phoneMetrics(frame,width) {
        const doc=frame.contentDocument;
        const wide=doc.documentElement.scrollWidth>width+1;
        const notes=[], small=[], overflow=[], clipped=[],hits=[],overlaps=[],findings=[];
        function mark(el,kind,shown=el,other=''){
          const field=el.dataset.field||el.dataset.mfield;
          const label=el.getAttribute('aria-label')||el.title||field||el.id||el.placeholder||(el.matches('summary,button')?el.textContent.trim().slice(0,36):el.tagName);
          const row=el.closest('[data-row-id],[data-song-idx]');
          const rect=shown.getBoundingClientRect();
          const selector=el.id?'#'+el.id:el.tagName.toLowerCase()+'['+Array.from(doc.querySelectorAll(el.tagName)).indexOf(el)+']';
          findings.push({kind,label:el.getAttribute('aria-label')||el.textContent.trim().slice(0,48)||label,
            selector,element_id:el.id||null,x:Math.round(rect.left),y:Math.round(rect.top),field:field||null,row:row?Array.from(row.parentElement.children).indexOf(row)+1:null,
            width:Math.floor(rect.width*100)/100,height:Math.floor(rect.height*100)/100,content_width:shown.scrollWidth,
            available_width:shown.clientWidth,other});
          if(kind!=='ellipsis')el.dataset.reviewTarget=kind;
        }
        const label=el=>(el.getAttribute('aria-label')||el.title||el.placeholder||el.dataset.field||fieldNames[el.dataset.mfield]||
          el.labels?.[0]?.textContent.trim()||el.textContent.trim().replace(/\s+/g,' ').slice(0,20)||el.id||el.tagName);
        const targets='button,summary,input,select,textarea,a[href]';
        for (const el of doc.querySelectorAll('main :is('+targets+',h2,h3,.truncate),nav button,header button,#sync-bar button,#workspace-strip button,#demo-label button')) {
          if (!el.getClientRects().length || doc.defaultView.getComputedStyle(el).visibility==='hidden') continue;
          const bounds=el.getBoundingClientRect();
          if (bounds.width<1 || bounds.height<1) continue;
          const inside=el.closest('.overflow-x-auto,.overflow-auto,#editor-table-wrap');
          const name=label(el);
          if ((bounds.right>width+1||bounds.left<-1) && !inside) {overflow.push(name);mark(el,'overflow');}
          if (el.matches(targets)) {
            const hit=el.matches('[type=checkbox],[type=radio]') && el.labels?.length ? el.labels[0].getBoundingClientRect():bounds;
            if (hit.height<44 || hit.width<44) {small.push(name+'（'+Math.floor(hit.width*100)/100+'×'+Math.floor(hit.height*100)/100+'）');mark(el,'small',el.matches('[type=checkbox],[type=radio]')&&el.labels?.length?el.labels[0]:el);}
          }
          if (el.matches('button,summary') && !inside) {
            for (const hit of hits) {
              if (hit.group===el.parentElement && Math.min(bounds.right,hit.box.right)-Math.max(bounds.left,hit.box.left)>2 &&
                  Math.min(bounds.bottom,hit.box.bottom)-Math.max(bounds.top,hit.box.top)>2)
                {overlaps.push(hit.name+'／'+name);mark(el,'overlap',el,hit.el.id||hit.el.title||'button');}
            }
            hits.push({name,el,box:bounds,group:el.parentElement});
          }
          const wrapped=el.closest('.full-title')?.querySelector('span[aria-hidden]');
          const shown=wrapped?.textContent?wrapped:el;
          if (el.matches('button,summary,.truncate,input[type=text],h2,h3') && shown.scrollWidth>shown.clientWidth+2) {
            const intentional=el.matches('.truncate')&&doc.defaultView.getComputedStyle(el).textOverflow==='ellipsis';
            mark(el,intentional?'ellipsis':'clipped',shown);
            if(!intentional)clipped.push(name);
          }
        }
        const counts='文字切れ候補 '+clipped.length+'件 ／ 44px未満 '+small.length+'件';
        const describe=items=>[...new Set(items)].join('、');
        if (wide || overflow.length) notes.push('横はみ出し　'+(describe(overflow)||'画面全体'));
        if (overlaps.length) notes.push('ボタンの重なり候補　'+describe(overlaps));
        if (clipped.length) notes.push('省略・文字切れ候補　'+describe(clipped));
        if (small.length) notes.push('44px未満の操作候補　'+describe(small));
        return {wide,notes,counts,findings,overlap:overlaps.length,small:small.length,clipped:clipped.length};
      }
      // A hidden frame may never schedule animation callbacks on WebKit.
      async function readyFrame(frame,width){
        if(!frame)throw Error('プレビューを作れません。');
        const doc=frame.contentDocument;
        let timer;
        try{
          const loaded=async()=>{
            await Promise.all([...doc.querySelectorAll('link[rel=stylesheet]')].map(link=>link.sheet?null:
              new Promise(resolve=>link.addEventListener('load',resolve,{once:true}))));
            void doc.documentElement.offsetWidth;
            await doc.fonts.ready;
            await new Promise(resolve=>setTimeout(resolve,20));
          };
          await Promise.race([loaded(),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('表示の準備がタイムアウトしました。')),8000);})]);
          if(!frame.isConnected||frame.contentWindow.innerWidth!==width ||
             ![...doc.querySelectorAll('link[rel=stylesheet],style')].every(el=>el.sheet)||
             doc.defaultView.getComputedStyle(doc.body).getPropertyValue('--brand').trim()==='')
            throw Error('スタイルまたは画面幅を確認できません。');
        }finally{clearTimeout(timer);}
      }
      function showPhone(eventOverride) {
        const width=Number($('mobile-width').value),view=$('mobile-view').value;
        const frame=phoneFrame($('mobile-stage'),width,view,eventOverride?.event_id?eventOverride:getCurrentEvent());
        if (!frame) return;
        const check=()=>{
          if (!frame.isConnected) return;
          const {wide,notes,counts,findings}=phoneMetrics(frame,width);
          const target=frame.contentDocument.querySelector('[data-review-target]');
          for(const el of frame.contentDocument.querySelectorAll('[data-review-target]'))el.style.outline='3px solid #dc2626';
          if(target&&eventOverride?.event_id){
            target.scrollIntoView({block:'center',inline:'nearest'});
          }
          $('mobile-result').textContent=(eventOverride?.event_id?eventOverride.date+' '+eventOverride.event_name+'　':'')+'表示幅 '+frame.contentWindow.innerWidth+'px　／　'+
            (wide?'画面全体に横はみ出しあり':'画面全体の横はみ出しなし');
          $('width-info').textContent=[counts,...notes,...findings.filter(f=>f.kind==='small').map(f=>f.selector+' '+f.label+' '+f.width+'×'+f.height+'px ('+f.x+', '+f.y+')')].join('\n');
          for (const cell of $('width-grid').querySelectorAll('button'))
            cell.setAttribute('aria-pressed',String(cell.dataset.key===width+view));
        };
        readyFrame(frame,width).then(check).catch(e=>{if(frame.isConnected)$('mobile-result').textContent=e.message;});
      }
      let widthRun=0;
      $('width-check').onclick=async()=>{
        const mode=$('preview-mode').value;
        const id=++widthRun, grid=$('width-grid'), probe=$('mobile-probe'), button=$('width-check');
        const views={table:'表形式',card:'カード',handout:'配布表',master:'曲マスター'};
        const widths=Array.from($('mobile-width').options,o=>Number(o.value));
        const total=widths.length*Object.keys(views).length;
        button.disabled=true;
        $('width-summary').textContent='';
        grid.replaceChildren();
        const title=t=>{const node=document.createElement('strong');node.textContent=t;grid.append(node);};
        title('幅');Object.values(views).forEach(title);
        let n=0, warn=0,wide=0,clipped=0,small=0;
        try {
          $('phone-batch').disabled=true;
          for (const width of widths) {
            title(width);
            for (const [view,name] of Object.entries(views)) {
              button.textContent='診断中　'+(++n)+' / '+total;
              const frame=phoneFrame(probe,width,view,undefined,mode);
              await readyFrame(frame,width);
              if(id!==widthRun)return;
              const check=phoneMetrics(frame,width);
              if (check.wide) wide++;
              clipped+=check.clipped; small+=check.small;
              if (check.notes.length) warn++;
              const cell=document.createElement('button');
              cell.textContent=check.wide?'横超過':check.notes.length?'要確認':'OK';
              cell.dataset.key=width+view;
              cell.classList.toggle('warn',!!check.notes.length);
              cell.title=width+'px '+name+'　'+check.counts;
              const counts=document.createElement('small');
              counts.textContent=check.clipped+' / '+check.small;
              counts.style.display='block';
              cell.append(counts);
              cell.setAttribute('aria-label',cell.title+' '+cell.firstChild.textContent);
              cell.onclick=()=>{
                $('preview-mode').value=mode;$('mobile-view').value=view;$('mobile-width').value=width;
                showPhone();
              };
              grid.append(cell);
            }
          }
          $('width-summary').textContent=total+'画面を診断　画面全体の横超過 '+wide+'件 ／ 要確認 '+warn+'件（横超過を含む）。延べ文字切れ候補 '+clipped+'件 ／ 44px未満 '+small+'件。各セルの数字もこの順です。タップして対象を確認できます。';
        } catch(err) {
          if (id===widthRun) $('width-summary').textContent='診断未完了　'+err.message;
        } finally {
          if (id===widthRun) {$('phone-batch').disabled=false;probe.replaceChildren();button.disabled=false;button.textContent='全画面幅を一括確認';}
        }
      };
      $('simple-preview').onclick=$('mobile-open').onclick=()=>{
        closeSidebar();
        renderHandout();
        $('mobile-view').value='card';
        const standalone=matchMedia('(display-mode: standalone)').matches || navigator.standalone;
        $('device-info').textContent='現在の環境　'+(standalone?'ホーム画面・単独表示':'ブラウザ表示')+' ／ '+innerWidth+' × '+innerHeight+'px';
        listPhoneEvents();
        $('mobile-dialog').showModal();
        showPhone();
      };
      $('preview-mode').onchange=$('mobile-view').onchange=$('mobile-width').onchange=()=>showPhone();
      $('mobile-dialog').onclose=()=>{
        widthRun++;stopPhoneBatch();
        for (const key of ['mobile-stage','mobile-probe','width-grid','width-info','width-summary']) $(key).replaceChildren();
        $('width-check').disabled=false;
        $('width-check').textContent='全画面幅を一括確認';
      };
      $('touch-probe').addEventListener('pointerdown',e=>{
        const label=({touch:'タッチ',mouse:'マウス',pen:'ペン'})[e.pointerType]||'その他';
        $('touch-result').textContent=label+'入力を検出しました。実機の判定は手動です。';
        recordDevice('ポインター確認',label,{environment:deviceEnvironment()});
        showDeviceChecks();
      });
      const keyboard=$('device-keyboard');
      let keyboardStart;
      keyboard.onfocus=()=>{keyboardStart=deviceEnvironment();};
      function reportKeyboard(){
        if (!keyboardStart || !$('device-dialog').open) return;
        const env=deviceEnvironment();
        const result=[keyboard.value?'入力あり':'入力待ち','表示領域 '+(keyboardStart.visible_height??'不明')+' → '+(env.visible_height??'不明')+'px',
          'キーボードの表示と隠れは目視で確認してください。'].join(' ／ ');
        $('keyboard-result').textContent=result;
        if (document.activeElement!==keyboard) {
          recordDevice('入力欄の確認',result,{environment:env});
          keyboardStart=null;showDeviceChecks();
        }
      }
      keyboard.oninput=keyboard.onblur=reportKeyboard;
      window.visualViewport?.addEventListener('resize',reportKeyboard);
      let batchTurn=0;
      function stopPhoneBatch(){
        batchTurn++;
        $('phone-stop').hidden=true;
        $('phone-batch').disabled=$('width-check').disabled=false;
        $('mobile-probe').replaceChildren();
      }
      function listPhoneEvents(){
        $('phone-comparison').textContent=comparePhones(state.sheet?.dirty?
          (readRun().pendingPhone?.event_id===state.selectedEventId?{before_save:readRun().pendingPhone}:{}):phonePhases()).text;
        const shows=[...state.events].sort((a,b)=>b.date.localeCompare(a.date));
        const ids=new Set([state.selectedEventId]);
        const other=shows.find(e=>!ids.has(e.event_id));
        if (other) ids.add(other.event_id);
        const length=e=>getEventRows(e.event_id).length;
        const longest=shows.filter(e=>!ids.has(e.event_id)).sort((a,b)=>length(b)-length(a))[0];
        if (longest) ids.add(longest.event_id);
        $('phone-events').replaceChildren(...shows.map(ev=>{
          const label=document.createElement('label'),box=document.createElement('input');
          box.type='checkbox';box.value=ev.event_id;box.checked=ids.has(ev.event_id);
          label.append(box,ev.date+'　'+ev.event_name+'（'+length(ev)+'行）');
          return label;
        }));
        $('phone-issues').replaceChildren();
        $('phone-progress').textContent='';
        $('phone-copy').hidden=$('phone-save').hidden=true;
      }
      $('phone-stop').onclick=()=>{stopPhoneBatch();$('phone-progress').textContent+='　中止しました。完了分のみ記録します。';};
      const views={table:'表形式',card:'カード',handout:'配布表',master:'曲マスター'};
      function phoneLinks(root,report){
        root.replaceChildren();
        for(const c of report?.checks||[]){
          if(!c.review)continue;
          const ev=state.events.find(e=>e.event_id===c.event_id);
          if(!ev)continue;
          const link=document.createElement('button');
          const detail=c.findings?.filter(x=>x.kind!=='ellipsis').map(x=>(x.row?x.row+'行目 ':'')+x.label+
            (x.kind==='clipped'?' '+x.content_width+' / '+x.available_width+'px':' '+x.width+'×'+x.height+'px'));
          link.textContent=c.date+'　'+c.width+'px '+views[c.view]+'　'+(detail?.join('、')||'表示を確認');
          link.onclick=()=>{
            if(!$('mobile-dialog').open)$('mobile-open').click();
            $('preview-mode').value=report.mode||'normal';
            $('mobile-view').value=c.view;$('mobile-width').value=c.width;
            showPhone(ev);
            $('mobile-result').textContent=ev.date+'　'+ev.event_name;
            $('mobile-stage').scrollIntoView({block:'nearest'});
          };
          root.append(link);
        }
      }
      async function diagnoseViews(events,probe,result,live,mode=$('preview-mode').value){
        const checks=[],start=JSON.stringify(tables(state));
        const widths=Array.from($('mobile-width').options,o=>Number(o.value));
        const total=events.length*widths.length*Object.keys(views).length;
        const report={app:$('app-version').textContent,scope:'プレビューのみ・実機未確認',mode,environment:{google_connected:!!onlineSession(),unsynced:!!state.sheet?.dirty,
            browser:navigator.userAgent,viewport:[innerWidth,innerHeight]},expected:total,complete:false,verification_id:currentProof()?.verification_id||null,
          checked_at:nowISO(),event_id:state.selectedEventId,revision:getCurrentEvent().revision,checks};
        const proof=currentProof(),sheetID=state.sheet?.id;
        report.phase=state.sheet?.dirty?'before_save':proof?.phase==='after_save'?'after_save':
          proof&&state.sheet&&readRun().final?.verification_id===proof.verification_id?'final':'preview';
        const initialPhase=!!state.sheet?.dirty;
        const manual=probe.id==='mobile-probe';
        const save=()=>{
          report.checked_at=nowISO();
          if(manual){
            $('phone-copy').hidden=$('phone-save').hidden=false;
            $('phone-copy').onclick=async()=>{
              try{await navigator.clipboard.writeText(JSON.stringify(report,null,2));$('phone-copy').textContent='コピーしました';}
              catch{$('phone-copy').textContent='コピー不可・JSON保存をご利用ください';}
            };
            $('phone-save').onclick=()=>downloadReport(report,'phone-preview');
          }
        };
        try{
          for(const ev of events)for(const width of widths)for(const view of Object.keys(views)){
            if(!live())return;
            report.next={event_id:ev.event_id,date:ev.date,width,view};
            result.textContent='プレビュー診断中　'+(checks.length+1)+' / '+total+'　'+ev.date+'　'+width+'px '+views[view];
            const frame=phoneFrame(probe,width,view,ev,mode);
            await readyFrame(frame,width);
            if(!live())return;
            const {wide,notes,small,clipped,overlap,findings}=phoneMetrics(frame,width);
            const rect=frame.contentDocument.getElementById('btn-draft')?.getBoundingClientRect();
            const draft_button=rect?.width&&rect.height?{width:Math.round(rect.width),height:Math.round(rect.height)}:null;
            checks.push({mode,event_id:ev.event_id,date:ev.date,view,width,wide,small,clipped,overlap,findings,draft_button,review:notes.length>0});
            if(manual)save();
            else if(batchJob)partialPhone=report;
          }
          if(!live())return;
          report.complete=true;
          delete report.next;
        }catch(e){
          if(!live())return;
          report.reason=e.message;
        }
        if(externalChange||start!==JSON.stringify(tables(state)))throw Error('データが変わりました。再度診断してください。');
        if(sheetID!==state.sheet?.id||initialPhase!==!!state.sheet?.dirty||report.event_id!==state.selectedEventId||
            report.verification_id!==(currentProof()?.verification_id||null))throw Error('対象か保存状態が変わりました。再度診断してください。');
        if(report.phase==='before_save'){
          report.source_hash=await fingerprint(JSON.parse(start));
          if(!live()||sheetID!==state.sheet?.id||!state.sheet?.dirty||start!==JSON.stringify(tables(state)))return;
        }
        const ctx=diagnosticContext();
        await archivePreview(ctx,report);
        if(!live()||ctx!==diagnosticContext()||proof!==currentProof())return;
        if(manual||mode==='normal')rememberPhone(report);
        save();
        return report;
      }
      function phoneStatus(report){
        if(!report)return '未実施';
        const n=report.checks.filter(c=>c.review).length;
        const next=report.next;
        return (report.mode==='advanced'?'詳細・Muse　':report.mode==='normal'?'通常　':'')+(report.complete===false?'未完了 '+report.checks.length+' / '+report.expected:report.checks.length)+'画面・要確認 '+n+'画面'+
          (next?'　停止位置 '+next.date+' '+next.width+'px '+views[next.view]:'');
      }
      $('phone-batch').onclick=async()=>{
        if ($('width-check').disabled) return;
        const events=Array.from($('phone-events').querySelectorAll('input:checked'),el=>state.events.find(ev=>ev.event_id===el.value));
        const result=$('phone-progress');
        if (!events.length) {result.textContent='公演を選択してください。';return;}
        $('phone-issues').replaceChildren();$('phone-copy').hidden=$('phone-save').hidden=true;
        const turn=++batchTurn,probe=$('mobile-probe');
        $('phone-batch').disabled=$('width-check').disabled=true;
        $('phone-stop').hidden=false;$('phone-copy').hidden=$('phone-save').hidden=true;
        try {
          const report=await diagnoseViews(events,probe,result,()=>turn===batchTurn);
          if(!report) return;
          const {checks}=report,warnings=checks.filter(c=>c.review);
          phoneLinks($('phone-issues'),report);
          result.textContent=events.length+'公演・'+phoneStatus(report)+'（実機判定は別途）'+(report.reason||'')+'\n'+
            events.map(e=>e.date+' '+e.event_name+'　'+checks.filter(c=>c.event_id===e.event_id&&c.review).length+'件').join('\n')+
            warnings.map(c=>'\n'+c.date+' '+c.width+'px '+views[c.view]+'　横超過 '+(c.wide?'あり':'なし')+' ／ 文字 '+c.clipped+' ／ 重なり '+c.overlap+' ／ 小さい操作部 '+c.small).join('');

          recordDevice('プレビューのみ',checks.length+'画面・要確認 '+warnings.length+'件');
          if (proofReady()) storeTest('phone',report);
        } catch(err){if (turn===batchTurn) result.textContent='診断未完了　'+err.message;}
        finally {if(turn===batchTurn) stopPhoneBatch();}
      };


      let resizeTimer;
      window.addEventListener('resize',()=>{
        clearTimeout(resizeTimer);
        if (viewer) resizeTimer=setTimeout(paintPage,150);
      });

      // Read only whitelisted cells on the staff handout, never the editor or internal notes.
      function handoutReport(ev,key,pack=false,doc=document) {
        const get=id=>doc.getElementById(id);
        const role=Array.from($('pdf-recipient').options).find(o=>o.value===key).textContent;
        const name=deliveryName(ev,role+'_進行表','pdf');
        const visible=row=>Array.from(row.cells).filter(cell=>cell.cellIndex<3 ||
          (cell.cellIndex<7 && (pack?handoutFields[key].includes(cell.cellIndex-1):!cell.hidden)));
        const headings = visible(doc.querySelector('.handout-table thead tr'));
        const rows = Array.from(get('ho-tbody').rows).slice(0,-1).map(row=>visible(row).map(cell=>
          Array.from(cell.childNodes).map(n=>n.textContent.trim()).filter(Boolean).join(' ')));
        const report = {
          artist:get('ho-title').textContent,meta:get('ho-meta').textContent,event:get('ho-event-name').textContent,
          summary:get('ho-duration').textContent,counts:get('ho-counts').hidden ? '' : get('ho-counts').textContent,
          columns:headings.map(cell=>({title:cell.textContent,weight:[7,27,10,11,13,18,18][cell.cellIndex]})),
          rows,revision:ev.revision,delivery:deliveryState(),warning:outputPolicy().warning,size:$('pdf-size').value,balance:$('pdf-break').value==='balanced',
          kinds:getEventRows(ev.event_id).map(r=>r.type),role,layout:key,mono:$('pdf-mono').checked,
          eventId:$('pdf-id').checked?ev.event_id:'',stamp:jst(new Date())
        };
        return {report,name};
      }
      let packTurn=0;
      $('pack-dialog').onclose=()=>{
        packTurn++;
        $('pack-list').replaceChildren();
        $('zip-direct').hidden=true;
        $('zip-direct').onclick=$('pack-zip').onclick=null;
      };
      $('pdf-pack').onclick=async()=>{
        const ev=getCurrentEvent();
        if (!ev || !await approveTracks([ev],'ZIP作成') || ev!==getCurrentEvent()) return;
        renderHandout();
        const turn=++packTurn,revision=pdfRevision,files=[],token=deliveryToken(ev);
        const dialog=$('pack-dialog'),list=$('pack-list'),status=$('pack-status'),zip=$('pack-zip');
        const live=()=>turn===packTurn && dialog.open && revision===pdfRevision && ev===getCurrentEvent() && token===deliveryToken(ev);
        const jobs=Object.keys(handoutFields).map(key=>handoutReport(ev,key,true));
        list.replaceChildren();
        const review=deliverySummary(ev);
        $('pack-event').textContent=review.summary+'\n'+review.info+'\n'+[ev.date,ev.event_name,'rev.'+ev.revision,jobs[0].report.mono?'白黒':'カラー',
          jobs[0].report.eventId?'公演IDあり':'公演IDなし','配布先ごとの標準項目で作成'].join(' ／ ');
        status.textContent='PDFを準備しています…';
        zip.disabled=true;
        dialog.showModal();
        try {
          await Promise.all([loadScript('./pdf-vendor.js?release=v51'),loadScript('./pdf.js?release=v51')]);
          if (!live()) return;
          for (const [i,{report,name}] of jobs.entries()) {
            status.textContent=report.role+'を作成中…';
            const {bytes,pages,missing}=await verifiedPdf(report,ev,Object.keys(handoutFields)[i],true);
            if (!live()) return;
            const file=await identify(markFile(new File([bytes],name,{type:'application/pdf'}),token),report,pages);
            if(!live())return;
            files.push(file);
            const row=document.createElement('section'),title=document.createElement('strong'),fields=document.createElement('p');
            title.className='v20-check';title.textContent=pdfSummary(report,pages);
            fields.textContent=file.name+'　'+report.columns.slice(3).map(c=>c.title).join(' ／ ')+(missing?'　□に置換した文字　'+missing:'');
            row.append(title,fields);
            for (const [label,action] of [['プレビュー',()=>previewPdf(missing,file)],[directAvailable?'保存・自動確認':'保存',()=>savePdf(file,directAvailable)]]) {
              const button=document.createElement('button');
              button.textContent=report.role+'を'+label;
              button.setAttribute('aria-label',report.role+'を'+label);
              button.onclick=()=>{if (live()) action();};
              row.append(button);
            }
            list.append(row);
          }
          const blob=await window.stagePdfArchive(files);
          if (!live()) return;
          status.textContent='ZIP内の4ファイルを読み戻して照合しています…';
          await window.checkStageArchive(blob,files);
          if (!live()) return;
          noteDelivery(ev,'ZIP 4 / 4件一致　全PDFの本文・用紙・配布列と、ZIP内のファイル名・内容を確認しました。');
          recordDevice('ZIP作成時の自動照合','4 / 4件一致・端末保存前');
          const zipFile=new File([blob],deliveryName(ev,'配布先別4種','zip'),{type:'application/zip'});
          const members=files.map(f=>receipts.get(f));
          const archive=await identify(markFile(zipFile,token),jobs[0].report,members.reduce((n,f)=>n+f.pages,0),members);
          if(!live())return;
          for(const member of members)member.action='ZIP内に作成';
          recordDelivery(archive,'作成');
          zip.onclick=()=>{if (live()) savePdf(archive);};
          $('zip-direct').hidden=typeof window.showSaveFilePicker!=='function';
          $('zip-direct').onclick=()=>{if(live())savePdf(archive,true);};
          zip.disabled=false;
          status.textContent='ZIP内のPDF 4 / 4件一致。4種類を作成しました。外部への送信はありません。 '+archive.name+' ／ '+Math.ceil(blob.size/1024)+' KB ／ '+jobs[0].report.stamp;
        } catch(err) {
          if (live()) {
            status.textContent='ZIPの配布を中止しました。'+err.message;
            noteDelivery(ev,status.textContent,true);
            recordDevice('ZIP作成時の自動照合','未完了');
          }
        }
      };
      async function generatePdf(preview) {
        const ev=getCurrentEvent();
        if (!ev || !await approveTracks([ev],'PDF作成') || ev!==getCurrentEvent()) return;
        renderHandout();
        const version=pdfRevision,token=deliveryToken(ev);
        const {report,name}=handoutReport(ev,$('pdf-recipient').value);
        $('pdf-pack').disabled = $('pdf-preview').disabled = $('pdf-download').disabled = true;
        $('pdf-status').textContent='日本語フォントを埋め込んでいます…';
        try {
          await Promise.all([loadScript('./pdf-vendor.js?release=v51'),loadScript('./pdf.js?release=v51')]);
          const {bytes,pages,missing}=await verifiedPdf(report,ev,$('pdf-recipient').value,false);
          if (version !== pdfRevision || token!==deliveryToken(ev)) return;
          noteDelivery(ev,pdfSummary(report,pages)+'（作成時の自動照合）');
          recordDevice('PDF作成時の自動照合','本文一致・端末保存前',{rows:report.rows.length});
          const output=await identify(markFile(new File([bytes],name,{type:'application/pdf'}),token),report,pages);
          if (version!==pdfRevision || token!==deliveryToken(ev)) return;
          pdfFile=output;
          observeOffline('pdf');
          recordDelivery(output,'作成');
          $('pdf-share').hidden = !canSharePdf(pdfFile);
          $('pdf-method').textContent=$('pdf-availability').textContent=$('pdf-share').hidden?
            'このPDFは直接共有できません。保存したPDFを再読込してください。':'配布準備完了後に共有できます。';
          $('pdf-status').textContent = 'A4横・'+pages+'ページ　'+actualSize(report)+'pt　'+output.name+
            (missing ? '　未対応の文字を□に置き換えました。配布前に確認してください。対象 '+missing : '');
          if (preview) await previewPdf(missing);
          else savePdf();
        } catch (err) {
          if (version===pdfRevision) {
            noteDelivery(ev,'PDFの配布を中止しました。'+err.message,true);
            $('pdf-status').textContent=err.message;
            recordDevice('PDF作成時の自動照合','未完了');
          }
        } finally { $('pdf-pack').disabled = $('pdf-preview').disabled = $('pdf-download').disabled = false; }
      }

      if (window.visualViewport) {
        const fitScreen = ()=>{
          document.documentElement.style.setProperty('--visible-height',window.visualViewport.height+'px');
          document.documentElement.style.setProperty('--visible-top',window.visualViewport.offsetTop+'px');
        };
        window.visualViewport.addEventListener('scroll',fitScreen);
        window.visualViewport.addEventListener('resize',fitScreen);
        let keyboardTimer;
        function revealFocused() {
          clearTimeout(keyboardTimer);
          keyboardTimer=setTimeout(()=>{
            const field=document.activeElement, vv=window.visualViewport;
            if (innerWidth>768 || !field?.matches('textarea, input:not([type=checkbox]), select')) return;
            const rect=field.getBoundingClientRect();
            if (rect.bottom>vv.offsetTop+vv.height-65 || rect.top<vv.offsetTop+58)
              field.scrollIntoView({block:'center',inline:'nearest'});
          },200);
        }
        document.addEventListener('focusin',revealFocused);
        window.visualViewport.addEventListener('resize',revealFocused);
        fitScreen();
      }
      const requests = new Map();
      function loadScript(url) {
        if (!requests.has(url)) {
          requests.set(url, new Promise((resolve, reject) => {
            const el = document.createElement('script');
            el.src = url;
            el.onload = resolve;
            el.onerror = () => {
              requests.delete(url);
              el.remove();
              reject(new Error(url.startsWith('./') ? 'PDF作成機能を読み込めません。オンラインで再読み込みしてください。' : 'Googleの読み込みに失敗しました。接続とコンテンツブロッカーを確認してください。'));
            };
            document.head.appendChild(el);
          }));
        }
        return requests.get(url);
      }
      function loadGoogle() {
        return loadScript('https://accounts.google.com/gsi/client');
      }
      async function authorize(selectAccount = false) {
        if (!window.google?.accounts?.oauth2) {
          status('Googleに接続しています…');
          await loadGoogle();
        }
        const reconnect = !!state.sheet && !selectAccount && !chooseAccount;
        return new Promise((resolve, reject) => {
          const fail = error => reject(new Error(error?.type === 'popup_closed' ? 'Googleの接続をキャンセルしました。' :
            error?.type === 'popup_failed_to_open' ? 'ポップアップが開きませんでした。許可してからもう一度接続してください。' :
            'Googleに接続できませんでした。利用するアカウントを確認してください。'));
          const client = google.accounts.oauth2.initTokenClient({
            client_id: APP_CONFIG.clientId, scope, include_granted_scopes: false,
            error_callback: fail,
            callback: response => {
              const lifetime = Number(response.expires_in);
              if (!response.access_token || !Number.isFinite(lifetime) || lifetime <= 60 ||
                  !google.accounts.oauth2.hasGrantedAllScopes(response, scope)) return fail();
              setSession({token:response.access_token, until:Date.now() + (lifetime - 60) * 1000});
              chooseAccount = false;
              if (state.sheet && !operation) {
                startAudit('Google再接続');
                endAudit('完了','接続先を維持しました。再接続によるデータの送信はありません。');
                renderHistory(state.sheet.id);
              }
              status(state.sheet ? '再接続しました。「' + state.sheet.name + '」を引き続き使えます。' :
                'ログインしました。シートを選択するか、新規作成してください。');
              resolve();
            }
          });
          status('Googleでログインを完了してください。');
          client.requestAccessToken({prompt:reconnect ? '' : 'select_account'});
        });
      }

      async function picker() {
        if (!onlineSession()) throw new Error('Googleに再接続してください。');
        const identity = session;
        status('Google Pickerを準備しています…');
        await loadScript('https://apis.google.com/js/api.js');
        await new Promise((resolve, reject) => {
          const fail = () => reject(new Error('Pickerを読み込めません。もう一度お試しください。'));
          gapi.load('picker', {callback: resolve, onerror: fail, timeout: 15000, ontimeout: fail});
        });
        const chosen = await new Promise((resolve, reject) => {
          const view = new google.picker.DocsView(google.picker.ViewId.SPREADSHEETS)
            .setMimeTypes('application/vnd.google-apps.spreadsheet');
          const dialog = new google.picker.PickerBuilder()
            .addView(view)
            .setAppId(APP_CONFIG.project)
            .setDeveloperKey(APP_CONFIG.pickerKey)
            .setOAuthToken(identity.token)
            .setOrigin(location.origin)
            .setLocale('ja')
            .setCallback(data => {
              if (data.action === 'loaded') return;
              if (data.action === google.picker.Action.PICKED) resolve(data.docs[0]);
              else if (data.action === google.picker.Action.CANCEL) resolve(null);
              else if (data.action === 'error') reject(new Error('Pickerでファイルを開けませんでした。'));
              else return;
              dialog.dispose();
            }).build();
          dialog.setVisible(true);
        });
        if (!chosen) return status('選択をキャンセルしました。');
        await connect(chosen.id);
      }

      async function api(path, payload) {
        if (!onlineSession()) throw new Error('端末の下書きを保持しています。オンラインでGoogleに再接続してください。');
        if(payload){resumeOnActivity();readOnlySession.post_attempts++;keepCheck();}
        const res = await fetch(googleBase + path, {
          method: payload ? 'POST' : 'GET',
          headers: { Authorization: 'Bearer ' + session.token, 'Content-Type': 'application/json' },
          body: payload ? JSON.stringify(payload) : undefined,
          cache: 'no-store', signal: AbortSignal.timeout(30000)
        });
        if (res.status === 401) {
          setSession(null);
          throw new Error('ログイン期限が切れました。再接続後に保存してください。');
        }
        if (!res.ok) {
          const detail = await res.json().catch(() => ({}));
          const reason = res.status === 403 ? 'このアカウントの編集権限を確認し、Pickerから選び直してください。' :
            res.status === 404 ? 'シートが見つかりません。アカウントを確認してください。' :
            detail.error?.message || '通信を確認してください。';
          throw new Error('Google Sheets (' + res.status + ') ' + reason);
        }
        if(payload){readOnlySession.post_ok++;keepCheck();}
        return res.json();
      }


      // Compare all three tables, including edits made directly in Google Sheets.
      async function fingerprint(values) {
        // Sheets omits trailing empty cells and rows.
        const normalized = values.map(table => {
          const rows = table.map(cells => {
            const row = cells.map(v => String(v ?? ''));
            while (row.length && !row.at(-1)) row.pop();
            return row;
          });
          while (rows.length && !rows.at(-1).length) rows.pop();
          return rows;
        });
        const bytes = new TextEncoder().encode(JSON.stringify(normalized));
        const digest = await crypto.subtle.digest('SHA-256', bytes);
        return Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2,'0')).join('');
      }

      function parseTables(values) {
        const seen = [new Set(), new Set(), new Set()];
        const [songs, events, rows] = values.map((table, i) => {
          if (!headers[i].every((name,k) => table[0]?.[k] === name)) {
            throw new Error('「' + tabs[i] + '」の見出しが違います。舞台裏セトリ専用のシートを選んでください。');
          }
          return table.slice(1).map((cells, r) => {
            if (!cells.some(x => x !== '' && x != null)) return null;
            const record = Object.fromEntries(headers[i].map((h,k) => [h,String(cells[k] ?? '')]));
            const key = i === 0 ? record.song_id : i === 1 ? record.event_id : JSON.stringify([record.event_id,record.row_id]);
            const invalid = () => { throw new Error('「' + tabs[i] + '」' + (r+2) + '行目のID、区分、秒数、または更新版を確認してください。'); };
            if (!key.trim() || seen[i].has(key)) invalid();
            if (i === 0 && (!record.title.trim() || !['曲','SE','その他'].includes(record.type))) invalid();
            if (i === 2) {
              if (!record.row_id.trim() || !seen[1].has(record.event_id) || !['曲','SE','MC','EC','その他'].includes(record.type)) invalid();
              if (!/^(true|false)?$/i.test(record.locked)) invalid();
              record.locked = record.locked.toUpperCase() === 'TRUE';
            }
            for (const col of ['duration_sec','intro_sec','slot_sec','revision','order_no']) {
              if (!(col in record) || (col === 'intro_sec' && record[col] === '')) continue;
              if (!/^\d+$/.test(record[col]) || !Number.isSafeInteger(+record[col])) invalid();
              record[col] = Number(record[col]);
              if ((col === 'revision' || col === 'order_no') && !record[col]) invalid();
            }
            seen[i].add(key);
            return record;
          }).filter(Boolean);
        });
        return {songs, events, rows};
      }

      function blankDraft(artistName) {
        const date = new Date().toLocaleDateString('sv-SE');
        const event_id = 'EV_' + date.replaceAll('-','') + '_' + crypto.randomUUID().slice(0,8);
        return { artistName, songs:[], rows:[], selectedEventId:event_id, events:[
          {event_id,date,venue:'',event_name:'新規公演',slot_sec:1500,copied_from:'',revision:1,updated_at:new Date().toISOString()}
        ] };
      }

      async function readRemote(id) {
        if (!/^[\w-]+$/.test(id)) throw new Error('シートIDが不正です。');
        const path = '/' + id;
        const metadata = await api(path + '?fields=properties(title),sheets(properties(sheetId,title,gridProperties(rowCount,columnCount)))');
        const grids = tabs.map(title => metadata.sheets.find(s => s.properties.title === title)?.properties);
        if (grids.some((g,i) => !g?.gridProperties || g.gridProperties.columnCount < headers[i].length)) {
          throw new Error('「曲マスター」「公演」「公演明細」の3タブが必要です。新しい専用シートを作成できます。');
        }
        const params = new URLSearchParams({valueRenderOption:'FORMULA'});
        tabs.forEach((title,i) => params.append('ranges', "'" + title + "'!A:" + ['J','H','O'][i]));
        const {valueRanges} = await api(path + '/values:batchGet?' + params);
        const values = valueRanges.map(v => v.values || []);
        return {grids, values, name:metadata.properties.title, data:parseTables(values), hash:await fingerprint(values)};
      }

      // Store accepted remote snapshots outside the rolling ten-draft shelf.
      const continuityKey=id=>'confirmed:'+id;
      const continuity=new Map();
      const currentRisk=()=>continuity.get(state.sheet?.id);
      function paintContinuity(){
        const risk=currentRisk();
        $('loss-alert').hidden=!risk;
        $('loss-message').textContent=risk?.message||'';
        $('loss-review').disabled=busy||!onlineSession();
        $('loss-open').disabled=busy||!onlineSession()||!!state.sheet?.pendingCheck;
        $('loss-status').textContent=risk?.message||'この端末の前回の記録とGoogleの3表を比較します。';
      }
      function findLoss(base,remote){
        if(!base||base.hash===remote.hash)return null;
        const old=parseTables(base.tables),next=remote.data;
        const diff=changesForSave(old,next);
        const byId=new Map(next.events.map(e=>[e.event_id,e]));
        const missing=old.events.filter(e=>!byId.has(e.event_id));
        const rollback=old.events.filter(e=>byId.get(e.event_id)?.revision<e.revision);
        const changed=Object.values(diff.totals).some(d=>d.deleted||d.updated);
        if(!changed&&!rollback.length)return null;
        const counts=Object.values(diff.totals).map((d,i)=>tabs[i]+' '+d.before+' → '+d.after).join(' ／ ');
        const lines=[...missing.map(e=>'公演なし　'+e.date+' '+e.event_name+'　'+e.event_id),
          ...rollback.map(e=>'巻き戻り　'+e.event_name+'　rev.'+e.revision+' → '+byId.get(e.event_id).revision)];
        return {message:'前回からの変更を確認するまで保存を保留中です。'+counts,
          details:[...lines,diff.text,...diff.details].join('\n')};
      }
      async function acceptBaseline(id,remote,head,reason){
        if(head?.hash!==remote.hash){
          const entry={id,hash:remote.hash,tables:tables(remote.data),at:nowISO(),reason};
          await snapshotStore(continuityKey(id),[entry],head?.hash||null);
          if((await snapshotStore(continuityKey(id)))[0]?.hash!==entry.hash)
            throw Error('比較基準の保存を確認できません。');
        }
        continuity.delete(id);
        paintContinuity();
      }
      // Only count explicitly staged, unchanged copies. The stored Google baseline remains intact.
      function pendingLoss(head,remote,draft){
        const mark=draft?.sheet?.stagedRecovery;
        if(!head||!Array.isArray(mark?.ids)||mark.base!==head.hash||mark.remote!==remote.hash||!draft.sheet.dirty)
          return findLoss(head,remote);
        const projected=structuredClone(remote.data),original=parseTables(head.tables);
        for(const id of mark.ids){
          if(!original.events.some(e=>e.event_id===id)||projected.events.some(e=>e.event_id===id))continue;
          const subset=data=>({songs:[],events:data.events.filter(e=>e.event_id===id),rows:data.rows.filter(r=>r.event_id===id)});
          const restored=subset(draft);
          if(changesForSave(subset(original),restored).details.length)continue;
          projected.events.push(...restored.events);
          projected.rows.push(...restored.rows);
        }
        return findLoss(head,{data:projected,hash:remote.hash});
      }
      function planMissing(draft,remote,head,picks){
        const next=structuredClone(draft);
        const all=[...next.events,...remote.data.events],ids=new Set(all.map(e=>e.event_id)),titles=new Set(all.map(eventKey));
        const old=next.sheet.stagedRecovery;
        const staged=new Set(old&&old.base===head?.hash&&old.remote===remote.hash?old.ids:[]);
        for(const {ev,rows} of picks){
          if(ids.has(ev.event_id)||titles.has(eventKey(ev)))throw Error('同じ公演を複数選択しています。復元する版を1つ選んでください。');
          ids.add(ev.event_id);titles.add(eventKey(ev));staged.add(ev.event_id);
          next.events.push(structuredClone(ev));next.rows.push(...structuredClone(rows));
        }
        next.sheet={...next.sheet,dirty:true,restored:true,draftEdited:nowISO(),draftSince:next.sheet.draftSince||nowISO(),
          stagedRecovery:{base:head?.hash,remote:remote.hash,ids:[...staged]}};
        const diff=changesForSave(draft,next).totals;
        if(diff.events.added!==picks.length||diff.rows.added!==picks.reduce((n,p)=>n+p.rows.length,0)||
          Object.values(diff).some(t=>t.deleted||t.updated))throw Error('復元対象以外に変更があります。');
        return next;
      }
      function requireSameSource(a,b){
        if(a.hash!==b.hash||a.name!==b.name)throw Error('確認中にデータが変わりました。最初から確認してください。');
      }
      async function inspectBaseline(id,remote,saved,adopt=false){
        try{
          let [head]=await snapshotStore(continuityKey(id));
          // Import a clean pre-v33 draft only if its content matches its remote fingerprint.
          if(!head&&saved?.sheet?.id===id&&!saved.sheet.dirty&&!saved.sheet.pendingCheck&&
              saved.sheet.hash===await fingerprint(tables(saved))){
            await acceptBaseline(id,{hash:saved.sheet.hash,data:saved},null,'更新前の同期済みデータ');
            [head]=await snapshotStore(continuityKey(id));
          }
          if(!head&&saved?.sheet?.id===id){
            const backed=(await snapshotStore(id)).find(x=>x.kind==='自動・保存完了後'&&x.data?.sheet_id===id&&!x.data.pending_check);
            if(backed){
              const data=parseTables(backed.data.tables);
              if(await fingerprint(backed.data.tables)===backed.data.base_hash){
                await acceptBaseline(id,{data,hash:backed.data.base_hash},null,'保存後バックアップ');
                [head]=await snapshotStore(continuityKey(id));
              }
            }
          }
          const risk=pendingLoss(head,remote,saved);
          if(risk)continuity.set(id,risk);
          else if(!head||(adopt&&(!saved?.sheet?.stagedRecovery||!findLoss(head,remote))))await acceptBaseline(id,remote,head,'Google読込・照合');
          else continuity.delete(id);
          paintContinuity();
          return {head,risk};
        }catch(err){
          continuity.set(id,{message:'前回の基準を読み書きできません。端末の空き容量と他のタブを確認し、再照合してください。'});
          paintContinuity();
          throw err;
        }
      }
      // Restoration only adds entirely missing performances. Existing rows are immutable here.
      async function reviewContinuity(imports=[],notice=''){
        const s=state.sheet,id=s.id,dialog=$('loss-dialog');
        if(s.pendingCheck||externalChange||!$('profile-notice').hidden)throw Error('照合待ち・別タブの変更・設定の未保存を先に確認してください。');
        const key=draftKey(id),before=localStorage.getItem(key);
        const remote=await readRemote(id);
        const {head,risk}=await inspectBaseline(id,remote,state,true);
        const same=remote.hash===s.hash&&remote.name===s.name;
        const sources=await snapshotStore(continuityKey(id));
        const older=await snapshotStore(id);
        const protectedEvents=await snapshotStore(protectedKey(id));
        const choices=new Map(),used=new Set([...state.events,...remote.data.events].map(e=>e.event_id));
        const titles=new Set([...state.events,...remote.data.events].map(eventKey));
        const master=new Map(state.songs.map(t=>[t.song_id,t]));
        const list=$('loss-list');
        list.replaceChildren();
        let skipped=0,examined=0,existing=0,excluded=0;
        for(const entry of [...imports,...protectedEvents,...sources,...older]){
          let data;
          try{
            if(entry.data){if(entry.data.sheet_id!==id||entry.data.pending_check){excluded++;continue;}data=parseTables(entry.data.tables);}
            else {if(entry.id!==id)continue;data=parseTables(entry.tables);}
          }catch{skipped++;continue;}
          for(const ev of data.events){
            examined++;if(used.has(ev.event_id)){existing++;continue;}
            const rows=data.rows.filter(r=>r.event_id===ev.event_id).sort((a,b)=>a.order_no-b.order_no);
            if(titles.has(eventKey(ev))||rows.some((r,i)=>r.order_no!==i+1||
                (r.type==='曲'&&!r.song_id)||(r.song_id&&(!master.has(r.song_id)||
                !data.songs.some(song=>song.song_id===r.song_id&&song.title===master.get(r.song_id).title&&song.type===master.get(r.song_id).type))))){skipped++;continue;}
            const variant=JSON.stringify([ev,rows]);
            const group=choices.get(ev.event_id)||new Map();
            choices.set(ev.event_id,group);
            const item=group.get(variant)||{ev,rows,sources:[],total:rows.reduce((n,r)=>n+r.duration_sec,0)};
            item.sources.push((entry.kind||'照合基準')+'　'+jst(entry.at||entry.data?.created_at));
            group.set(variant,item);
          }
        }
        const candidates=[];
        for(const [eventId,group] of choices){
          const versions=[...group.values()],base=versions[0],{ev}=base;
          const card=document.createElement('section'),label=document.createElement('label'),toggle=document.createElement('input');
          toggle.type='checkbox';toggle.disabled=!same;
          label.append(toggle,' '+ev.date+'　'+ev.event_name+'　'+versions.length+'種類 ／ バックアップ '+versions.reduce((n,v)=>n+v.sources.length,0)+'件');
          card.append(label);
          for(const [i,v] of versions.entries()){
            const heading=document.createElement('label'),box=document.createElement('details'),summary=document.createElement('summary'),preview=document.createElement('p');
            const radio=document.createElement('input');
            if(versions.length>1){
              radio.type='radio';radio.name='restore-'+eventId;radio.disabled=!same;radio.checked=!i;
              radio.onchange=()=>{toggle.checked=true;};heading.append(radio);
            }
            heading.append(' rev.'+v.ev.revision+'　'+v.rows.length+'行 ／ '+formatSec(v.total)+'　'+v.sources.length+'件');
            const diff=(a,b)=>Object.keys({...a,...b}).filter(k=>a?.[k]!==b?.[k]).map(k=>k+' '+(a?.[k]??'—')+' → '+(b?.[k]??'—')).join('、');
            const changes=i?[diff(ev,v.ev),...Array.from({length:Math.max(base.rows.length,v.rows.length)},(_,k)=>{
              const d=diff(base.rows[k],v.rows[k]);return d?(k+1)+'行目 '+d:'';
            })].filter(Boolean):[];
            summary.textContent=(changes.length?'先頭候補との差・':'')+'曲順・保存日時　'+v.sources[0];
            preview.textContent=[v.ev.venue+' ／ '+eventId,...changes,...v.rows.map(r=>[r.order_no,r.type,r.title,formatSec(r.duration_sec),r.track_no?'Track '+r.track_no:''].join('　')),...v.sources].join('\n');
            box.append(summary,preview);card.append(heading,box);
            candidates.push({...v,toggle,radio:versions.length>1?radio:null});
          }
          list.append(card);
        }
        $('loss-title').textContent=remote.name+'　ID末尾 '+id.slice(-8);
        $('loss-details').textContent=(risk?risk.message+'\n前回 '+jst(head.at)+'\n'+risk.details:'前回からの未承認の減少・変更はありません。')+
          (same?'':'\n端末の基準とシートが違います。下書きの退避後、シートから再読み込みして再確認してください。')+
          (skipped?'\n同名公演・曲マスターの相違などで除外した候補があります。':'');
        $('loss-empty').hidden=!!choices.size;
        $('loss-sources').textContent='照合記録 '+sources.length+'件 ／ バックアップ '+older.length+'件 ／ 別枠保護 '+protectedEvents.length+'版 ／ JSON '+imports.length+'件。'+
          ' 調査した延べ '+examined+'公演のうち登録済み '+existing+'、同名・曲情報の差異や読取エラー '+skipped+'、対象外の記録 '+excluded+'件。';
        $('loss-empty').textContent=(!examined?'読み取れる公演記録がありません。':existing===examined&&!skipped?
          '確認できた公演はすべて端末またはシートにあります。':'条件に合う復元候補はありません。')+
          ' 以前の端末や過去のJSON、Googleの変更履歴もご確認ください。';
        const picker=$('loss-import'),feedback=$('loss-import-status');
        picker.value='';picker.disabled=false;feedback.textContent=notice;
        let discovered=null;
        picker.onchange=async()=>{
          const files=[...picker.files];picker.value='';
          if(!files.length)return;
          picker.disabled=true;feedback.textContent='バックアップを検証しています…';
          try{
            if(files.length+imports.length>10||files.some(f=>f.size>10000000))throw Error('10件まで、各10MB以内のJSONを選択してください。');
            const more=[];
            for(const file of files){
              const data=JSON.parse((await file.text()).replace(/^\uFEFF/,''));
              validateBackup(data);
              more.push({kind:'選択したJSON',data});
            }
            if(!dialog.open||state.sheet!==s||picker.onchange!==handler)return;
            discovered=[...imports,...more];dialog.close('scan');
          }catch(e){if(dialog.open&&picker.onchange===handler){feedback.textContent='読み込みを中止しました。'+(e instanceof SyntaxError?'JSONを確認してください。':e.message);picker.disabled=false;}}
        };
        const handler=picker.onchange;
        const selected=()=>candidates.filter(o=>o.toggle.checked&&(!o.radio||o.radio.checked));
        const approve=$('loss-consent'),word=$('loss-word'),restoreWord=$('restore-word');
        restoreWord.value='';$('loss-accept').onclick=()=>dialog.close('accept');
        approve.hidden=!risk;word.value='';
        const update=()=>{
          const n=selected().length;
          $('loss-count').textContent='復元候補 '+choices.size+'公演　選択 '+n+'公演　未選択 '+(choices.size-n)+'公演。復元しても残る削除・変更は承認されません。';
          $('loss-restore').disabled=!same||!n||restoreWord.value.trim()!=='復元';
          $('loss-accept').disabled=!same||!!n||!risk||word.value.trim()!=='確認済み';
          $('loss-restore').textContent=n?n+'公演を下書きに復元':'復元する公演を選択';
          $('restore-preview').textContent=n?changesForSave(state,planMissing(state,remote,head,selected())).text:'';
        };
        function redraw(){
          try{update();}catch(e){$('loss-restore').disabled=$('loss-accept').disabled=true;$('restore-preview').textContent=e.message;}
        }
        list.onchange=()=>{word.value=restoreWord.value='';redraw();};
        word.oninput=restoreWord.oninput=redraw;redraw();
        const action=await chooseDialog(dialog,'loss-cancel','loss-restore');
        picker.onchange=null;
        if(action==='scan'&&discovered)return reviewContinuity(discovered,'選択したJSONを含めて再検索しました。プレビューのみで、端末・シートに復元していません。');
        const picks=selected(),restore=action==='continue';
        if(!same||!(restore?picks.length&&restoreWord.value.trim()==='復元':
          action==='accept'&&risk&&!picks.length&&word.value.trim()==='確認済み'))return;
        const next=restore?planMissing(state,remote,head,picks):state;
        const preview=picks.map(({ev,rows})=>ev.date+'　'+ev.event_name+'　'+rows.length+'行　'+
          formatSec(rows.reduce((sum,r)=>sum+r.duration_sec,0))+'\n'+rows.map(r=>r.order_no+' '+r.type+' '+r.title+' '+formatSec(r.duration_sec)+' '+(r.track_no||'')).join('\n'));
        if(!await ask(restore?'選んだ公演だけを端末に復元しますか？':'残っている削除・変更をすべて承認しますか？',
            [remote.name,...(restore?[...preview,changesForSave(state,next).text]:[risk.details])].join('\n'),
            (restore?'未選択の差分は承認されません。':'現在のGoogleの内容を比較基準にします。公演の復元は行いません。')+
            '端末を退避します。Googleへの送信はありません。',restore?'退避して下書きに追加':'削除・変更を承認',true))return;
        const fresh=await readRemote(id);
        const stable=()=>state.sheet===s&&!externalChange&&localStorage.getItem(key)===before;
        requireSameSource(remote,fresh);
        if(!stable()||(await snapshotStore(continuityKey(id)))[0]?.hash!==head?.hash)throw Error('比較基準が変わりました。再確認してください。');
        await captureBackup(true,null,null,'自動・前回との差の承認前');
        if(!stable())throw Error('別タブの変更を検出しました。');
        if(picks.length){
          storeVerified(recoveryKey(id),draftBackup());
          switchDraft(next);
          await inspectBaseline(id,remote,next);
        }else await acceptBaseline(id,remote,head,'利用者が差分を確認');
        forgetProof();
        status(picks.length?(currentRisk()?'選んだ公演を下書きに復元しました。未解決の差分があります。保存は保留中です。':'選択した公演を端末に追加しました。未送信です。変更内容を確認してから保存してください。'):'比較基準を更新しました。Googleには送信していません。');
        showToast(picks.length?'下書きに復元しました。Googleには未送信です':'前回との差を確認しました');
      }
      $('loss-review').onclick=$('loss-open').onclick=()=>run(reviewContinuity);
      async function checkOnReconnect(s,activeSession){
        if(!s||s.pendingCheck||s!==state.sheet||activeSession!==session||!onlineSession())return;
        if(busy){setTimeout(()=>checkOnReconnect(s,activeSession),400);return;}
        try{
          const remote=await readRemote(s.id);
          if(!busy&&s===state.sheet&&session===activeSession)await inspectBaseline(s.id,remote,state);
        }catch{if(s===state.sheet)$('loss-status').textContent='接続時の確認が未完了です。シートと照合してください。';}
      }


      async function connect(id, reload = false) {
        status('3タブを確認しています…');
        const remote = await readRemote(id);
        const saved = loadState(id);
        await inspectBaseline(id,remote,saved,true);
        if (!reload && saved?.sheet.dirty) {
          switchDraft(saved);
          if (saved.sheet.hash !== remote.hash) return flagConflict(remote);
          status('この端末の未同期の下書きを復元しました。「全公演をシートに保存」で反映できます。');
          return;
        }
        const next = blankDraft(saved?.artistName || '');
        next.songs = remote.data.songs;
        if (remote.data.events.length) {
          Object.assign(next,remote.data);
          next.selectedEventId = next.events.find(e => e.event_id === saved?.selectedEventId)?.event_id || next.events[0].event_id;
        }
        next.sheet = {id, name:remote.name, hash:remote.hash, dirty:!remote.data.events.length};
        if (saved?.sheet.hash===remote.hash && saved.sheet.preservation && !saved.sheet.pendingCheck)
          next.sheet.preservation=saved.sheet.preservation;
        switchDraft(next);
        status('読み込み完了　曲 ' + next.songs.length + '件 / 公演 ' + remote.data.events.length + '件 / 明細 ' + next.rows.length + '行' +
          (next.sheet.dirty ? '\n空の公演を下書きとして用意しました。' : ''));
      }

      function rowData(table) {
        return table.map(row => ({values:row.map(v => v == null || v === '' ? {} : {
          userEnteredValue: typeof v === 'number' ? {numberValue:v} : {stringValue:String(v)}
        })}));
      }

      async function createSheet() {
        const name = $('sheet-name').value.trim();
        if (!name) throw new Error('シート名を入力してください。例　グループ名_セットリスト');
        const copy = $('copy-current').checked;
        if(copy&&state.demo&&!/(テスト|demo|test|デモ)/i.test(name))throw Error('デモのコピーにはテスト用と分かるファイル名を付けてください。');
        if (copy && !await approveTracks(state.events,'新規シート作成')) return;
        if (copy && !confirm('現在の曲・全公演・内部メモを新しい「' + name + '」にコピーしますか？')) return;
        const values = copy ? tables(state) : headers.map(h => [h]);
        parseTables(values);
        status('専用シートを作成しています…');
        const created = await api('?fields=spreadsheetId', {
          properties:{title:name, locale:'ja_JP',timeZone:'Asia/Tokyo'},
          sheets: tabs.map((title,i) => ({
            properties:{title, gridProperties:{frozenRowCount:1, rowCount:Math.max(1000,values[i].length), columnCount:26}},
            data:[{rowData:rowData(values[i])}]
          }))
        });
        await connect(created.spreadsheetId);
      }

      function flagConflict(remote) {
        endAudit('競合','Google側の変更を検出しました。保存を中止しました。');
        sheetPhase = '';
        setlistResult('Google側で変更があったため、保存を中止しました。','error');
        conflict = {id:state.sheet.id,hash:remote.hash};
        $('conflict-banner').classList.remove('hidden');
        activeTab = 'editor';
        renderTabs();
        closeSheets();
        $('conflict-banner').scrollIntoView({block:'center'});
        showToast('Google側の変更を検出したため保存を止めました');
      }

      async function finishSheetCheck(remote) {
        const s = state.sheet;
        recordStage('保存前後の既存データを確認');
        const preservation=s.beforeWrite ? verifyWrite(parseTables(s.beforeWrite),state,remote.data) : null;
        if (preservation && !preservation.matched) throw new Error(preservation.text);
        if (preservation) preservation.verified_at=new Date().toISOString();
        state.sheet = {id:s.id, name:remote.name, hash:remote.hash, dirty:false, preservation};
        if (!persistState(false)) {
          state.sheet = s;
          throw new Error('シートとの一致を確認しましたが、端末に保存状態を記録できませんでした。');
        }
        conflict = null;
        $('conflict-banner').classList.add('hidden');
        sheetPhase = '';
        renderAll();
        const list = snapshot(state,state.selectedEventId);
        const changes = s.changes;
        let message = '保存完了・Googleシートと全公演の照合一致　' + state.events.length + '公演・明細' + state.rows.length +
          '行' + (list ? '\n表示中の公演 ' + setlistSummary(list) : '');
        // The read-back fingerprint matched the entire payload, including non-order fields.
        if (changes) {
          message += '\n保存前 → Googleから再取得後\n' + changes.text + '\n3つの表すべてが送信内容と一致しました。';
          message+='\n'+(preservation?.text || '旧版で送信したため保存前との比較は未確認です。');
          try { storeVerified(auditKey(s.id),{at:new Date().toISOString(),name:remote.name,result:message,details:changes.details}); }
          catch { message += '\n端末の空き容量が不足しています。検証レポートを別途保存してください。'; }
        }
        // Sheet success is final. A local snapshot failure must never initiate another Google write.
        recordStage('保存後の自動バックアップと読み戻し');
        try{
          const [base]=await snapshotStore(continuityKey(s.id));
          if(base&&base.hash!==s.verifiedBaseline&&base.hash!==s.beforeHash&&base.hash!==remote.hash&&findLoss(base,remote))
            await inspectBaseline(s.id,remote,state);
          else await acceptBaseline(s.id,remote,base,'保存後の全件照合');
        }catch{
          continuity.set(s.id,{message:'Google保存済み。比較基準を保存できません。再送せずシートと照合してください。'});
          paintContinuity();
        }
        let snapshotOK=false,afterBackup={at:nowISO(),matches:false,kind:'自動・保存完了後'};
        try {
          afterBackup=await captureBackup(true,null,null,'自動・保存完了後');
          snapshotOK=true;
          message+='\n保存完了後のバックアップを読み戻し、3表すべての一致を確認しました。';
        } catch {
          recordStage('保存後のバックアップ要確認');
          message+='\n端末のバックアップを確認できません。「最終報告を作成」からバックアップだけ再試行してください。Googleへの再送は不要です。';
        }
        const proof = {...inspection(state,remote.data),phase:'after_save',changes,preservation};
        const previous=readRun();
        if (s.beforeHash!==previous.hash) keepRun({run_id:crypto.randomUUID(),pendingPhone:previous.pendingPhone});
        endAudit('完了',message,{...proof,matched:true});
        setlistResult(message,'ok','Googleシート・保存後の全公演',proof);
        const checked=readRun();
        checked.backups={before:s.beforeBackup||null,after:afterBackup,verification_id:checked.after?.verification_id};
        keepRun(checked);
        status('「' + remote.name + '」に保存済みです。シートから読み戻して照合しました。');
        showToast(snapshotOK?'Google保存・照合・バックアップ完了':'Google保存済み。バックアップを確認してください');
      }

      async function matchesPendingSave(remote) {
        const s = state.sheet;
        return s.pendingCheck && remote.name===s.name && remote.hash === s.hash && await fingerprint(tables(state)) === remote.hash;
      }

      async function checkSelectedSheet() {
        const s = state.sheet;
        const ev = getCurrentEvent();
        if (!s || !ev) return;
        startAudit('手動照合');
        recordStage('再取得・全項目照合');
        setlistResult('シートから読み込んでいます…','pending');
        let remote;
        try { remote = await readRemote(s.id); }
        catch (err) {
          setlistResult('シートとの照合ができませんでした。下書きは保持しています。','pending');
          throw err;
        }
        if (await matchesPendingSave(remote)) return finishSheetCheck(remote);
        await inspectBaseline(s.id,remote,state,true);
        recordStage('3表・全項目を比較');
        const list = snapshot(state,ev.event_id);
        if(s.hash===remote.hash){rememberHistoryBase(remote.data);renderSidebar();}
        const report = inspection(state,remote.data);
        report.phase='manual_check';
        if (s.hash===remote.hash && !s.dirty && s.preservation && !report.changes.details.length && s.name===remote.name) report.preservation=s.preservation;
        report.sheet_name=remote.name;
        const renamed = remote.name!==s.name;
        const order = orderDifference(list,snapshot(remote.data,ev.event_id));
        const different = !!(report.changes.details.length || order || s.pendingCheck || renamed);
        const summary = report.groups.map(g=>g.table+'　一致 '+g.matched+' ／ 不一致 '+g.mismatched).join('\n');
        const message = [different ? 'シートと不一致　端末 → シート' : '全公演・曲マスターがシートと一致　表示中 '+setlistSummary(list),
          '表示中の公演の明細　一致 '+report.selected_matched_rows+'行 ／ 不一致 '+report.selected_mismatched_rows+'行',
          summary,report.changes.details.length ? report.changes.text : '',order,
          renamed ? '保存先の名前が変わりました。シート連携で確認してください。' : '',s.pendingCheck ? '送信内容と完全一致していません。下書きを保持しています。' :
          s.dirty ? '未同期の下書きを保持しています。' : '',
          report.preservation ? '直近の保存時　'+jst(report.preservation.verified_at)+'\n'+report.preservation.text : '',
          ...report.changes.details].filter(Boolean).join('\n');
        setlistResult(message,different?'error':'ok','Googleシート・全公演と曲マスター（全項目）',report);
        endAudit(different?'不一致':'完了',different ? '端末 → シートの差分' : '全項目一致',{...report,matched:!different});
        status(message,different);
      }

      async function saveSheet(force = false) {
        clearRowUndo();
        const s = state.sheet;
        if (!$('profile-notice').hidden) throw new Error('アーティスト名と用途の設定を保存してください。');
        if (externalChange) throw new Error('ほかのタブで変更があります。下書きを退避し、再読み込みしてください。');
        if (!s || !persistState(false)) return;
        if (force && (!conflict || conflict.id !== s.id ||
            !confirm('「' + s.name + '」の3タブ全体をこの端末の下書きで上書きします。Google側の変更は失われます。続けますか？'))) return;
        startAudit('Google保存');
        showSheetPhase(s.pendingCheck ? 'checking' : 'preparing');
        const remote = await readRemote(s.id);
        if (await matchesPendingSave(remote)) return finishSheetCheck(remote);
        const prior=await inspectBaseline(s.id,remote,state);
        if(prior.risk)throw Error(prior.risk.message+' 「前回との差・選択復元」を開いてください。');
        if (s.pendingCheck && !force) return flagConflict(remote);
        if (remote.hash !== (force ? conflict.hash : s.hash)) return flagConflict(remote);
        const next = structuredClone(state);
        if (!await approveTracks(next.events,'Google保存')) {
          endAudit('キャンセル','Track Noの重複を確認して送信を中止しました。');
          sheetPhase='';showToast('Google送信を中止しました。下書きは維持しています。');return;
        }
        // Bind the measured draft to the payload before the save stamps revisions and timestamps.
        const phoneDraft=readRun().pendingPhone;
        const sameDraft=phoneDraft && phoneDraft.event_id===next.selectedEventId &&
          phoneDraft.source_hash===await fingerprint(tables(next));
        const revisions = new Map(remote.data.events.map(e => [e.event_id, e]));
        const timestamp = new Date().toISOString();
        const edited = new Set(changesForSave(remote.data,next).eventIds);
        for (const e of next.events) {
          const prior = revisions.get(e.event_id);
          const changed = edited.has(e.event_id);
          if (changed) {
            e.revision = prior ? Math.max(e.revision,prior.revision) + 1 : s.restored ? Math.max(1,e.revision) : 1;
            e.updated_at = timestamp;
          }
        }
        const values = tables(next);
        const mismatch = allOrdersDifference(state,parseTables(values));
        if (mismatch) throw new Error('送信前の照合で不一致があり、保存を中止しました。\n' + mismatch);
        const hash = await fingerprint(values);
        if(sameDraft&&readRun().pendingPhone===phoneDraft){
          phoneDraft.save_hash=hash;
          phoneDraft.saved_revision=next.events.find(e=>e.event_id===next.selectedEventId)?.revision;
          keepRun(readRun());
        }
        const purpose = sheetProfile(s.id).purpose;
        recordStage('保存予定の差分を確認');
        const changes = changesForSave(remote.data,next);
        if (purpose !== 'test' || remote.name !== s.name || purposeWarning(remote.name,purpose) ||
            changes.details.length || force || s.restored) {
          recordStage('変更内容の承認待ち');
          if (!await reviewDestination(remote,next,purpose,force,changes)) {
            endAudit('キャンセル','送信前に中止しました。');
            sheetPhase = '';
            resetOrderCheck();
            status('保存をキャンセルしました。Googleシートへの送信はありません。');
            showToast('保存をキャンセルしました');
            return;
          }
          recordStage('保存内容を承認');
        }
        let beforeBackup={at:nowISO(),matches:false,kind:'自動・送信前の端末'};
        if (!s.pendingCheck) {
          recordStage('送信前の自動バックアップ');
          try { beforeBackup=await captureBackup(false,remote,changes); }
          catch {
            sheetPhase='';
            resetOrderCheck();
            const proceed=await ask('端末内に自動バックアップできません',remote.name,
              '保存領域の空き容量を確認してください。キャンセルすると、下書きをJSONに保存してからやり直せます。','バックアップなしで保存を続ける');
            if (!proceed) return status('保存を中止しました。下書きを保持しています。');
            recordStage('バックアップなしで続行');
          }
        }
        recordStage('送信直前の競合確認');
        const latest=await readRemote(s.id);
        if (latest.hash!==remote.hash || latest.name!==remote.name) return flagConflict(latest);
        remote.grids=latest.grids;
        if (externalChange || sheetProfile(s.id).purpose !== purpose) throw new Error('他のタブまたは設定の変更を検出しました。保存先と変更内容を再確認してください。');
        const checkedBase=await inspectBaseline(s.id,latest,state,true);
        if(checkedBase.risk||externalChange||state.sheet!==s)
          throw Error('比較基準が変わりました。差分を確認してください。');
        const updates = [];
        remote.grids.forEach(({sheetId,gridProperties},i) => {
          const endRowIndex = Math.max(values[i].length,remote.values[i].length);
          if (endRowIndex > gridProperties.rowCount) updates.push({appendDimension:{
            sheetId,dimension:'ROWS',length:endRowIndex-gridProperties.rowCount
          }});
          // One atomic request. The range also clears obsolete trailing values, never formatting.
          updates.push({updateCells:{
            range:{sheetId,startRowIndex:0,startColumnIndex:0,endRowIndex,endColumnIndex:headers[i].length},
            rows:rowData(values[i]),fields:'userEnteredValue'
          }});
        });
        showSheetPhase('saving');
        await api('/' + s.id + ':batchUpdate',{requests:updates});
        // If the read fails, a retry can verify this exact write without a second revision.
        next.sheet = {id:s.id,name:remote.name,hash,dirty:true,pendingCheck:true,changes,
          beforeBackup,verifiedBaseline:checkedBase.head?.hash,beforeHash:latest.hash,beforeWrite:latest.values, draftSince:s.draftSince || timestamp};
        state = next;
        conflict = null;
        $('conflict-banner').classList.add('hidden');
        showSheetPhase('checking');
        persistState(false);
        renderAll();
        let actual;
        try { actual = await readRemote(s.id); }
        catch (err) {
          throw new Error('送信後の照合が未完了です。再送せず「シートと照合」で確認してください。\n' + err.message);
        }
        recordStage('送信内容と33項目を照合');
        const diff = allOrdersDifference(next,actual.data);
        if (diff || actual.hash !== hash || actual.name!==remote.name) {
          const message = '保存後に不一致があります。下書きを保持しています。\n送信内容 → シート\n' +
            (diff || (actual.name!==remote.name?'保存先の名前が変更されました。':'曲順・時間以外の項目に違いがあります。'));
          sheetPhase = '';
          const observed = changesForSave(remote.data,actual.data);
          const verification = inspection(next,actual.data);
          verification.preservation=verifyWrite(latest.data,next,actual.data);
          const unexpected = verification.changes;
          endAudit('不一致',message+'\n'+verification.preservation.text,{...verification,matched:false});
          setlistResult(message + '\n'+verification.preservation.text+'\n保存前 → 再取得後\n' + observed.text +
            '\n送信予定との違い\n' + unexpected.details.join('\n'),'error','Googleシート・保存後の全公演',
            {...verification,changes:observed,planned:changes,unexpected});
          throw new Error(message);
        }
        await finishSheetCheck(actual);
      }

      $('btn-copy-setlist').onclick = () => copySetlist();
      $('btn-copy-json').onclick = () => copySetlist(true);
      $('btn-close-export').onclick = () => $('muse-export').close();
      $('muse-export').onclose = () => {
        $('muse-export-text').value = '';
        $('btn-download-json').onclick = null;
      };
      $('btn-report-check').onclick = () => {
        const ev = getCurrentEvent();
        $('report-target').textContent = [ev.date,ev.event_name,ev.event_id,'rev.' + ev.revision].join(' ／ ') +
          (state.sheet?.dirty ? '（端末の下書き）' : '');
        clearReportResult();
        $('muse-report').showModal();
      };
      $('report-input').oninput = () => { resetFile(); clearReportResult(); };
      $('btn-report-file').onclick = () => $('report-file').click();
      $('report-file').onchange = e => { if (e.target.files.length) loadReportFile(e.target.files); };
      $('muse-report').ondragover = e => {
        if (!e.dataTransfer.types.includes('Files')) return;
        e.preventDefault();
        $('muse-report').classList.add('dragging');
      };
      $('muse-report').ondragleave = () => $('muse-report').classList.remove('dragging');
      $('muse-report').ondrop = e => {
        if (!e.dataTransfer.files.length) return;
        e.preventDefault();
        loadReportFile(e.dataTransfer.files,'ドロップ');
      };
      $('btn-compare-json').onclick = ()=>verifyReport('入力欄');
      $('btn-close-report').onclick = () => $('muse-report').close();
      $('muse-report').onclose = () => {
        resetFile();
        $('report-input').value = '';
        clearReportResult();
      };
      $('btn-check-sheet').onclick = () => onlineSession() ? run(checkSelectedSheet) : openSheets();
      $('profile-artist').oninput = $('sheet-purpose').onchange = profileEdited;
      $('btn-profile').onclick = () => saveProfile($('profile-artist').value,$('sheet-purpose').value);
      $('btn-open-sheets').onclick = openSheets;
      for (const [button,panel] of [['manage-sheet',null],['manage-backup','backup-shelf'],['manage-history','history-panel']]) {
        $(button).onclick=()=>{
          if (busy) return;
          closeSidebar();
          if(!state.sheet&&button==='manage-backup')return $('offline-control').click();
          openSheets();
          if (panel && state.sheet) {
            $(panel).open=true;
            requestAnimationFrame(()=>$(panel).scrollIntoView({block:'start'}));
          }
        };
      }
      $('btn-close-sheets').onclick = closeSheets;
      $('btn-auth').onclick = () => run(() => authorize());
      $('btn-choose-account').onclick = () => run(() => authorize(true));
      $('btn-reconnect').onclick = () => run(async () => {
        await authorize();
        showToast('Googleに再接続しました' + (state.sheet?.pendingCheck ? '。「シートと照合」で再確認できます' :
          state.sheet?.dirty ? '。「進行表をシートに保存」で下書きを同期できます' : ''));
      });
      $('btn-launch-picker').onclick = () => run(picker);
      $('btn-create').onclick = () => run(createSheet);
      $('btn-sheets-push').onclick = () => run(() => saveSheet());
      $('btn-resolve-force-save').onclick = () => run(() => saveSheet(true));
      $('btn-dismiss-conflict').onclick = () => $('conflict-banner').classList.add('hidden');
      $('btn-draft').onclick = () => {
        openSheets();
        $('draft-tools').scrollIntoView({block:'nearest'});
      };
      $('draft-diff').onclick = () => run(reviewDraft);
      $('draft-download').onclick = () => {
        if (!downloadReport(draftBackup(),'backstage-draft')) return;
        status('バックアップのダウンロードを開始しました。保存先をご確認ください。');
      };
      $('backup-preview').onclick = () => run(()=>restoreBackup($('backup-input').value.trim(),'貼り付け'));
      $('draft-restore').onclick = () => $('draft-file').click();
      $('draft-file').onchange = e => {
        const file = e.target.files[0];
        e.target.value = '';
        if (file) run(async()=>restoreBackup(await file.text(),'ファイル選択'));
      };
      $('draft-recover').onclick = () => run(()=>restoreBackup(localStorage.getItem(recoveryKey(state.sheet.id)),'退避データ'));
      $('btn-sheets-pull').onclick = () => run(async()=>{
        if (state.sheet.pendingCheck) return checkSelectedSheet();
        if (state.sheet.dirty) {
          if (!await ask('未同期の下書きがあります',$('draft-summary').textContent,
            '現在の下書きをこのブラウザに退避し、Google側の内容に入れ替えます。退避は直前の1件のみです。別途JSONにも保存できます。',
            '退避して再読み込み')) return status('再読み込みをキャンセルしました。下書きを保持しています。');
          checkpoint();
        }
        await connect(state.sheet.id,true);
      });
      $('btn-local').onclick = () => {
        switchDraft(loadState());
        status('端末用のデータに戻りました。');
      };
      $('btn-logout').onclick = () => {
        setSession(null);
        chooseAccount = true;
        refreshPanel();
        status('このタブの接続を解除しました。端末の下書きとGoogle側の許可は残ります。許可の取り消しは「Googleの接続を管理」から行えます。');
        $('privacy-more').open = true;
      };
      $('local-export').onclick = async () => {
        if (!await closeSheets()) return;
        setAdvanced(true);document.querySelector('[data-tab="export"]').click();
      };


      /* ============================================================
       * 11. オフライン起動の準備＆オフライン検知
       * ============================================================ */
      // Keep the current document open until the user chooses to apply a cached release.
      const updateViewKey = 'backstage.updateView';
      let preparingTransfer=false;
      async function applyUpdate(){
        if(updating||preparingTransfer)return;
        preparingTransfer=true;
        try{await guardedUpdate();}
        finally{preparingTransfer=false;}
      }
      async function guardedUpdate() {
        if(labDialog.open||writing||pendingEvidence.size||sealing)return showToast('確認記録の保存が完了してから更新してください');
        if (busy || resuming) return showToast('接続・保存が完了してから更新してください');
        if (conflict) return showToast('シートの保存競合を確認してから更新してください');
        document.activeElement?.blur();
        if (draftWriteFailed && !persistState(false)) return;
        if (state.sheet?.dirty) {
          try {
            const saved = loadState(state.sheet.id);
            if (!saved?.sheet.dirty || JSON.stringify(tables(saved)) !== JSON.stringify(tables(state)))
              throw new Error();
            if (!state.sheet.pendingCheck) checkpoint();
          } catch {
            openSheets();
            return status('未同期の下書きの退避を確認できないため更新を中止しました。JSONをバックアップしてください。',true);
          }
        }
        try{if(!await prepareTransfer())return;}
        catch(e){markHealth('更新停止',e.name);return showToast(e.message||'更新前のバックアップを確認できません。');}
        const text = inPlanner()?pastedText:$('ai-input-text').value;
        const plan=inPlanner()?{choices:[...planChoices],inputs:[...$('planner').querySelectorAll('input,select')].map(el=>[el.id,el.value])}:null;
        try {
          // Only transient UI state. Never overwrite a sheet or another tab's draft on reload.
          sessionStorage.setItem(updateViewKey, JSON.stringify({
            at:Date.now(), key:draftKey(state.sheet?.id), activeTab, activeExportTab,
            mobileEditorView, manualLayout, showDetailColsOnMobile, text, museMode, orderMode, plan
          }));
        } catch {
          if (text||plan&&activeTab==='ai-paste') return showToast('AI入力を引き継げません。内容を控えて入力欄を空にしてください');
        }
        if(registration?.waiting){
          if(updating)return;
          updating=true;
          registration.waiting.postMessage({type:'activate-release'});
          setTimeout(()=>{if(updating){updating=false;updateLabel('stalled');showToast('更新が完了しませんでした。下書きを保持しています。');}},12000);
        }else location.reload();
      }

      function resumeUpdateView() {
        let view;
        try {
          view = JSON.parse(sessionStorage.getItem(updateViewKey));
          sessionStorage.removeItem(updateViewKey);
        } catch { return; }
        if(view?.key===legacyKey&&!state.sheet)view.key=STORAGE_KEY;
        if (!view || Date.now() - view.at > 60000 || view.key !== draftKey(state.sheet?.id) ||
            performance.getEntriesByType('navigation')[0]?.type !== 'reload') return;
        if (['editor','ai-paste','master','handout','export'].includes(view.activeTab)) activeTab = view.activeTab;
        if (['songs','events','rows'].includes(view.activeExportTab)) activeExportTab = view.activeExportTab;
        manualLayout = view.manualLayout ?? true;
        mobileEditorView = view.mobileEditorView === 'card' ? 'card' : 'table';
        $('chk-show-detail-cols').checked = showDetailColsOnMobile = !!view.showDetailColsOnMobile;
        updateMobileEditorViewUI();
        if (view.museMode||view.text) setMuseMode(!!view.museMode, !!view.orderMode);
        if (view.text) {
          $('ai-input-text').value = view.text;
          museNotice('入力を引き継ぎました。登録前にもう一度内容を確認してください。');
        }
        if(view.plan&&Array.isArray(view.plan.inputs)&&Array.isArray(view.plan.choices)){
          setMuseMode(false,false,true);pastedText=view.text||'';
          for(const [key,val] of view.plan.inputs)if($(key)&&$('planner').contains($(key)))$(key).value=val;
          for(const [id,mode] of view.plan.choices)if(state.songs.some(song=>song.song_id===id))planChoices.set(id,mode);
          paintPlan();
        }
        showToast('アプリを更新しました');
      }

      // A new device has no artist or data. Preserve sheets and previously saved local sets.
      const LOCAL_SHELF='backstage:local';
      const modeKey='backstage.interface';
      const welcomeNeeded=()=>!state.sheet&&!state.artistName&&!state.songs.length&&!state.events.length;
      function workspaceView(){
        const empty=!getCurrentEvent(),start=welcomeNeeded();
        document.body.toggleAttribute('data-welcome',start);
        document.body.toggleAttribute('data-empty',empty);
        document.body.toggleAttribute('data-no-artist',!state.artistName?.trim());
        $('welcome').hidden=!start;
        placeWorkspaceTools();
        $('demo-label').hidden=!state.demo;
        $('post-link').hidden=!/^(cubΣlic|cubelic)$/i.test(state.artistName?.trim())||!!state.demo;
        $('blank-event').hidden=!empty||!['editor','handout'].includes(activeTab);
        $('name-control').textContent=state.artistName||'名義を設定';
        $('btn-duplicate-event').disabled=empty;
        if(empty)$('event-list').textContent='公演はまだありません';
        if(migrationNotice)$('migration-warning').textContent=migrationNotice;
      }
      const roleNames={artist:'アーティスト',team:'運営・制作',muse:'Muse・検証'};
      function setAdvanced(on,remember=true){setRole(on?'muse':'artist',remember);}
      function setRole(role,remember=true){
        const on=role!=='artist',changed=document.body.hasAttribute('data-advanced')!==on;
        document.body.dataset.role=role;
        document.body.toggleAttribute('data-advanced',on);
        if(changed){
          $('chk-show-detail-cols').checked=showDetailColsOnMobile=on;
          updateMobileEditorViewUI();
        }
        const button=$('mode-control');
        button.textContent=roleNames[role]+' ▾';
        button.title='使い方を切り替える';
        button.setAttribute('aria-label',roleNames[role]+'モード。使い方を切り替える');
        for(const entry of document.querySelectorAll('[data-role-choice]'))
          entry.setAttribute('aria-pressed',String(entry.dataset.roleChoice===role));
        if(activeTab==='handout'&&getCurrentEvent())quickFiles(deliveryReport());
        if(remember)try{localStorage.setItem(modeKey,role==='team'?'team':on?'advanced':'normal');}catch{}
        if(!on&&activeTab==='export'){activeTab='editor';renderTabs();}
      }
      function placeWorkspaceTools(){
        const mobile=compactScreen.matches&&!welcomeNeeded();
        const strip=$('workspace-strip'),panel=$('phone-options'),check=$('offline-control');
        if(mobile && check.parentElement===strip){
          panel.append($('name-control'),$('mode-control'));
          $('btn-open-sheets').before(check);
        }else if(!mobile && check.parentElement!==strip){
          strip.append($('name-control'),check,$('mode-control'));
        }
      }
      compactScreen.addEventListener('change',placeWorkspaceTools);
      $('mode-control').onclick=()=>{
        if(compactScreen.matches)closeSidebar();
        $('role-dialog').showModal();
      };
      for(const entry of document.querySelectorAll('[data-role-choice]'))entry.onclick=()=>{
        setRole(entry.dataset.roleChoice);$('role-dialog').close();
      };
      $('name-control').onclick=()=>{
        if(compactScreen.matches)closeSidebar();
        fillProfile();
        $('sheets-modal').classList.remove('hidden');
        $('sheets-modal').classList.add('flex');
        refreshPanel();$('profile-artist').focus();
      };
      $('start-google').onclick=openSheets;
      function artistError(invalid) {
        $('first-artist').setAttribute('aria-invalid',String(invalid));
        $('artist-error').hidden=!invalid;
      }
      $('first-artist').oninput=()=>artistError(false);
      $('start-empty').onclick=()=>{
        const artist=$('first-artist').value.trim();
        if(!artist){artistError(true);$('first-artist').focus();return;}
        startLocal({...emptyData(),artistName:artist});
      };
      $('first-artist').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)$('start-empty').click();};
      $('start-demo').onclick=()=>startLocal({...buildInitialState(),demo:true});
      function startLocal(next){
        if(!welcomeNeeded()||busy)return;
        artistError(false);
        try{
          if(localStorage.getItem(STORAGE_KEY)!==localSeen)throw Error('ほかの画面の編集を保護しました。再読み込みしてください。');
          if(migrationNotice)throw Error(migrationNotice);
          storeVerified(STORAGE_KEY,next);
          localSeen=JSON.stringify(next);lastLocalWrite=clockHM(Date.now());
          state=next;fillProfile();refreshPanel();renderAll();
          queueLocalBackup();
        }catch(e){$('start-hint').textContent=e.message;}
      }
      $('blank-master').onclick=()=>document.querySelector('[data-tab=master]').click();
      $('blank-new').onclick=()=>$('btn-new-event').click();
      $('end-demo').onclick=()=>$('btn-reset-data').click();
      $('btn-reset-data').onclick=async()=>{
        if(state.sheet||busy||welcomeNeeded())return;
        const current=state,raw=JSON.stringify(state);
        if(!await ask(state.demo?'デモを終了しますか？':'端末のデータを初期化しますか？',
          '現在の曲と公演を端末内にバックアップし、開始画面に戻ります。','Googleシートは変更しません。','退避して戻る'))return;
        try{
          await localSnapshot('初期化前');
          if(state!==current||JSON.stringify(state)!==raw)throw Error('編集中のため中止しました。');
          replaceLocal(emptyData());$('first-artist').value='';
        }catch(e){showToast(e.message);}
      };
      function replaceLocal(next){
        if(state.sheet||migrationNotice||localStorage.getItem(STORAGE_KEY)!==localSeen)throw Error('保存先が変わったため中止しました。再読み込みしてください。');
        clearTimeout(localTimer);
        storeVerified(STORAGE_KEY,next);localSeen=JSON.stringify(next);
        if(!next.events.length){
          for(const ev of state.events){
            const key=clockKey(ev);clockMemory.delete(key);
            try{localStorage.removeItem(key);}catch{}
          }
        }
        state=next;lastLocalWrite=clockHM(Date.now());pdfRevision++;pdfFile=null;activeTab='editor';draftWriteFailed=false;
        $('pdf-share').hidden=true;$('ai-input-text').value='';invalidateConditions();
        closeSidebar();fillProfile();renderAll();refreshPanel();
      }
      function labelFields(root){
        const names={type:'区分',title:'曲名・内容',duration_sec:'演奏時間',track_no:'Track No',cue:'きっかけ',
          audio_req:'音響リクエスト',lighting_req:'照明リクエスト',intro_sec:'イントロ秒',mic:'マイク',
          internal_memo:'今回のメモ',locked:'固定',aliases:'別名',default_mic:'標準マイク',default_audio:'音響初期値',
          default_lighting:'照明初期値',default_note:'標準備考',song_id:'曲ID'};
        for(const el of root.querySelectorAll('input[data-field],select[data-field],textarea[data-field],[data-mfield]')){
          const row=el.closest('[data-row-id],[data-song-idx]'),field=el.dataset.field||el.dataset.mfield;
          const pos=row?Array.prototype.indexOf.call(row.parentNode.children,row)+1:0;
          el.setAttribute('aria-label',(el.dataset.mfield?'曲マスター ':'進行表 ')+(pos?pos+'行目 ':'')+(names[field]||field));
        }
      }
      for(const id of ['editor-tbody','editor-mobile-list','master-tbody','master-mobile-list']){
        const el=$(id);
        new MutationObserver(()=>labelFields(el)).observe(el,{childList:true,subtree:true});
      }

      // Local backups are isolated from sheet snapshots. A file import never sets sheet IDs.
      let localTimer,backupTurn=0;
      function queueLocalBackup(){
        if(state.sheet||welcomeNeeded())return;
        clearTimeout(localTimer);
        localTimer=setTimeout(()=>localSnapshot('自動').catch(()=>{$('backup-stamp').textContent='バックアップ失敗・空き容量を確認';}),1600);
      }
      function localData(){
        return {format:'backstage-local-1',created_at:nowISO(),artist:state.artistName,demo:!!state.demo,
          event_id:state.selectedEventId,tables:tables(state)};
      }
      async function localSnapshot(kind){
        if(state.sheet||welcomeNeeded())throw Error('端末データを選択してください。');
        clearTimeout(localTimer);
        const data=localData(),owner=state;
        const entry={kind,label:data.artist,data};
        await snapshotStore(LOCAL_SHELF,[entry]);
        const [first]=await snapshotStore(LOCAL_SHELF);
        if(JSON.stringify(first)!==JSON.stringify(entry)||state!==owner)throw Error('バックアップを読み戻せませんでした。');
        refreshBackupInfo();
        return data;
      }
      async function refreshBackupInfo(){
        const turn=++backupTurn,s=state.sheet,active=$('offline-panel').open;
        const key=s?.id||LOCAL_SHELF;
        const box=$('local-shelf'),stamp=$('backup-stamp');
        $('store-status').textContent=(s?'Googleシート　'+s.name:'このブラウザに自動保存')+'\n未同期の下書き '+(s?.dirty?1:0)+'件'+(s?.pendingCheck?'（送信済み・照合待ち）':'')+(draftWriteFailed?' ／ 端末保存失敗':'');
        $('snap-now').disabled=$('save-local').disabled=busy||welcomeNeeded()||!!s?.pendingCheck;
        $('restore-local').disabled=busy||!!s?.pendingCheck;
        if(active){box.replaceChildren();liveBackup=null;liveCheck();}
        try{
          const list=await snapshotStore(key);
          if(turn!==backupTurn||state.sheet!==s)return;
          const last=s?list[0]?.data:list.find(entry=>entry.data.artist===state.artistName&&entry.data.demo===!!state.demo)?.data,old=!last||Date.now()-Date.parse(last.created_at)>7*86400000;
          const msg=last?'最終バックアップ　'+jst(last.created_at)+(old?'（7日以上前）':''):'バックアップ未取得';
          const rotation=s&&list.length>=9?'　履歴 '+list.length+'/10件。次の保存で古い履歴が入れ替わる場合があります。必要な版はJSONで保管してください。':'';
          stamp.textContent=msg+rotation;
          $('backup-status').textContent=msg+rotation+(old&&!welcomeNeeded()?'。新しいバックアップを保存してください。':'');
          stamp.dataset.risk=$('backup-status').dataset.risk=String(old||!!rotation);
          if(!active)return;
          liveBackup=last;liveCheck();
          if(!list.length)box.textContent='記録はありません。';
          for(const item of list){
            const b=document.createElement('button');
            b.textContent=jst(item.data.created_at)+'　'+item.kind+'　'+item.label+'　復元を確認';
            b.onclick=()=>{
              if(state.sheet!==s)return;
              if(s){$('offline-panel').close();openSheets();run(()=>restoreBackup(JSON.stringify(item.data)));}
              else restoreLocal(item.data);
            };
            box.append(b);
          }
        }catch{stamp.textContent=$('backup-status').textContent='バックアップ領域を利用できません。JSONで保管してください。';}
      }
      async function storageStatus(request=false){
        let text='永続保存はこの環境で未確認です。';
        try{
          if(navigator.storage?.persisted){
            const ok=await navigator.storage.persisted()||!!(request&&await navigator.storage.persist?.());
            text=ok?'永続保存が許可されています。':'永続保存は未許可です。端末の空き容量や設定によってデータが消えることがあります。';
            $('persist-device').hidden=ok;
          }
        }catch{text='永続保存の許可を確認できません。';}
        $('persist-label').textContent=text;
      }
      $('persist-device').onclick=()=>storageStatus(true);
      $('snap-now').onclick=async()=>{
        const s=state.sheet;
        try{
          $('snap-now').disabled=true;
          if(s)await captureBackup(true);else await localSnapshot('手動');
          showToast('端末内にバックアップし、読み戻しました');
        }catch(e){showToast(e.message);}
        finally{refreshBackupInfo();}
      };
      $('save-local').onclick=()=>{
        if(state.sheet){$('draft-download').click();return;}
        if(welcomeNeeded())return;
        const data=localData();
        const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
        a.download='backstage-local-'+filePart(data.artist)+'-'+data.created_at.replace(/[:.]/g,'-')+'.json';a.click();
        setTimeout(()=>URL.revokeObjectURL(a.href),60000);
        $('local-note').textContent='JSONの保存を要求しました。保存先でファイルをご確認ください。';
      };
      $('restore-local').onclick=()=>{
        if(state.sheet){$('offline-panel').close();openSheets();$('draft-file').click();}
        else $('local-file').click();
      };
      $('start-restore').onclick=()=>{$('offline-control').click();$('local-shelf').parentElement.open=true;};
      $('local-file').onchange=async e=>{
        const f=e.target.files[0];e.target.value='';if(!f)return;
        if(f.size>12000000){$('local-note').textContent='ファイルが大きすぎます。';return;}
        try{await restoreLocal(JSON.parse((await f.text()).replace(/^\uFEFF/,'')));}
        catch{$('local-note').textContent='バックアップJSONを読み取れませんでした。';}
      };
      async function restoreLocal(data){
        try{
          if(state.sheet||data?.format!=='backstage-local-1')throw Error('端末保存用のJSONを選択してください。シート専用下書きは元のシートに接続して復元します。');
          if(!data.artist?.trim()||!Number.isFinite(Date.parse(data.created_at))||data.tables?.length!==3||
            data.tables.some((t,i)=>!Array.isArray(t)||!t.length||t.some(r=>!Array.isArray(r)||r.length!==headers[i].length||
              r.some(v=>v!==null&&typeof v!=='string'&&!Number.isSafeInteger(v)))))throw Error('バックアップの形式を確認してください。');
          const parsed=parseTables(data.tables);
          if(parsed.events.length&&!parsed.events.some(e=>e.event_id===data.event_id))throw Error('対象公演がありません。');
          const before=JSON.stringify(state);
          if(!await ask('この端末に復元しますか？',data.artist+'　'+jst(data.created_at)+'\n曲・公演・明細　'+dataCounts(parsed).join(' / '),
            '現在の端末データを退避して置き換えます。Googleには送信しません。','端末に復元'))return;
          if(!welcomeNeeded())await localSnapshot('復元前');
          if(before!==JSON.stringify(state))throw Error('編集中のため中止しました。');
          replaceLocal({...parsed,artistName:data.artist,selectedEventId:data.event_id||'',demo:data.demo===true});
          $('offline-panel').close();showToast('端末に復元しました');
        }catch(e){$('local-note').textContent=e.message;}
      }

      let registration,updating=false,offTurn=0;
      const release='v51';
      let updateTimer,checkSerial=0;
      const observedWorkers=new WeakSet();
      function updateLabel(status){
        clearTimeout(updateTimer);
        if(status==='installing'||status==='checking'){
          updateTimer=setTimeout(()=>{
            checkSerial++;
            checking=false;
            if(registration?.waiting)showAvailable();
            else updateLabel('stalled');
          },status==='checking'?20000:60000);
        }
        if(status==='current')$('update-time').textContent='最終確認　'+jst(nowISO());
        if(status==='checking'||status==='available')$('update-time').textContent='';
        if(status==='stalled')$('update-time').textContent='通信とほかのタブの更新状況を確認して再試行してください。';

        const node=$('update-status');
        node.dataset.state=status;
        node.textContent=({checking:'更新を確認中…',current:'最新版です',installing:'更新を準備中…',available:'更新があります',
          stalled:'更新に時間がかかっています',failed:'更新を確認できません',offline:'オフライン・最新版未確認',unsupported:'自動更新は非対応'})[status];
        $('btn-check-update').textContent=['stalled','failed'].includes(status)?'更新を再試行':'更新を確認';
        $('btn-check-update').disabled=['checking','installing','unsupported'].includes(status);
        $('btn-check-update').hidden=status==='available';
        $('btn-update-sidebar').hidden=status!=='available';
      }
      function showAvailable(){
        clearTimeout(updateTimer);
        if($('update-status').dataset.state!=='available')$('update-notice').hidden=false;
        updateLabel('available');
      }
      // This exercise has its own key. It cannot write to a setlist, the delivery ledger or the live checks.
      const offlineBoot=!navigator.onLine;
      const practiceKey=JSON.stringify(['backstage.practice',release,deviceMode()]);
      const practiceBoot=crypto.randomUUID();
      const practiceSteps=[
        ['boot','オフライン起動','機内モードにしてWi-Fiも切り、同じアプリを開き直してください。'],
        ['edit','MCを追加・端末に保存','下の「MCを追加して端末に保存」を押してください。'],
        ['pdf','練習PDFを作成','練習PDFを作成し、MCが入っているか確認してください。'],
        ['restart','再起動後の曲順を照合','通信を切ったまま開き直し、ライブ前チェックに戻ってください。'],
        ['online','通信復帰','機内モードを解除し、オンラインに戻ってください。']
      ];
      const sampleRows=mc=>[['1','練習曲 A','03:00'],...(mc?[['MC','トーク','01:00']]:[]),['2','練習曲 B','03:30']];
      function practiceData(){
        try{return JSON.parse(localStorage.getItem(practiceKey))||{};}catch{return {};}
      }
      function writePractice(d){
        try{
          const text=JSON.stringify(d);
          localStorage.setItem(practiceKey,text);
          if(localStorage.getItem(practiceKey)===text)return true;
        }catch{}
        $('practice-note').textContent='練習記録を保存できません。端末の空き容量とブラウザ設定を確認してください。';
        return false;
      }
      // These are observations made by the user, not API or automatic offline test results.
      const liveTests=[
        ['install','ホーム画面から起動できた'],
        ['clock','通信を切ってタイマーを開始できた'],
        ['cue','曲を記録し、NOW・NEXTと押し巻きを確認した'],
        ['resume','通信を切ったまま開き直し、現在曲と計測が戻った'],
        ['light','実機で10分間、画面が消えなかった'],
        ['end','計測終了で点灯維持が解除された']
      ];
      function fieldChecklist(){
        const d=practiceData(),answers=d.manual||{};
        $('field-list').replaceChildren(...liveTests.map(([id,text])=>{
          const el=document.createElement('label'),box=document.createElement('input');
          box.type='checkbox';box.checked=!!answers[id];box.dataset.check=id;
          box.onchange=()=>{
            const data=practiceData();data.manual??={};
            if(box.checked)data.manual[id]=nowISO();else delete data.manual[id];
            writePractice(data);fieldChecklist();
          };
          el.append(box,document.createTextNode(text));return el;
        }));
        $('field-state').textContent=release+' ／ '+deviceMode()+' ／ 手動 '+liveTests.filter(([k])=>answers[k]).length+' / '+liveTests.length+
          (Object.keys(answers).length?'　最終記録 '+jst(Object.values(answers).sort().at(-1)):'');
      }

      function practiceView(){
        fieldChecklist();
        const d=practiceData(),n=practiceSteps.filter(([k])=>d[k]).length;
        const env=deviceEnvironment(),offline=!navigator.onLine;
        const mode=(env.iphone_hint?'iPhone（ブラウザ情報）':env.browser_hint)+' ／ '+env.mode;
        $('practice-progress').textContent='練習 '+n+' / 5　'+mode+'　公演の確認とは別に記録';
        $('practice-open').textContent=n===5?'練習結果を確認':d.started?'実機チェックを続ける':'実機チェックを開始';
        $('practice-env').textContent=mode+'　'+(offline?'オフライン検知':'オンライン判定');
        $('practice-steps').replaceChildren(...practiceSteps.map(([k,title])=>{
          const el=document.createElement('li');
          el.textContent=(d[k]?'✓ ':'○ ')+title+(d[k]?'　'+jst(d[k]):'');
          el.dataset.done=String(!!d[k]);return el;
        }));
        const next=practiceSteps.find(([k])=>!d[k]);
        $('practice-meter').value=n;
        $('practice-guide').textContent=(n===5?'5 / 5　完了':'次の操作　'+(n+1)+' / 5')+
          (env.iphone_hint&&env.mode==='ブラウザ'?'　Safariとホーム画面は別記録です。使用する方で続けてください。':'　同じ端末・同じ開き方で続けてください。');
        $('practice-text').hidden=true;
        $('practice-next').textContent=!next?'練習完了。PDF本文と保存先は実ファイルで確認してください。':
          !d.boot&&offline?(!navigator.serviceWorker?.controller&&offlineBoot?'オフライン起動を確認できません。通信を戻し、準備完了後に開き直してください。':'通信を切ったまま画面を開き直し、ライブ前チェックで続けてください。'):
          !d.boot&&$('offline-control').dataset.ready!=='yes'?'通信を切る前にオフライン準備を完了してください。':
          d.boot&&!offline&&!d.restart?'通信を切って続けてください。':next[2];
        $('practice-order').textContent='練習曲 A → '+(d.edit?'MC 01:00 → ':'')+'練習曲 B　合計 '+(d.edit?'07:30':'06:30');
        $('practice-edit').disabled=!d.boot||!offline||!!d.edit;
        $('practice-pdf').disabled=!d.edit||!offline||!!d.pdf||practiceGenerating;
        $('practice-repeat').hidden=!n||practiceGenerating;
      }
      let practiceGenerating=false;
      function practiceTransition(){
        const d=practiceData();
        if(!d.started)return;
        if(!navigator.onLine&&offlineBoot&&d.startBoot!==practiceBoot&&navigator.serviceWorker?.controller){
          if(!d.boot)d.boot=nowISO();
          if(d.pdf&&!d.restart&&d.pdfBoot!==practiceBoot&&JSON.stringify(d.rows)===JSON.stringify(sampleRows(true)))d.restart=nowISO();
        }
        if(navigator.onLine&&d.restart&&!d.online)d.online=nowISO();
        writePractice(d);practiceView();
      }
      $('practice-open').onclick=()=>{
        if(!practiceData().started)writePractice({started:nowISO(),startBoot:practiceBoot,rows:sampleRows(false)});
        $('practice').hidden=false;practiceTransition();practiceView();
        $('practice').scrollIntoView({block:'nearest'});
      };
      $('practice-copy').onclick=async()=>{
        const r=fieldRecord(),box=$('practice-text'),out=$('field-feedback');
        const text=['舞台裏セトリ '+release+'　オフライン練習',fieldLine(r),
          ...practiceSteps.map(([key,label])=>label+'　'+(r.steps[key]?jst(r.steps[key]):'未実施')),
          '練習用公演のみ。実公演・実機の本人確認は含みません。'].join('\n');
        try{await navigator.clipboard.writeText(text);out.textContent='練習結果をコピーしました。';}
        catch{box.value=text;box.hidden=false;box.select();out.textContent='選択した本文をコピーしてください。';}
      };
      $('practice-close').onclick=()=>{$('practice').hidden=true;};
      $('practice-repeat').onclick=()=>{
        if(practiceGenerating)return;
        $('practice-note').textContent='';
        writePractice({started:nowISO(),startBoot:practiceBoot,rows:sampleRows(false)});practiceView();
      };
      $('practice-edit').onclick=()=>{
        const d=practiceData();
        if(!d.boot||navigator.onLine||d.edit)return;
        writePractice({...d,rows:sampleRows(true),edit:nowISO()});practiceView();
      };
      $('practice-pdf').onclick=async()=>{
        const d=practiceData();
        if(practiceGenerating||navigator.onLine||!d.edit||d.pdf)return;
        practiceGenerating=true;practiceView();
        const note=$('practice-note');note.textContent='練習PDFの本文を検証しています…';
        try{
          await Promise.all([loadScript('./pdf-vendor.js?release=v51'),loadScript('./pdf.js?release=v51')]);
          const report={artist:'練習用公演',meta:'端末チェック',event:'',counts:'全3行',summary:'07:30',role:'練習用',
            output_id:crypto.randomUUID(),revision:1,stamp:jst(new Date()),warning:'確認用・配布禁止',delivery:'練習用',
            columns:[{title:'順',weight:12},{title:'曲名',weight:50},{title:'時間',weight:18}],
            rows:sampleRows(true),kinds:['曲','MC','曲'],size:'auto'};
          const out=await window.createStagePdf(report);
          await window.checkStagePdf(report,out);
          if(navigator.onLine||practiceData().edit!==d.edit)throw Error('状態が変わりました。通信を切り、もう一度お試しください。');
          downloadCopy(new Blob([out.bytes],{type:'application/pdf'}),'PRACTICE_練習用_配布禁止.pdf');
          if(writePractice({...d,pdf:nowISO(),pdfBoot:practiceBoot}))note.textContent='PDFを作成しました。保存したPDFを開き、全3行を確認してください。';
        }catch(e){note.textContent='練習PDFを作成できませんでした。'+e.message;}
        finally{practiceGenerating=false;practiceView();}
      };
      practiceTransition();
      window.addEventListener('offline',practiceView);
      window.addEventListener('online',practiceTransition);
      navigator.serviceWorker?.addEventListener('controllerchange',practiceTransition);

      const trialKey=()=>JSON.stringify(['backstage.trial',release,deviceMode(),state.sheet?.id||'local',state.selectedEventId,getCurrentEvent()?.revision]);
      const guideSteps=[
        ['launch','Safariまたはホーム画面から公演を開く'],
        ['offline','機内モードでWi-Fiも切り、もう一度起動する'],
        ['edit','テスト公演でMCを追加して順番を変え、端末保存を確認'],
        ['pdf','通信を切ったままPDFを保存し、本文を開く'],
        ['restart','通信を切ったまま再起動し、編集内容が残っているか確認'],
        ['online','変更を元に戻し、通信復帰後に必要ならGoogleに再接続'],
        ['sync','シートと照合し、想定外の差分や未送信データがないか確認']
      ];
      const guideKey=()=>trialKey()+'.guide';
      function readGuide(raw){
        const results={},observed={};
        for(const [id] of guideSteps){
          const answer=raw?.results?.[id];
          results[id]=['成功','要改善','対象外'].includes(answer)?answer:'未確認';
        }
        for(const [id] of trialSteps){
          const stamp=raw?.observed?.[id];
          observed[id]=typeof stamp==='string'&&Number.isFinite(Date.parse(stamp))?new Date(stamp).toISOString():null;
        }
        return {results,observed,success:Object.values(results).filter(v=>v==='成功').length,source:'手動確認と端末の検知記録。取り込み時は自己申告'};
      }
      function guideReport(){
        let results;
        try{results=JSON.parse(localStorage.getItem(guideKey()));}catch{}
        return readGuide({results,observed:trialRecord()});
      }
      function renderGuide(){
        const key=guideKey(),guide=guideReport(),panel=$('guide-steps');
        const progress=()=>{
          const next=guideSteps.find(([id])=>guide.results[id]==='要改善')||guideSteps.find(([id])=>guide.results[id]==='未確認');
          $('guide-next').textContent='自己申告　成功 '+Object.values(guide.results).filter(x=>x==='成功').length+' / '+guideSteps.length+
            (next?'　次の確認　'+next[1]:'　記録済み');
        };
        progress();
        if(panel.dataset.key===key)return;
        panel.dataset.key=key;
        panel.replaceChildren(...guideSteps.map(([id,title],i)=>{
          const label=document.createElement('label'),select=document.createElement('select');
          label.append((i+1)+'　'+title,select);
          for(const s of ['未確認','成功','要改善','対象外'])select.add(new Option(s,s));
          select.value=guide.results[id];
          select.onchange=()=>{
            if(guideKey()!==key)return renderGuide();
            const old=guide.results[id];guide.results[id]=select.value;
            try{localStorage.setItem(key,JSON.stringify(guide.results));progress();}
            catch{select.value=guide.results[id]=old;$('guide-next').textContent='記録を保存できません。端末の空き容量を確認してください。';}
          };
          return label;
        }));
      }
      $('guide-export').onclick=()=>downloadReport(deviceReport(),'device-check');
      $('guide-review').onclick=()=>{
        $('offline-panel').close();
        $('device-filter').checked=true;$('device-dialog').showModal();showDeviceChecks();
        $('device-import-panel').open=!deviceEnvironment().iphone_hint;
      };
      function trialRecord(){
        try{return JSON.parse(localStorage.getItem(trialKey()))||{};}catch{return {};}
      }
      function observeOffline(step){
        if(navigator.onLine||!state.selectedEventId)return;
        try{
          const trial=trialRecord();
          if(step==='edit'){
            delete trial.restart;delete trial.online;delete trial.savedHash;delete trial.pdf;
            const key=trialKey(),edited=crypto.randomUUID();
            trial.edited=edited;
            fingerprint(tables(state)).then(savedHash=>{
              const latest=JSON.parse(localStorage.getItem(key));
              if(latest?.edited===edited)localStorage.setItem(key,JSON.stringify({...latest,savedHash}));
            }).catch(()=>{});
          }
          if(step==='pdf')delete trial.online;
          trial[step]=nowISO();
          localStorage.setItem(trialKey(),JSON.stringify(trial));
        }catch{}
      }
      const trialSteps=[['boot','起動'],['edit','編集・端末保存'],['pdf','PDF作成'],['restart','再起動後の3表一致'],['online','通信復帰']];
      const offlinePending=()=>{
        const record=trialRecord();
        return trialSteps.some(([key])=>!record[key]);
      };
      function trialSummary(){
        const record=trialRecord();
        return trialSteps.map(([key,title])=>
          title+' '+(record[key]?jst(record[key]):'未確認')).join(' ／ ');
      }
      let lastCoverage=null,liveBackup=null;
      function liveCheck(){
        if(!$('offline-panel').open)return;
        const ev=getCurrentEvent(),s=state.sheet;
        $('live-event').textContent=ev?ev.date+'　'+ev.event_name:'公演を選択してください';
        let saved;
        try{saved=JSON.parse(localStorage.getItem(draftKey(s?.id)));}catch{}
        const same=!!saved&&!draftWriteFailed&&!externalChange&&saved.sheet?.id===s?.id;
        const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
        const local=same&&!!ev&&equal(saved.events,state.events)&&equal(saved.rows,state.rows);
        const master=same&&!!state.songs.length&&equal(saved.songs,state.songs);
        const cache=lastCoverage?.ready,ok=cache?.editor&&cache?.render&&cache?.verify;
        const backed=liveBackup&&(s?backupDifference({data:liveBackup}).matches:
          equal(liveBackup.tables,tables(state))&&liveBackup.artist===state.artistName&&liveBackup.demo===!!state.demo);
        const synced=s&&!s.dirty&&!s.pendingCheck&&!conflict&&!externalChange&&!draftWriteFailed&&currentProof()?.matched!==false;
        const checks=[
          ...(currentRisk()?[['前回との差',false,'要確認・保存保留']]:[]),
          ['公演と明細',local,local?'端末と一致':'端末保存を確認'],
          ['曲マスター',master,master?state.songs.length+'件一致':state.songs.length?'端末保存を確認':'未登録'],
          ['オフライン編集・PDF',ok,ok?'準備完了':'準備を確認'],
          ['バックアップ',backed,backed?'3表一致':liveBackup?'変更あり・再作成推奨':'未確認'],
          ['Googleシート',s?synced:null,!s?'端末のみ':s.pendingCheck?'送信後の照合待ち':s.dirty?'未同期の下書きあり':synced?
            (proofReady()?'照合済み':'未同期なし・最新照合は未確認'):'差分を確認']
        ];
        $('live-list').replaceChildren(...checks.map(([name,pass,note])=>{
          const li=document.createElement('li'),detail=document.createElement('strong');
          li.dataset.ok=pass?'yes':pass===null?'na':'no';
          detail.textContent=(pass?'✓ ':pass===null?'':'△ ')+note;
          li.append(name,detail);return li;
        }));
        $('live-guide').textContent=(!navigator.onLine?'オフライン中。Googleへの送信はできません。':'')+
          (draftWriteFailed||externalChange?'画面を閉じずに下書きを退避してください。':
           s?.pendingCheck?'再送せず、通信復帰後に「シートと照合」してください。':
           s?.dirty?'オンラインで「シートと照合」を行い、保存前に差分を確認してください。自動送信はしません。':
           !ok?'オンラインで不足分を取得してください。':!backed?'「今すぐバックアップ」で最新の内容を控えてください。':'');
        renderGuide();practiceView();
        const env=deviceEnvironment(),trial=trialRecord();
        $('trial-device').textContent=(env.iphone_hint?'iPhone（ブラウザ情報）':'iPhone実機は未確認')+' ／ '+env.browser_hint+' ／ '+env.mode;
        $('live-indicator').textContent='実動作 '+trialSteps.filter(([key])=>trial[key]).length+' / 5　'+(offlinePending()?'未確認あり':'検知済み');
        $('live-trial').textContent=trialSteps.map(([key,name])=>(trial[key]?'✓ ':'○ ')+name+'　'+(trial[key]?jst(trial[key]):'未確認')).join('\n');
      }
      function renderCoverage(data,reason){
        lastCoverage=data;liveCheck();
        const ready=data?.ready||{},ok=!!(ready.editor&&ready.render&&ready.verify);
        $('offline-control').dataset.ready=ok?'yes':'no';
        $('offline-short').textContent=ok?'✓ オフライン準備完了':ready.editor?'編集のみ準備済み':reason?'準備を確認':'オフライン準備中…';
        if($('stage-dialog').open)stageStatus();
        $('coverage').textContent=reason||(ok?'オフラインで編集・PDF保存・ZIP作成ができます。':ready.editor?'閲覧と編集は可能です。不足分を通信できる場所で取得してください。':'必要なファイルを確認しています。');
        const labels=[['公演の閲覧・編集',ready.editor],['PDF作成用データ',ready.render],['PDF検証用データ',ready.verify],
          ['PDF保存・ZIP作成',ok],['アイコン・アプリ情報',ready.icons]];
        $('asset-groups').replaceChildren(...labels.map(([title,done])=>{
          const row=document.createElement('p'),tag=document.createElement('strong');
          tag.textContent=done?'✓ 準備完了':data?'未取得':'未確認';row.dataset.ready=done?'yes':'no';row.append(title,tag);return row;
        }));
        $('cache-time').textContent=data?'最終確認　'+jst(nowISO())+(data.missing.length?'\n未取得　'+data.missing.map(n=>n||'起動画面').join('、'):''):'';
      }
      function queryWorker(worker,repair){
        return new Promise((resolve,reject)=>{
          const channel=new MessageChannel();
          const limit=setTimeout(()=>{channel.port1.close();reject(Error('確認がタイムアウトしました。'));},repair?65000:6000);
          channel.port1.onmessage=e=>{
            clearTimeout(limit);channel.port1.close();
            if(e.data?.error)reject(Error('キャッシュの読み書きに失敗しました。'));else resolve(e.data);
          };
          worker.postMessage({type:'cache-status',repair},[channel.port2]);
        });
      }
      async function inspectCache(repair=false){
        const sw=navigator.serviceWorker,worker=sw?.controller;
        const turn=++offTurn;
        if(!worker){
          if(!sw)return;
          renderCoverage(null,'準備未完了です。通信できる場所で「不足分を再取得」を押してください。');
          if(repair&&sw)checkUpdate(true);
          return;
        }
        if(repair){$('cache-retry').disabled=true;$('coverage').textContent='不足分を取得中です。編集は続けられます。';}
        try{
          const data=await queryWorker(worker,repair);
          if(turn!==offTurn){if(repair)inspectCache();return;}
          if(data.release!==release){showAvailable();renderCoverage(null,'更新後にもう一度確認してください。');return;}
          renderCoverage(data);
        }catch(e){if(turn===offTurn)renderCoverage(null,e.message);}
        finally{if(repair)$('cache-retry').disabled=false;}
      }
      $('offline-control').onclick=()=>{
        $('local-note').textContent='';
        const d=practiceData();
        if(d.started&&!d.online){$('practice').hidden=false;practiceTransition();}
        $('offline-panel').showModal();$('offline-panel').scrollTop=0;refreshBackupInfo();storageStatus();inspectCache();
      };
      $('cache-retry').onclick=()=>inspectCache(true);
      $('check-assets').onclick=()=>{inspectCache();refreshBackupInfo();storageStatus();};
      let checking=false,checkedAt=0;
      function watchWorker(worker){
        if(!worker||observedWorkers.has(worker))return;
        observedWorkers.add(worker);
        const changed=()=>{
          if(worker.state==='installed'&&navigator.serviceWorker.controller)showAvailable();
          else if(worker.state==='activated'){
            if(!updating&&!checking)checkUpdate(true);
          }else if(worker.state==='redundant'){
            if(registration?.waiting)return showAvailable();
            updateLabel('failed');
            if(!navigator.serviceWorker.controller){
              registration=null;
              renderCoverage(null,'基本ファイルを取得できませんでした。通信を確認して再試行してください。');
            }
          }else updateLabel('installing');
        };
        worker.addEventListener('statechange',changed);changed();
      }
      async function checkUpdate(manual=false){
        if(checking||updating||!navigator.serviceWorker)return;
        if(registration?.waiting){showAvailable();return;}
        if(!navigator.onLine){updateLabel('offline');return;}
        if(!manual&&(document.hidden||Date.now()-checkedAt<60000))return;
        const serial=++checkSerial;
        const announce=manual&&document.activeElement===$('btn-check-update');
        checking=true;checkedAt=Date.now();updateLabel('checking');
        try{
          if(!registration){
            const reg=await navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'});
            if(serial!==checkSerial)return;
            registration=reg;
            registration.addEventListener('updatefound',()=>watchWorker(registration.installing));
          }
          // Registration may return a previously installed worker without checking the network.
          if(registration.active&&!registration.installing&&!registration.waiting){
            await registration.update();
          }
          if(serial!==checkSerial)return;
          if(registration.waiting)return showAvailable();
          if(registration.installing){
            updateLabel('installing');watchWorker(registration.installing);return;
          }
          const active=registration.active;
          if(!active||active.state!=='activated'){
            updateLabel('installing');watchWorker(active);return;
          }
          // navigator.onLine may be true on a captive network. sw.js is never served from the app cache.
          const response=await fetch('./sw.js',{cache:'no-store',credentials:'omit',redirect:'error'});
          if(!response.ok)throw Error('更新情報を取得できません');
          const published=(await response.text()).match(/\bconst release='(v\d+)'/)?.[1];
          const info=await queryWorker(active,false);
          if(serial!==checkSerial)return;
          if(registration.waiting||info.release!==release)return showAvailable();
          if(registration.installing||registration.active!==active)return updateLabel('installing');
          if(!navigator.onLine)return updateLabel('offline');
          if(published!==release)return updateLabel('failed');
          updateLabel('current');
          if(announce)showToast('最新版です');
        }catch{
          if(serial!==checkSerial)return;
          if(registration?.waiting)return showAvailable();
          updateLabel(navigator.onLine?'failed':'offline');
          if(!navigator.serviceWorker.controller)renderCoverage(null,'登録に失敗しました。「不足分を再取得」で再試行できます。');
        }finally{if(serial===checkSerial)checking=false;}
      }
      function setupAppUpdates(){
        const sw=navigator.serviceWorker;
        if(!sw){$('cache-retry').disabled=true;updateLabel('unsupported');renderCoverage(null,'このブラウザではオフライン起動に対応していません。');return;}
        let controller=sw.controller;
        sw.addEventListener('controllerchange',()=>{
          const old=controller;controller=sw.controller;
          if(updating&&controller){location.reload();return;}
          if(old&&controller!==old){showAvailable();renderCoverage(null,'新しい版に切り替わりました。入力内容を確認して更新してください。');return;}
          if(controller)inspectCache(true);
        });
        $('btn-check-update').onclick=()=>checkUpdate(true);
        $('btn-update').onclick=$('btn-update-sidebar').onclick=applyUpdate;
        $('btn-update-later').onclick=()=>{$('update-notice').hidden=true;showToast('公演一覧の下にある「アプリを更新する」から更新できます');};
        document.addEventListener('visibilitychange',()=>{if(!document.hidden){checkUpdate();inspectCache();}});
        window.addEventListener('offline',()=>{checkSerial++;checking=false;if(!registration?.waiting)updateLabel('offline');inspectCache();});
        window.addEventListener('online',()=>{checkUpdate(true);if(sw.controller)inspectCache(true);});
        setInterval(()=>checkUpdate(),1800000);
        // On a controlled page wait for navigation to settle before rechecking the worker.
        if(controller)setTimeout(()=>checkUpdate(true),300);
        else checkUpdate(true);
        if(controller)inspectCache(navigator.onLine);
        else sw.ready.then(()=>{if(!sw.controller)renderCoverage(null,'初回準備が終わりました。画面を再読み込みしてください。');});
      }
      window.addEventListener('beforeprint',()=>renderHandout());
      window.addEventListener('pageshow', checkExpiry);
      document.addEventListener('visibilitychange', () => {
        if (!document.hidden) checkExpiry();
      });

      window.addEventListener('offline', () => {
        refreshPanel();
        liveCheck();showToast('オフラインです。編集は端末に保存します');
      });
      window.addEventListener('online', () => {
        const record=trialRecord();
        if(record.boot&&record.edit&&record.restart&&record.pdf)try{
          localStorage.setItem(trialKey(),JSON.stringify({...record,online:nowISO()}));
        }catch{}
        refreshPanel();
        liveCheck();showToast(state.sheet?.pendingCheck ? 'オンラインです。「シートと照合」で再確認できます' :
          state.sheet?.dirty ? 'オンラインに復帰しました。「シートと照合」で差分を確認してから保存してください' : 'オンラインに復帰しました');
      });


      // Display a snapshot only. Changing screens, copying and opening the handout do not edit rows.
      function v36Node(tag,text,css=''){
        const el=document.createElement(tag);el.textContent=text;if(css)el.className=css;return el;
      }
      let stageSubject,stageEvent;
      const subjectKey=ev=>JSON.stringify([state.sheet?.id,ev.event_id,ev.revision,state.artistName,ev.date,ev.venue,ev.event_name,snapshot(state,ev.event_id)]);
      function stageStatus(){
        const s=state.sheet;
        const problem=externalChange||conflict||draftWriteFailed||currentRisk();
        const label=problem?'保存状態を確認してください':!s?'端末保存'+(lastLocalWrite?' '+lastLocalWrite:''):s.pendingCheck?'送信後の確認待ち':s.dirty?'未同期の下書き':onlineSession()?'Google保存済み':'保存済み・要再接続';
        $('stage-state').textContent=(state.demo?'デモ・本番使用禁止 ／ ':s?uses[sheetProfile(s.id).purpose]+' ／ ':'')+label+'　'+$('offline-short').textContent;
        $('stage-state').dataset.warn=String(!!(problem||s?.pendingCheck||s?.dirty));
      }
      function openStage(ev=getCurrentEvent(),review=false){
        if(!ev)return;
        const rows=getEventRows(ev.event_id),labels=runningOrderLabels(rows);
        const total=rows.reduce((s,r)=>s+Number(r.duration_sec),0),left=ev.slot_sec-total;
        stageEvent=ev;stageSubject=subjectKey(ev);
        $('stage-date').textContent=[ev.date,ev.venue,state.artistName].filter(Boolean).join(' ／ ');
        $('stage-title').textContent=ev.event_name||'公演名未設定';
        $('stage-kind').textContent=left<0?'予定超過':'余裕';
        $('stage-left').textContent=formatSec(Math.abs(left));
        $('stage-time').dataset.over=String(left<0);
        $('stage-total').textContent='合計 '+formatSec(total)+' ／ '+formatSec(ev.slot_sec);
        stageStatus();
        prepareCueList(rows,labels);
        $('stage-text').hidden=true;
        $('stage-post').disabled=!rows.length;
        loadCaption();
        $('stage-copy').textContent='投稿文をコピー';$('stage-edit').hidden=review;
        $('stage-pdf').hidden=review;
        $('stage-history').hidden=!state.sheet;
        $('stage-dialog').showModal();$('stage-dialog').scrollTop=0;$('stage-list').scrollTop=0;
        enterClock(review);
        $('stage-close').focus({preventScroll:true});
      }
      $('clock-return').onclick=$('onstage').onclick=()=>openStage();
      $('stage-close').onclick=()=>$('stage-dialog').close();
      function leaveStage(pdf){
        $('stage-dialog').close();
        if(!getCurrentEvent()||stageSubject!==subjectKey(getCurrentEvent())||externalChange)return showToast('公演の変更を確認してください。');
        document.querySelector(pdf?'[data-tab=handout]':'[data-tab=editor]').click();
        $(pdf?'pdf-tools':'timeline-bar').scrollIntoView({block:'center'});
        if(pdf&&!$('pdf-preview').disabled)$('pdf-preview').click();
      }
      $('stage-edit').onclick=()=>leaveStage(false);$('stage-pdf').onclick=()=>leaveStage(true);
      $('stage-post').onclick=()=>{$('stage-text').hidden=!$('stage-text').hidden;if(!$('stage-text').hidden){$('caption-style').focus({preventScroll:true});$('stage-text').scrollTop=0;}};
      $('stage-copy').onclick=async()=>{
        const box=$('stage-caption');
        try{await navigator.clipboard.writeText(box.value);$('stage-copy').textContent='コピーしました';setTimeout(()=>$('stage-copy').textContent='投稿文をコピー',1800);}
        catch{box.focus();box.select();$('stage-copy').textContent='選択した文章をコピーしてください';}
      };
      for(const type of ['online','offline','storage'])window.addEventListener(type,()=>{if($('stage-dialog').open)stageStatus();});


      // A completed submission can be downloaded again without rebuilding its dated evidence.
      // Store no credentials. A ZIP is disposable, and never substitutes for the original two files.
      const parcelLimit=20*1000*1000;
      const parcelScope=ev=>JSON.stringify([state.sheet?.id,ev.event_id]);
      function parcelStore({add,remove,read,repeat}={}){
        return new Promise((resolve,reject)=>{
          const req=indexedDB.open('backstage.muse.submissions',1);
          req.onupgradeneeded=()=>req.result.createObjectStore('receipts',{keyPath:'sha'});
          let blocked=false;
          req.onerror=req.onblocked=()=>{blocked=true;reject(Error('提出履歴を開けません。'))};
          req.onsuccess=()=>{
            const db=req.result;
            if(blocked){db.close();return;}
            const tx=db.transaction('receipts','readwrite'),st=tx.objectStore('receipts'),q=st.getAll();
            const records=[];let used=0;
            tx.onabort=()=>{db.close();reject(Error('提出ZIPを一時保存できません。端末の空き容量を確認してください。'));};
            tx.oncomplete=()=>{db.close();resolve({records,used});};
            q.onsuccess=()=>{
              const all=q.result;
              if(add&&!all.some(o=>o.sha===add.sha))all.push(add);
              for(const o of all.sort((a,b)=>b.at.localeCompare(a.at))){
                if(o.scope===remove||records.length>=20){st.delete(o.sha);continue;}
                const expired=Date.now()>=o.until||Date.parse(o.at)>Date.now();
                if(o.bytes&&(expired||o.bytes.byteLength+used>parcelLimit)){
                  delete o.bytes;o.reason=expired?'期限切れ':'一時保存容量の上限';st.put(o);
                }else if(o===add)st.put(o);
                if(repeat&&o.sha===repeat.sha){
                  o.repeats=[...(o.repeats||[]),repeat];st.put(o);
                }
                if(o.bytes)used+=o.bytes.byteLength;
                const {bytes,...head}=o;
                records.push({...head,available:!!bytes,...(o.sha===read?{bytes}:{})});
              }
            };
          };
        });
      }
      function archiveLabel(o){
        const remain=o.until-Date.now();
        if(remain<=0||o.reason==='期限切れ')return '期限切れ';
        if(!o.available)return o.reason||'一時保存なし';
        return (remain<=3600000?'まもなく期限切れ　':'')+'残り'+Math.ceil(remain/60000)+'分　'+jst(o.until)+'まで';
      }
      async function keepParcel(zip,receipt){
        const scope=parcelScope(getCurrentEvent()),box=$('package-storage');
        box.dataset.sha='';box.textContent='提出ZIPを一時保存しています…';
        const rec={...receipt,scope,until:Date.parse(receipt.at)+originalLifetime,sheetHash:state.sheet.hash,artist:state.artistName,purpose:sheetProfile(state.sheet.id).purpose};
        try{
          if(zip.size<=parcelLimit)rec.bytes=await zip.arrayBuffer();else rec.reason='20MBを超過';
          const {records}=await parcelStore({add:rec});
          const o=records.find(r=>r.sha===rec.sha);
          if(receipt===latestSubmission&&o?.available)box.dataset.sha=receipt.sha;
          if(receipt===latestSubmission)box.textContent=o?.available?'再ダウンロード可能　'+archiveLabel(o):'一時保存できません。ダウンロードしたZIPを保管してください。';
        }catch(err){if(receipt===latestSubmission)box.textContent='提出ZIPの一時保存に失敗しました。ダウンロードしたZIPを保管してください。';}
      }
      let archiveView=null,archiveTimer;
      function matchesEdition(o,ev){
        return o.scope===parcelScope(ev)&&o.meta.revision===ev.revision&&state.sheet.hash===o.sheetHash&&
          o.artist===state.artistName&&o.purpose===sheetProfile(state.sheet.id).purpose&&!state.sheet.dirty&&!state.sheet.pendingCheck&&!externalChange&&!conflict;
      }
      async function openArchive(ev){
        if(!state.sheet||!ev)return showToast('シートの公演を選んでください。');
        const scope=parcelScope(ev),dialog=$('archive-dialog'),list=$('archive-list'),out=$('archive-feedback');
        archiveView=ev;list.replaceChildren();out.textContent='照合中…';$('archive-clear').hidden=true;
        $('archive-info').textContent=ev.date+'　'+ev.event_name+' ／ '+ev.event_id;
        if(!dialog.open)dialog.showModal();
        clearTimeout(archiveTimer);
        try{
          const {records,used}=await parcelStore();
          if(!dialog.open||archiveView!==ev||scope!==parcelScope(ev))return;
          const found=records.filter(o=>o.scope===scope);
          $('archive-space').textContent='この端末の提出ZIP '+(used/1e6).toFixed(2)+' / 20 MB　最大24時間・履歴20件まで。配布元2点とは別に管理します。';
          $('archive-clear').hidden=!found.length;
          out.textContent=found.length?'':'この公演の提出履歴はありません。';
          for(const [index,o] of found.entries()){
            const same=matchesEdition(o,ev),card=v36Node('section','');
            const ids=o.meta.files.slice(1).map(f=>f.output_id.slice(0,8)).join('・');
            const compare=index?'前回分　'+(found[0].meta.files.slice(1).every((f,i)=>f.sha256===o.meta.files[i+1].sha256)?'直近と元2点が同じ':'直近と元ファイルが異なります'):'直近の作成分';
            card.append(v36Node('strong',compare+'　'+jst(o.at)),v36Node('p',o.name),v36Node('p','rev.'+o.meta.revision+'　元2点 '+ids+'　'+o.size+' B'));
            const status=v36Node('p',archiveLabel(o));status.dataset.warn=String(!o.available||o.until-Date.now()<=3600000);card.append(status);
            const lastRepeat=o.repeats?.at(-1);
            const attempts=v36Node('p','再ダウンロード要求 '+(o.repeats?.length||0)+'回　'+
              (lastRepeat?'最終 '+jst(lastRepeat.at)+'　一時保存のSHA-256一致。':'')+'保存先の確認は別途必要です。');
            card.append(attempts);
            const info=v36Node('details','');info.append(v36Node('summary','検証ID・SHA-256'),v36Node('pre',o.meta.verification_id+'\n'+o.sha));card.append(info);
            if(!same)card.append(v36Node('p','保存内容・接続設定が異なるか未同期のため、再提出できません。'));
            else if(o.available){
              const button=v36Node('button','同じZIPを再ダウンロード');
              button.onclick=async()=>{
                button.disabled=true;
                try{
                  const row=(await parcelStore({read:o.sha})).records.find(r=>r.sha===o.sha);
                  if(!row?.bytes)throw Error('期限切れ、または一時保存がありません。');
                  const file=new File([row.bytes],o.name,{type:'application/zip'});
                  if(file.size!==o.size||await fileHash(file)!==o.sha)throw Error('保存内容の不一致のため停止しました。');
                  if(!dialog.open||archiveView!==ev||!matchesEdition(o,ev)||Date.now()>=o.until)throw Error('期限または対象を確認してください。');
                  downloadCopy(file,o.name);
                  const repeat={at:nowISO(),sha:o.sha,bytes:file.size,cache_hash_match:true};
                  const run=readRun();
                  if(run.run_id===o.meta.run_id){
                    const item=run.submissions?.find(p=>p.sha===o.sha);
                    if(item){
                      item.repeats.push(repeat);
                      if(run.parcel?.sha===o.sha)run.parcel=item;
                      traceStep(10,'再ダウンロード要求');keepRun(run);
                    }
                  }
                  try{
                    const updated=(await parcelStore({repeat})).records.find(p=>p.sha===o.sha);
                    if(!updated)throw Error();
                    attempts.textContent='再ダウンロード要求 '+updated.repeats.length+'回　最終 '+jst(repeat.at)+'　保存先は未確認';
                    out.textContent='同じSHA-256のZIPを再ダウンロード要求しました。送信はしていません。';
                    if($('work-dialog').open)refreshFlow();
                  }catch{out.textContent='ダウンロード要求済み。再取得の履歴を端末に記録できませんでした。';}
                }catch(err){out.textContent=err.message;}
                finally{button.disabled=false;}
              };
              card.append(button);
            }else card.append(v36Node('p','証拠出力で元ファイルを確認してください。再作成すると提出ZIPのSHA-256は変わります。'));
            list.append(card);
          }
          if(found.some(o=>o.available))archiveTimer=setTimeout(()=>openArchive(ev),Math.max(150,Math.min(60000,...found.filter(o=>o.available).map(o=>o.until-Date.now()))));
        }catch{out.textContent='この端末では提出履歴を読み取れません。';}
      }
      $('archive-dialog').addEventListener('close',()=>{archiveView=null;clearTimeout(archiveTimer);});
      $('archive-clear').onclick=async()=>{
        const ev=archiveView,scope=parcelScope(ev);
        if(!await ask('この公演の提出履歴を消去しますか？',ev.event_name,'この端末に一時保存した提出ZIPと履歴だけを消去します。Googleと元のPDF・ZIPは残ります。','消去する',true))return;
        if(ev!==archiveView||scope!==parcelScope(ev))return;
        try{await parcelStore({remove:scope});$('package-storage').textContent='';$('package-storage').dataset.sha='';await openArchive(ev);}
        catch{$('archive-feedback').textContent='消去できませんでした。';}
      };
      $('work-archive').onclick=$('package-history').onclick=()=>openArchive(getCurrentEvent());
      $('stage-history').onclick=()=>openArchive(stageEvent);
      parcelStore().catch(()=>{});


      // Verification channels must not grant a delivery approval or impersonate a local file read.
      const scopedFiles=l=>allOutputs(l).filter(o=>inScope(o)&&o.current===true);
      function verificationChannels(l){
        const active=scopedFiles(l),members=new Map(active.map(o=>[o.output_id,o.sha256]));
        const matches=(l.package_checks||[]).find(c=>c.ok&&c.run_id===l.run_id&&c.verification_id===l.verification_id&&
          c.files.every(f=>members.get(f.output_id)===f.sha256));
        return {...fileLevels(l),package:matches?.files.length||0,package_checked_at:matches?.at||null,package_sha256:matches?.sha256||null};
      }
      function renderChannels(ledger){
        const c=verificationChannels(ledger);
        const external=ledger.history.find(r=>r.origin==='external'&&scopedFiles(ledger).some(o=>o.output_id===r.output_id));
        const made=generationHistory(ledger);
        const pending=ledger.summary.pending>0;
        $('proof-levels').textContent=['生成時の一致 '+made.length+'件　'+(pending?'現在の内容を判定中':'今回の対象 '+c.current+'件')+'　方法別の一致数（合算なし）','生成 '+c.generated+'　提出ZIP内 '+c.package+'　外部独立照合 '+c.external+'　保存先 '+c.actual,
          c.package_checked_at?'提出ZIPの再確認　'+jst(c.package_checked_at):'',
          external?'外部照合（自己申告）　'+external.tool+' ／ '+jst(external.checked_at):'',
          '配布の承認には元ファイルの再読込が必要です。'].filter(Boolean).join('\n');
      }
      let outsidePick=null,outsideSerial=0;
      const outsideScope=l=>JSON.stringify([ledgerKey(),l.run_id,l.revision,l.verification_id,scopedFiles(l).map(o=>[o.output_id,o.sha256])]);
      function outsideData(raw,ledger){
        const obj=JSON.parse(raw.replace(/^\uFEFF/,''));
        const event=obj.event_id??obj['公演ID'],rev=obj.revision??obj['版'];
        const suffix=obj.sheet_id_suffix??obj['シートID末尾'];
        if(event!=null&&event!==ledger.event_id)throw Error('別公演のJSONです。公演IDを確認してください。');
        if(rev!=null&&rev!==ledger.revision)throw Error('版が異なります。現在のrev.'+ledger.revision+'を選択してください。');
        if(suffix!=null&&suffix!==state.sheet?.id.slice(-8))throw Error('接続シートが異なります。');
        if(obj.verification_id!=null&&obj.verification_id!==ledger.verification_id)throw Error('照合時点が異なります。最新の検証IDで照合してください。');
        if(obj.run_id!=null&&obj.run_id!==ledger.run_id)throw Error('別の作業記録です。');
        const list=Array.isArray(obj)?obj:obj.files||obj['提出ZIP内の照合済み配布物'];
        if(!Array.isArray(list)||!list.length||list.length>200)throw Error('照合対象の配列を確認してください。');
        const items=list.map(r=>({output_id:r.output_id??r['出力ID'],bytes:r.bytes??r['バイト数'],sha256:r.sha256??r['SHA-256']}));
        if(items.some(i=>i.bytes==null))throw Error('各ファイルのバイト数が必要です。');
        return batchDigests(JSON.stringify(items),scopedFiles(ledger));
      }
      function resetOutside(clear=true){
        outsideSerial++;outsidePick=null;$('outside-apply').disabled=true;
        $('outside-review').textContent='';
        if(clear)$('outside-paste').value='';
      }
      async function previewOutside(file){
        resetOutside(!!file);
        const serial=outsideSerial,out=$('outside-review'),key=ledgerKey(),proof=currentProof();
        try{
          if(!proofReady())throw Error('先にシートと照合してください。');
          if(file&&file.size>150000)throw Error('150KB以内のJSONを選択してください。');
          const raw=file?await file.text():$('outside-paste').value.trim();
          if(!raw||raw.length>150000)throw Error('JSON本文を確認してください。');
          await refreshDigests();
          if(serial!==outsideSerial)return;
          if(key!==ledgerKey()||proof!==currentProof()||!proofReady())throw Error('照合対象が変わりました。');
          const l=deliveryReport(),rows=outsideData(raw,l);
          const failed=rows.filter(r=>!r.hash_match);
          const missing=scopedFiles(l).filter(o=>!rows.some(r=>r.output_id===o.output_id));
          out.textContent=['プレビュー　'+(rows.length-failed.length)+' / '+rows.length+'件一致　'+l.event_id,
            '不一致 '+failed.length+'件　今回の入力にない対象 '+missing.length+'件',
            ...failed.map(r=>r.output_id.slice(0,8)+'　'+(r.byte_match===false?'バイト数不一致':'SHA-256不一致')),
            ...missing.map(r=>r.output_id.slice(0,8)+'　未入力')].join('\n');
          outsidePick={scope:outsideScope(l),raw};$('outside-apply').disabled=false;
        }catch(err){if(serial===outsideSerial)out.textContent=err instanceof SyntaxError||err instanceof TypeError?'JSONを読み取れません。':err.message;}
      }
      $('outside-paste').oninput=()=>resetOutside(false);
      $('outside-reset').onclick=()=>resetOutside();
      $('outside-preview').onclick=()=>previewOutside();
      $('outside-file').onchange=e=>{
        const f=e.target.files[0];e.target.value='';
        if(f)previewOutside(f);
      };
      const dropZone=$('outside-drop');
      dropZone.ondragover=e=>{e.preventDefault();dropZone.dataset.drag='true';};
      dropZone.ondragleave=()=>delete dropZone.dataset.drag;
      dropZone.ondrop=e=>{
        e.preventDefault();e.stopPropagation();delete dropZone.dataset.drag;
        if(e.dataTransfer.files.length===1)previewOutside(e.dataTransfer.files[0]);
        else{resetOutside();$('outside-review').textContent='JSONを1ファイルずつ選択してください。';}
      };
      $('outside-apply').onclick=()=>{
        const l=deliveryReport(),out=$('outside-review'),tool=$('outside-tool').value.trim();
        try{
          if(!tool)throw Error('計算したツール名を入力してください。');
          if(!outsidePick||!proofReady()||outsidePick.scope!==outsideScope(l))throw Error('対象が変わりました。照合後に再選択してください。');
          const checks=outsideData(outsidePick.raw,l);
          for(const r of checks){r.origin='external';r.tool=tool;r.message='独立計算（自己申告）　'+r.message;}
          saveComparisons(l,checks);
          resetOutside();
          out.textContent='外部照合に記録　'+checks.filter(r=>r.hash_match).length+' / '+checks.length+'件一致。元ファイルの再読込・共有承認は未実施です。';
          renderChannels(l);
        }catch(err){out.textContent=err.message;}
      };


      // Practice uses its own keys; it never completes any production/manual device checks.
      const fieldReportsKey='backstage.field.v36';
      function fieldRecord(){
        const d=practiceData(),e=deviceEnvironment();
        return {schema:'backstage.practice.v51',at:nowISO(),mode:deviceMode(),browser:e.browser_hint,iphone_hint:e.iphone_hint,
          manual:d.manual||{},started:d.started||null,steps:Object.fromEntries(practiceSteps.map(([k])=>[k,d[k]||null])),
          scope:'練習用公演のみ。実公演の同期・実機の本人確認は含みません。'};
      }
      function importedFields(){
        try{return JSON.parse(localStorage.getItem(fieldReportsKey))?.filter(r=>['backstage.practice.v36','backstage.practice.v37','backstage.practice.v38','backstage.practice.v39','backstage.practice.v40','backstage.practice.v41','backstage.practice.v42','backstage.practice.v43','backstage.practice.v44','backstage.practice.v45','backstage.practice.v46','backstage.practice.v47','backstage.practice.v48','backstage.practice.v49','backstage.practice.v50','backstage.practice.v51'].includes(r?.schema)).slice(0,8)||[];}
        catch{return [];}
      }
      function fieldLine(r){
        const count=practiceSteps.filter(([k])=>r.steps[k]).length;
        return (r.iphone_hint?'iPhone情報あり':'iPhone情報なし')+' ／ '+r.browser+' ／ '+r.mode+'　'+count+'/5　手動 '+Object.keys(r.manual||{}).length+'/6　'+jst(r.at);
      }
      function renderField(){
        const rows=importedFields();
        $('field-records').textContent=rows.length?'取り込み済み（自己申告・練習のみ）\n'+rows.map(fieldLine).join('\n'):'';
      }
      $('field-save').onclick=()=>{
        const d=fieldRecord();
        downloadCopy(jsonFile(d),'practice-v51-'+Date.now()+'.json');
        $('field-feedback').textContent=fieldLine(d)+'　練習結果をダウンロード要求しました。';
      };
      $('field-read').onclick=()=>$('field-input').click();
      $('field-input').onchange=async e=>{
        const f=e.target.files[0];e.target.value='';if(!f)return;
        const out=$('field-feedback');
        try{
          if(f.size>16000)throw Error();
          const r=JSON.parse((await f.text()).replace(/^\uFEFF/,''));
          const validDate=t=>typeof t==='string'&&Number.isFinite(Date.parse(t))&&new Date(t).toISOString()===t;
          if(!['backstage.practice.v36','backstage.practice.v37','backstage.practice.v38','backstage.practice.v39','backstage.practice.v40','backstage.practice.v41','backstage.practice.v42','backstage.practice.v43','backstage.practice.v44','backstage.practice.v45','backstage.practice.v46','backstage.practice.v47','backstage.practice.v48','backstage.practice.v49','backstage.practice.v50','backstage.practice.v51'].includes(r.schema)||!validDate(r.at)||!validDate(r.started)||
            !['ブラウザ','ホーム画面'].includes(r.mode)||typeof r.iphone_hint!=='boolean'||
            !['Chrome','Firefox','Safari系','不明'].includes(r.browser))throw Error();
          let prev=r.started,gap=false;
          const steps={};
          for(const [k] of practiceSteps){
            const t=r.steps[k];
            if(t===null)gap=true;
            else if(gap||!validDate(t)||t<prev||t>r.at)throw Error();
            steps[k]=t;if(t)prev=t;
          }
          const manual=Object.fromEntries(liveTests.filter(([k])=>validDate(r.manual?.[k])&&r.manual[k]>=r.started&&r.manual[k]<=r.at).map(([k])=>[k,r.manual[k]]));
          const row={manual,schema:r.schema,started:r.started,at:r.at,mode:r.mode,iphone_hint:r.iphone_hint,browser:r.browser,steps};
          const rows=importedFields(),already=rows.find(o=>o.started===row.started&&o.mode===row.mode);
          if(already&&already.at>row.at){out.textContent='より新しい練習記録があります。';return;}
          storeVerified(fieldReportsKey,[row,...rows.filter(o=>o!==already)].slice(0,8));
          renderField();out.textContent='練習結果を取り込みました。実公演の確認件数には含みません。';
        }catch{out.textContent='v36〜v51の練習結果を確認できません。ファイルと端末の保存容量をご確認ください。';}
      };
      renderField();


      const flowNames=['保存先を確認','開始データを照合','セトリを一括登録','保存前の差分を確認','Google保存','保存直後の総合テスト','共通PDFと配布ZIPを作成','最終照合','最終テスト','Muse提出用ZIPを作成'];
      const trailKey=()=>JSON.stringify(['backstage.flow.v36',state.sheet?.id,readRun().run_id]);
      function traces(){
        try{return JSON.parse(sessionStorage.getItem(trailKey())||'[]');}catch{return [];}
      }
      function traceStep(step,action){
        if(!state.sheet)return;
        try{
          const key=trailKey(),entries=traces();
          entries.push({step,action,at:nowISO(),event_id:state.selectedEventId});
          sessionStorage.setItem(key,JSON.stringify(entries.slice(-100)));
        }catch{showToast('作業履歴を保持できません。');}
      }
      function flowReport(packaging=false){
        const s=state.sheet,ev=getCurrentEvent(),id=ev?.event_id;
        if(!s||!ev)return null;
        const r=readRun(),ledger=deliveryReport(),tests=phaseResults(r);
        const same=r.after?.event_id===id&&r.after.revision===ev.revision;
        const start=r.start?.app===$('app-version').textContent?r.start:null;
        const saved=same?r.after:null,final=same&&r.final?.event_id===id?r.final:null;
        const entries=traces().filter(x=>x.event_id===id||x.step<=3&&x.event_id===start?.event_id);
        const events=entries.filter(x=>x.event_id===id);
        const plan=proofReady()?packetPlan(currentProof(),currentRun(),ledger):null;
        const done=plan&&!plan.gaps.length&&r.parcel?.identity===plan.identity?r.parcel:null;
        const outputs=plan?.receipts||[];
        let log=[];
        try{if(start||saved)log=readHistory(s.id).filter(h=>h.event_id===id&&h.action==='Google保存'&&h.app===$('app-version').textContent&&
          (h.verification_id===saved?.verification_id&&saved||start&&h.started_at>=start.checked_at))
          .map(({started_at,checked_at,outcome,verification_id,stages})=>({started_at,checked_at,outcome,verification_id,review:stages?.find(x=>x.stage==='変更内容の承認待ち')?.at}));}catch{}
        const firstSave=log.at(-1);
        const batches=batchRecords(r).filter(x=>x.event_id===id&&x.run_id===r.run_id);
        const scores=(r.scores||[]).filter(t=>t.event_id===id&&t.revision===ev.revision);
        const submissions=(r.submissions||[]).filter(o=>o.event_id===id&&o.revision===ev.revision);
        const parcel=submissions[0];
        const previous=scores.find(t=>t.phase==='final');
        const produced=generationHistory(ledger);
        const pair=produced.filter(o=>!o.parent_output_id);
        const made=pair.some(o=>o.members?.length===4)&&pair.some(o=>!o.members&&o.role==='スタッフ共通');
        const generatedAt=made?pair.map(o=>o.created_at).sort().at(-1):null;
        const channels=verificationChannels(ledger);
        channels.generated_at_creation=produced.length;
        channels.pending=ledger.summary.pending;
        channels.awaiting_proof=!proofReady();
        const fresh=!!(saved&&proofReady()&&r.hash===s.hash&&final?.verification_id===currentProof()?.verification_id);
        const latestTest=fresh&&tests.final;
        const history={
          6:generatedAt&&outputs.length!==2?'作成済み・現在の内容を再確認':null,
          7:final&&!fresh?'前回照合済み・再照合待ち':null,
          8:latestTest&&!latestTest.passed?'最新テストに不一致あり':!latestTest&&previous?'前回 '+previous.passed_count+'/'+previous.case_count+'・'+(fresh?'最新照合後に再テスト':'再照合待ち'):null
        };
        const checkpoint=(phase,test)=>phase&&test?.passed?test.tested_at:null;
        const at=[start?.checked_at,start?.checked_at,events.find(x=>x.action==='登録完了')?.at,
          events.find(x=>x.action==='差分表示')?.at||firstSave?.review,saved?.checked_at,
          checkpoint(saved,tests.after_save),outputs.length===2?outputs.map(o=>o.created_at).sort().at(-1):generatedAt,final?.checked_at,
          latestTest?checkpoint(final,latestTest):previous?.passed?previous.tested_at:null,packaging?null:parcel?.requested_at||done?.at];
        const steps=flowNames.map((name,i)=>{
          const visits=entries.filter(x=>x.step===i+1&&x.action==='ナビから移動');
          const batch=[5,8].includes(i)?batches.find(b=>b.verification_id===(i===5?saved:final)?.verification_id):null;
          const begin=visits[0]?.at||(i===4?firstSave?.started_at:[5,8].includes(i)?batch?.started_at:null);
          const end=at[i]||null;
          return {step:i+1,name,started_at:begin&&(!end||begin<=end)?begin:null,completed_at:end,
            nav_visits:visits.length,needs_review:!!history[i]||(i===9&&!!parcel&&!done)||([5,8].includes(i)&&batch?.status!=='完了'&&!!batch),
            result:history[i]||(end?(i===3?'差分表示':i===9?'作成・ダウンロード要求':'完了'):i===9&&packaging?'このZIPの作成中':
              [5,8].includes(i)&&batch?'要確認':visits.length?'完了未確認':'記録なし')};
        });
        const time=nowISO();
        const text=[ev.date+'　'+id+'　rev.'+ev.revision,
          start?'開始照合から '+Math.max(0,Math.round((Date.parse(time)-Date.parse(start.checked_at))/1000))+'秒':'開始記録なし',
          'Google保存の完了記録 '+log.filter(h=>h.outcome==='完了').length+'件　キャンセル '+log.filter(h=>h.outcome==='キャンセル').length+'件',
          ...steps.map(t=>t.step+'　'+t.name+'　'+t.result+'（ナビ '+t.nav_visits+'回）'+(t.completed_at?'\n　'+jst(t.completed_at):'')),
          ...log.map(t=>'Google保存　'+t.outcome+'　'+jst(t.checked_at)),
          '生成時の一致 '+produced.length+'件　現在 '+(channels.awaiting_proof?'再照合待ち':channels.pending?'判定中':channels.current+'件')+'　保存先からの再読込一致 '+channels.actual+'件',
          ...scores.map(t=>(t.phase==='final'?'最終':'保存直後')+'テスト '+t.passed_count+'/'+t.case_count+'　'+jst(t.tested_at)+'　'+t.verification_id.slice(0,8)),
          ...submissions.map(p=>p.name+'　'+p.bytes+' B　作成 '+jst(p.at)+'　要求 '+jst(p.requested_at)+'　再取得要求 '+p.repeats.length+'回　期限 '+jst(p.expires_at)+'　SHA-256 '+p.sha),
          ...(parcel&&!done?['前回の提出履歴です。現在の検証結果は別途確認してください。']:[]),
          '記録なしは未実施または別経路です。共有・チャット添付は確認対象外です。'].join('\n');
        return {app:$('app-version').textContent,event_id:id,revision:ev.revision,run_id:r.run_id,at:time,steps,events:entries,save_attempts:log,
          batches:batches.map(({status,started_at,ended_at,stage,verification_id})=>({status,started_at,ended_at,stage,verification_id})),
          channels,submissions,scores,latest_verification_id:final?.verification_id||null,submission_current:!!done,text};
      }
      function refreshFlow(){
        const data=flowReport();
        $('work-report').textContent=data?.text||'シートに接続して公演を選択してください。';
        $('work-copy').disabled=$('work-save').disabled=!data;
        return data;
      }
      $('work-trail').ontoggle=()=>{if($('work-trail').open)refreshFlow();};
      $('work-save').onclick=()=>{const r=refreshFlow();if(r)downloadReport(r,'muse-workflow');};
      $('work-copy').onclick=async()=>{
        const r=refreshFlow();if(!r)return;
        try{await navigator.clipboard.writeText(r.text);$('work-copy').textContent='コピーしました';}
        catch{const range=document.createRange();range.selectNodeContents($('work-report'));getSelection().removeAllRanges();getSelection().addRange(range);$('work-copy').textContent='選択した文章をコピーしてください';}
      };

      // Clock and optional cue marks stay on this device, separate from Sheets and exports.
      const clockHM=ms=>new Date(ms).toLocaleTimeString('ja-JP',{hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
      const clockKey=ev=>'backstage.clock.1.'+JSON.stringify([state.sheet?.id||'',!!state.demo,state.artistName,ev.event_id,ev.date]);
      const clockMemory=new Map();
      let timerRecord, timerKey, clockTick,clockReview;
      let wakeLock,wakeWanted=false,wakeGeneration=0,clockStopped=false;
      function stopLighting(){
        clockStopped=true;
        wakeWanted=false;
        dropWake();
        wakeState('画面点灯を維持する');
      }
      function readClock(key){
        if(clockMemory.has(key))return clockMemory.get(key);
        try{
          const rec=JSON.parse(localStorage.getItem(key));
          if(rec && Number.isSafeInteger(rec.end)&&Date.now()-rec.end>=86400000){localStorage.removeItem(key);return null;}
          if(rec && Number.isSafeInteger(rec.start)&&Number.isSafeInteger(rec.end)&&rec.start>0&&
             rec.end>rec.start&&rec.end-rec.start<=86400000&&Number.isSafeInteger(rec.slot)&&
             typeof rec.fixed==='boolean'&&Date.now()-rec.end<86400000)return rec;
        }catch{}
        return null;
      }
      function refreshClockLink(ev=getCurrentEvent()){
        const active=ev&&readClock(clockKey(ev));
        $('onstage').textContent=active?'計測に戻る':'ライブ当日';
        $('onstage').toggleAttribute('data-running',!!active);
        $('clock-return').hidden=!active;
        $('clock-return').title=active?'計測中　'+ev.event_name:'';
        $('clock-return').setAttribute('aria-label',active?'計測に戻る　'+ev.event_name:'計測に戻る');
      }
      function wakeState(text,active=false){
        const btn=$('wake-toggle');
        btn.textContent=text;btn.setAttribute('aria-pressed',String(active));
      }
      function dropWake(){
        wakeGeneration++;
        const old=wakeLock;wakeLock=null;
        if(old)old.release().catch(()=>{});
      }
      async function keepAwake(){
        if(!wakeWanted||!$('stage-dialog').open||document.hidden||wakeLock)return;
        const attempt=++wakeGeneration;
        if(!navigator.wakeLock?.request){
          wakeState('点灯維持に非対応・自動ロックに注意');
          $('wake-toggle').disabled=true;return;
        }
        wakeState('点灯維持をリクエスト中…');
        try{
          const lock=await navigator.wakeLock.request('screen');
          if(attempt!==wakeGeneration||document.hidden||!$('stage-dialog').open){
            await lock.release();return;
          }
          if(lock.released)throw Error();
          wakeLock=lock;wakeState('● 画面点灯中',true);
          lock.addEventListener('release',()=>{
            if(lock!==wakeLock)return;
            wakeLock=null;wakeState('点灯維持が解除されました・再試行');
          },{once:true});
        }catch{if(attempt===wakeGeneration)wakeState('点灯を維持できません・再試行');}
      }
      $('wake-toggle').onclick=()=>{
        clockStopped=false;
        if(wakeLock||wakeWanted&&!wakeLock&&$('wake-toggle').textContent.includes('リクエスト中')){wakeWanted=false;dropWake();wakeState('画面点灯を維持する');}
        else{wakeWanted=true;keepAwake();}
      };
      function clockPlan(){
        const fixed=$('clock-fixed').checked,slot=Number(stageEvent.slot_sec),now=Date.now();
        $('clock-until').hidden=!fixed;
        let end=now+slot*1000;
        let issue=slot>0&&slot<=86400?'':'持ち時間を確認してください';
        if(fixed){
          const value=$('clock-until').value;
          const [h,m]=value.split(':').map(Number);
          const date=new Date(now);date.setHours(h,m,0,0);end=date.getTime();
          if(end<=now){date.setDate(date.getDate()+1);end=date.getTime();}
          issue=!value||!Number.isFinite(end)?'終演時刻を入力してください':
            end-now>43200000?'12時間以内の終演時刻を指定してください':'';
        }
        const tomorrow=new Date(end).getDate()!==new Date(now).getDate();
        $('clock-plan').textContent=issue||(fixed?(tomorrow?'翌日 ':'本日 ')+clockHM(end)+' 終演（端末時刻）':'開始から '+formatSec(slot)+' を計測');
        $('clock-start').disabled=!!issue;
        return issue?null:{start:now,end,fixed,slot:Math.round(slot),rev:stageEvent.revision||1};
      }
      // Cue taps are optional. The last tap is a measurement, not an automatic
      // indication that a track has ended. The clock never advances the setlist.
      let cueList=[],cueTotal=0,cueOrder='';
      const cueClock=ms=>new Date(ms).toLocaleTimeString('ja-JP',{
        hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'
      });
      function prepareCueList(rows,labels){
        cueTotal=0;
        cueOrder=JSON.stringify(rows.map(r=>[r.row_id,r.type,r.song_id,r.duration_sec,r.title]));
        cueList=rows.map((r,i)=>{
          const duration=Number(r.duration_sec)||0;
          const offset=cueTotal;
          cueTotal+=duration;
          const title=r.type==='SE'?materialTitle(r):r.title===r.type?'':r.title;
          const text=[labels[i],title||(!r.title&&r.type==='曲'?'曲名未設定':'')].filter(Boolean).join('　');
          const li=v36Node('li',''),btn=v36Node('button','','cue-pick');
          li.dataset.type=r.type;btn.type='button';
          btn.setAttribute('aria-label',(i+1)+'行目 '+text+' '+formatSec(duration)+' の開始を記録');
          btn.append(v36Node('span',labels[i]),v36Node('strong',title||''),v36Node('time',formatSec(duration)));
          btn.onclick=()=>markCue(i);
          li.append(btn);
          return {li,btn,offset,text,duration};
        });
        $('stage-list').replaceChildren(...cueList.map(c=>c.li));
      }
      function validCueMarks(rec){
        return rec?.order===cueOrder&&Array.isArray(rec.marks)&&rec.marks.every(m=>
          Number.isInteger(m?.index)&&cueList[m.index]&&Number.isSafeInteger(m.at)&&m.at>=rec.start);
      }
      function cueError(text){
        $('cue-error').textContent=text;$('cue-error').hidden=!text;
      }
      function markCue(index){
        if(!timerRecord||!$('stage-dialog').open||clockReview)return;
        const rec=readClock(timerKey);
        if(!rec||JSON.stringify(rec)!==JSON.stringify(timerRecord)){
          syncClock();cueError('計測が別の画面で変わりました。現在の位置を確認してください。');return;
        }
        if(externalChange||stageSubject!==subjectKey(stageEvent)){
          cueError('公演が変更されました。曲順を確認してから当日モードを開き直してください。');return;
        }
        const marks=validCueMarks(rec)?rec.marks.slice():[];
        if(index===null){
          if(!marks.length)return;
          marks.pop();
        }else{
          if(!cueList[index]||marks.at(-1)?.index===index)return;
          const at=Date.now();
          if(at<(marks.at(-1)?.at??rec.start))return cueError('端末の時刻を確認してください。');
          marks.push({index,at});
        }
        const next={...rec,order:cueOrder,marks:marks.slice(-100)};
        if(!marks.length){delete next.order;delete next.marks;}
        try{
          if(clockMemory.has(timerKey))clockMemory.set(timerKey,next);
          else localStorage.setItem(timerKey,JSON.stringify(next));
        }catch{
          cueError('開始位置を保存できませんでした。タイマーは続いています。');return;
        }
        timerRecord=next;
        renderCues();
        if(index===null&&!marks.length)$('stage-list').scrollTop=0;
      }
      $('cue-undo').onclick=()=>markCue(null);
      function renderCues(){
        const active=!!timerRecord,valid=validCueMarks(timerRecord);
        const mark=valid?timerRecord.marks.at(-1):null;
        const current=mark&&cueList[mark.index];
        $('stage-progress').hidden=!active||!cueList.length;
        $('cue-tip').hidden=!!current;
        $('cue-panel').hidden=$('cue-undo').hidden=!current;
        cueError(timerRecord?.marks&&!valid?'曲順や時間が変わりました。次の区間の開始時にタップし直してください。':'');
        cueList.forEach(({li,btn},i)=>{
          btn.disabled=!active;
          if(active)btn.setAttribute('aria-pressed',String(mark?.index===i));
          else btn.removeAttribute('aria-pressed');
          li.toggleAttribute('data-past',!!mark&&i<mark.index);
          li.toggleAttribute('data-current',mark?.index===i);
        });
        if(!current)return;
        const rec=timerRecord;
        // Measure from the original start, even after undo or jumping past a row.
        const elapsed=Math.floor((mark.at-rec.start)/1000);
        const drift=elapsed-current.offset;
        const finish=rec.start+(cueTotal+drift)*1000;
        const margin=Math.floor(rec.end/1000)-Math.floor(finish/1000);
        const tomorrow=new Date(finish).toDateString()!==new Date(rec.start).toDateString();
        $('cue-now').textContent=current.text;
        $('cue-next').textContent=cueList[mark.index+1]?.text||'終演';
        $('cue-drift').dataset.kind=drift>0?'late':drift<0?'early':'on';
        $('cue-drift').textContent=drift===0?'予定どおり':
          (drift>0?'＋':'−')+formatSec(Math.abs(drift))+(drift>0?' 押し':' 巻き');
        $('cue-margin').dataset.kind=margin<0?'over':'on';
        $('cue-margin').textContent=(margin<0?'超過見込み ':'見込み余裕 ')+formatSec(Math.abs(margin));
        $('cue-finish').textContent='終演見込み '+(tomorrow?'翌日 ':'')+cueClock(finish)+'（'+cueClock(mark.at)+' 記録時）';
        revealCue();
      }
      function revealCue(){
        const list=$('stage-list'),row=list.querySelector('[data-current]');
        if(!row||!$('stage-dialog').open)return;
        const top=row.getBoundingClientRect().top-list.getBoundingClientRect().top;
        if(top<0||top+row.offsetHeight*2>list.clientHeight)list.scrollTop+=top;
      }
      window.addEventListener('resize',revealCue);
      function displayClock(){
        const rec=timerRecord;
        if(!rec)return;
        const now=Date.now();
        const left=Math.ceil((rec.end-now)/1000);
        const elapsed=Math.max(0,Math.floor((now-rec.start)/1000));
        const tone=left<0?'over':left<=60?'last':left<=300?'soon':'normal';
        $('clock-running').dataset.tone=tone;
        $('clock-label').textContent=left<0?'超過':left===0?'終了時刻':'残り';
        $('clock-time').textContent=(left<0?'+':'')+formatSec(Math.abs(left));
        $('clock-elapsed').textContent='経過 '+formatSec(elapsed)+'　'+(rec.fixed?'終演指定 ':'終了 ')+clockHM(rec.end);
        $('clock-info').textContent='開始 '+clockHM(rec.start)+'　'+(rec.fixed?'時刻固定':'持ち時間 '+formatSec(rec.slot))+' ／ 閉じても計測継続';
        const warn=[clockMemory.has(timerKey)?'この画面のみで計測中です。再起動すると失われます。':'',
          rec.slot!==Number(stageEvent.slot_sec)||rec.rev!==(stageEvent.revision||1)?'公演の設定が変わりました。開始時の終了時刻で計測しています。':'',
          now<rec.start?'端末時計が開始時刻より前になっています。時刻を確認してください。':''].filter(Boolean).join(' ');
        if($('clock-note').textContent!==warn)$('clock-note').textContent=warn;
        $('clock-note').hidden=!warn;
      }
      function syncClock(){
        clearInterval(clockTick);
        const wasRunning=!!timerRecord;
        timerRecord=clockReview?null:readClock(timerKey);
        if(wasRunning&&!timerRecord)stopLighting();
        const active=!!timerRecord;
        if(active)$('stage-text').hidden=true;
        $('stage-dialog').toggleAttribute('data-running',active);
        $('clock-actions').hidden=clockReview;
        $('clock-running').hidden=$('clock-end').hidden=!active;
        $('clock-start').hidden=$('clock-config').hidden=active||clockReview;
        $('stage-time').hidden=active;
        $('clock-note').hidden=true;
        renderCues();
        if(active){displayClock();clockTick=setInterval(displayClock,500);}
        else if(!clockReview)clockPlan();
        refreshClockLink();
      }
      function enterClock(review){
        clockReview=review;timerRecord=null;clockStopped=false;timerKey=clockKey(stageEvent);
        $('clock-fixed').checked=false;$('clock-until').value='';
        $('cue-error').hidden=true;
        $('wake-toggle').disabled=false;wakeWanted=true;
        keepAwake();syncClock();
      }
      $('clock-fixed').onchange=$('clock-until').oninput=clockPlan;
      $('clock-start').onclick=()=>{
        if(clockReview||readClock(timerKey))return syncClock();
        const rec=clockPlan();
        if(!rec)return;
        try{
          localStorage.setItem(timerKey,JSON.stringify(rec));
          if(!readClock(timerKey))throw Error();
        }catch{clockMemory.set(timerKey,rec);}
        syncClock();
        if(clockStopped){wakeWanted=true;clockStopped=false;}
        if(wakeWanted)keepAwake();
      };
      $('clock-end').onclick=async()=>{
        const key=timerKey,old=timerRecord;
        if(!old || !await ask('計測を終了しますか？','開始 '+clockHM(old.start)+'　終了予定 '+clockHM(old.end),
          'タイマーと曲の開始記録を消去します。進行表とGoogleシートは変わりません。','計測を終了',true))return;
        if(key!==timerKey||JSON.stringify(readClock(key))!==JSON.stringify(old)){
          syncClock();cueError('計測が別の画面で変わったため、終了を中止しました。');return;
        }
        try{
          if(!clockMemory.has(key))localStorage.removeItem(key);
          clockMemory.delete(key);syncClock();
        }catch{
          $('clock-note').hidden=false;$('clock-note').textContent='計測記録を消去できません。端末の保存設定を確認してください。';
        }
      };
      $('stage-dialog').addEventListener('close',()=>{
        if($('stage-dialog').open)return;
        clearInterval(clockTick);wakeWanted=false;dropWake();refreshClockLink();
      });
      function resumeClock(){
        if(!$('stage-dialog').open||document.hidden)return;
        syncClock();keepAwake();stageStatus();
      }
      document.addEventListener('visibilitychange',()=>{if(document.hidden)dropWake();else resumeClock();});
      window.addEventListener('pagehide',dropWake);
      window.addEventListener('pageshow',resumeClock);
      window.addEventListener('storage',e=>{
        if(!e.key||e.key.startsWith('backstage.clock.1.')){
          refreshClockLink();
          if($('stage-dialog').open)syncClock();
        }
      });

      // Presentation settings are local to the artist and separate from the show data.
      const captionKey=()=>JSON.stringify(['backstage.post.40',!!state.demo,state.artistName.trim()]);
      const captionDefault='{日付} {会場}\n{公演名}\n\n{曲順}';
      function previewCaption(){
        const rows=getEventRows(stageEvent.event_id),labels=runningOrderLabels(rows);
        const values={'日付':stageEvent.date,'会場':stageEvent.venue,'名義':state.artistName,'公演名':stageEvent.event_name,
          '曲順':rows.flatMap((r,i)=>r.type==='曲'||r.type==='EC'?[labels[i]+'　'+r.title]:[]).join('\n')};
        const style=$('caption-style').value;
        const template=style==='custom'?$('caption-format').value:style==='simple'?'{曲順}':captionDefault+(style==='cube'?'\n\n#きゅぶセトリ':'');
        $('caption-custom').hidden=style!=='custom';
        $('stage-caption').value=template.replace(/\{(日付|会場|名義|公演名|曲順)\}/g,(_,key)=>values[key]||'').trim();
        $('stage-copy').disabled=!$('stage-caption').value;
        $('caption-remember').disabled=!state.artistName.trim()||!$('stage-caption').value;
        $('caption-note').textContent='この端末の「'+state.artistName+'」用です。投稿前に内容を確認してください。';
      }
      function loadCaption(){
        let cfg;
        try{cfg=JSON.parse(localStorage.getItem(captionKey()));}catch{}
        $('caption-style').value=['standard','simple','cube','custom'].includes(cfg?.style)?cfg.style:$('post-link').hidden?'standard':'cube';
        $('caption-format').value=typeof cfg?.format==='string'?cfg.format:captionDefault;
        previewCaption();
      }
      $('caption-style').onchange=$('caption-format').oninput=previewCaption;
      $('caption-remember').onclick=()=>{
        const style=$('caption-style').value,format=$('caption-format').value;
        if(!getCurrentEvent()||stageSubject!==subjectKey(getCurrentEvent())||externalChange)return $('caption-note').textContent='公演を開き直してください。';
        try{
          storeVerified(captionKey(),{style,format});
          $('caption-note').textContent='「'+state.artistName+'」の書式をこのブラウザに保存しました。';
        }catch{$('caption-note').textContent='端末に保存できません。空き容量とブラウザの設定を確認してください。';}
      };

      // Keep comparable snapshots from this run only. Visibility must be measured, never inferred from a zero count.
      function phonePhases(){
        if(!state.sheet)return {};
        const r=readRun(),phases=r.phonePhases||{};
        return Object.fromEntries(Object.entries(phases).filter(([,v])=>v.event_id===state.selectedEventId&&
          v.app===$('app-version').textContent&&(v.saved_revision??v.revision)===getCurrentEvent()?.revision));
      }
      function comparePhones(phases){
        const snapshots={};
        for(const [key,p] of Object.entries(phases)){
          const visible=p.checks.filter(c=>c.width===768&&c.draft_button);
          const heights=visible.map(c=>c.draft_button.height);
          snapshots[key]={checked_at:p.checked_at,checks:p.checks.length,review:p.checks.filter(c=>c.review).length,
            draft_768_visible:visible.length,draft_min_height:heights.length?Math.min(...heights):null};
        }
        const first=snapshots.before_save;
        const assessment=!first?'未同期時の診断なし':!first.draft_768_visible?'下書きボタン未測定':
          first.draft_min_height<44?'保存前の下書きボタンが44px未満':'保存前の下書きボタンは44px以上';
        const text=Object.entries({before_save:'保存前',after_save:'保存直後',final:'最終照合'}).map(([k,label])=>{
          const s=snapshots[k];
          return label+'　'+(!s?'未実施':s.checks+'画面中 '+s.review+'件要確認 ／ 768px '+(s.draft_768_visible?'下書き 最小'+s.draft_min_height+'px':'下書き非表示・判定外'));
        }).join('\n')+'\n'+assessment;
        return {snapshots,assessment,text};
      }
      function rememberPhone(report){
        if(!state.sheet||!report.complete||report.event_id!==state.selectedEventId)return;
        const run=readRun(),phase=report.phase;
        if(!['before_save','after_save','final'].includes(phase))return;
        if(phase==='before_save'){
          run.pendingPhone=report;
          $('phone-comparison').textContent=comparePhones({before_save:report}).text;
        }else{
          if(!proofReady()||run.after?.event_id!==report.event_id)return;
          (run.phonePhases??={})[phase]=report;
          $('phone-comparison').textContent=comparePhones(phonePhases()).text;
        }
        keepRun(run);
      }

      // Identity and thresholds shared by the editor, practice and logic tests.
      function motionKind(grip,dx,dy){
        if(Math.hypot(dx,dy)<10)return 'wait';
        return grip||Math.abs(dx)<Math.abs(dy)*1.5?'cancel':'swipe';
      }
      const revealDelete=(open,dx)=>open?dx<30:dx<=-48;
      const canUndoRow=(same,stable,blocked,now,until)=>same&&stable&&!blocked&&now<=until;
      const dropAllowed=(from,to,n)=>Number.isInteger(from)&&Number.isInteger(to)&&from!==to&&from>=0&&to>=0&&from<n&&to<n;
      function moveRow(rows,from,to){
        if(!dropAllowed(from,to,rows.length))return false;
        rows.splice(to,0,rows.splice(from,1)[0]);
        rows.forEach((r,i)=>r.order_no=i+1);
        return true;
      }
      function practiceRows(n){
        const names=['SE','Shining','MC','Summer Soda','Twinkle Illusion','私たちの魔法','MC','bubbles','VTR','SE2',
          '東京は夜の七時','Shining','Summer Soda','MC','私たちの魔法','bubbles','MC','Twinkle Illusion','東京は夜の七時','Shining'];
        return names.slice(0,n).map((name,i)=>{
          const type=i===n-1?'EC':name.startsWith('SE')?'SE':name==='MC'?'MC':name==='VTR'?'その他':'曲';
          return {row_id:'lab-'+(i+1),order_no:i+1,type,title:type==='EC'?'Shining':name,
            duration_sec:type==='MC'?30*(i+1):type==='SE'?30:230};
        });
      }
      function removePracticeRow(rows,id){
        const i=rows.findIndex(r=>r.row_id===id);
        if(i<0)return false;
        rows.splice(i,1);
        rows.forEach((r,j)=>r.order_no=j+1);
        return true;
      }
      function gestureCases(){
        const results=[],add=(group,name,passed)=>results.push({id:'G'+(results.length+1),group,name,passed:!!passed});
        for(const [a,b] of [[18,3],[3,18],[1,20],[20,1],[1,2],[2,1],[4,8],[7,5],[15,19],[19,14],[10,1],[5,20]]){
          const rows=practiceRows(20),ids=rows.map(r=>r.row_id);
          moveRow(rows,a-1,b-1);
          const expected=ids.filter((_,i)=>i!==a-1);
          expected.splice(b-1,0,ids[a-1]);
          add('長押し・移動',a+'行目→'+b+'行目',rows.every((r,i)=>r.order_no===i+1&&r.row_id===expected[i]));
        }
        for(const [dx,dy,open,yes] of [[-48,0,0,1],[-47,0,0,0],[-70,12,0,1],[-80,80,0,0],[90,0,0,0],[-9,0,0,0],
          [29,0,1,1],[30,0,1,0],[80,0,1,0],[-11,0,1,1],[-60,40,0,1],[-60,41,0,0]])
          add('スワイプ削除','開始'+open+' 移動 '+dx+' / '+dy,(motionKind(false,dx,dy)==='swipe'&&revealDelete(open,dx))===!!yes);
        for(const [a,b,c,t,ok] of [[1,1,0,0,1],[1,1,0,11999,1],[1,1,0,12000,1],[1,1,0,12001,0],[0,1,0,1,0],[1,0,0,2,0],[1,1,1,3,0],[0,0,1,4,0]])
          add('元に戻す','同一対象・状態・禁止・経過ms '+[a,b,c,t].join('/'),!!canUndoRow(a,b,c,t,12000)===!!ok);
        for(const [grip,x,y,want] of [[true,0,0,'wait'],[true,6,7,'wait'],[true,0,10,'cancel'],[true,-60,0,'cancel'],[false,0,30,'cancel'],[false,20,20,'cancel']])
          add('中止・誤操作',(grip?'取っ手':'本文')+' '+x+' / '+y,motionKind(grip,x,y)===want);
        for(const j of [0,5]){const rows=practiceRows(5);add('中止・誤操作',j?'範囲外':'同じ位置',!moveRow(rows,0,j)&&rows[0].row_id==='lab-1');}
        for(const i of [1,2,3,7,9,10,12,20]){
          const rows=practiceRows(20),before=rows.map(r=>r.row_id);
          add('同名曲・区分',i+'行目 '+rows[i-1].type,removePracticeRow(rows,'lab-'+i)&&rows.length===19&&
            rows.every((r,k)=>r.order_no===k+1&&r.row_id===before[k+(k>=i-1?1:0)]));
        }
        return results;
      }

      function dragObservation(g){
        return {input:g.input,from:g.from+1,preview_to:g.inside?g.to+1:null,
          duration_ms:Math.round(performance.now()-g.pressed),auto_scroll_ms:Math.round(g.scrollMs||0),auto_scroll:!!g.scrolled};
      }
      const labDialog=$('gesture-lab'),labList=$('lab-list');
      const lab={rows:[],actions:[],history:[],started:null,undo:null,pending:null,
        cancel(g,reason){
          notePractice('cancel',g.rows[g.from],{...dragObservation(g),reason});
          if(g.preview)$('lab-note').textContent='移動を中止しました（'+reason+'）。枠内で行番号を確認して離してください。';
        },
        move(from,to,input,g){
          const old=this.rows.map(r=>({...r}));
          if(!moveRow(this.rows,from,to))return;
          this.undo=old;
          notePractice('move',old[from],{...dragObservation(g),to:to+1,input},old);
          paintLab((from+1)+'行目 → '+(to+1)+'行目に移動しました');
          markMoved(labList.children[to]);
          labList.children[to].scrollIntoView({block:'nearest'});
        },
        reveal(input,id){
          lab.lastSwipe=input;notePractice('reveal',lab.rows.find(r=>r.row_id===id),{input});
          $('lab-note').textContent='「削除」を押すと、対象の行を確認できます。';
        }
      };
      // Per-device evidence is separate from show data and from the Google API.
      // Retain the v43 database name so an update never strands a practice journal.
      // Write-ahead copies contain local test evidence only. No show rows or credentials.
      // A separate index survives changes to the practice object store. Never replace
      // an expected digest with a different row having the same session and sequence.
      const inventoryKey='backstage.practice.index.1';
      // Keep an independent, size-bounded copy beside the index. It never supplies
      // the reference hashes. A partial read must not replace a complete copy.
      const safetyKey='backstage.practice.reserve.1';
      const previousSafety=safetyKey+'.previous',limitBytes=192000,traceKey='backstage.practice.trace.1';
      const build='51.1',transitionKey='backstage.upgrade.1',lastUpgrade=transitionKey+'.result';
      let safetyTimer,safetyMessage='',reserveState='確認中',reserveWarning=false,autoSummary='',safetyQueue=Promise.resolve();
      let traceFailed=false,safetyEpoch=0;
      function practiceTraceEntries(){
        try{return JSON.parse(localStorage.getItem(traceKey)||'[]').slice(-80);}catch{return [];}
      }
      function markHealth(kind,code=''){
        try{
          const a=inventoryStatus;
          const row={at:nowISO(),build,kind,code,actual:savedLog.length,expected:a.expected??null,
            missing:a.missing?.length??null,changed:a.changed?.length??null,pending:pendingEvidence.size};
          const entries=[...practiceTraceEntries(),row].slice(-80);
          localStorage.setItem(traceKey,JSON.stringify(entries));
          traceFailed=false;
        }catch{traceFailed=true;}
      }
      function paintTrace(){
        $('protection-events').replaceChildren(...practiceTraceEntries().reverse().map(r=>v36Node('li',
          jst(r.at)+'　'+r.kind+'　'+r.build+'\n本体 '+r.actual+' ／ 索引 '+(r.expected??'未確認')+
          '　未保存 '+r.pending+'　欠落 '+(r.missing??'未確認')+'　変更・重複 '+(r.changed??'未確認')+(r.code?'　'+r.code:''))));
      }
      function copyInfo(key){
        try{return JSON.parse(localStorage.getItem(key));}catch{return null;}
      }
      function safetyLabel(){
        const copy=copyInfo(safetyKey);
        return (copy?'予備コピー '+copy.count+'件（'+jst(copy.at)+'）':'端末の予備コピーなし')+
          ' ／ 確定ZIPの参照 '+(readOnlySession.archives||[]).length+'件。'+safetyMessage;
      }
      function renderPracticeProtection(){
        const current=copyInfo(safetyKey),past=copyInfo(previousSafety);
        const size=typeof current?.data==='string'?Math.max(0,Math.floor(current.data.length*.75)-(current.data.match(/=*$/)?.[0].length||0)):0;
        const pct=Math.min(100,Math.round(1000*size/limitBytes)/10),near=pct>=80;
        $('history-safety').textContent=safetyLabel();
        $('reserve-meter').value=size;
        $('reserve-health').textContent='予備コピー　'+reserveState;
        $('reserve-health').toggleAttribute('data-warning',reserveWarning||near);
        $('reserve-detail').textContent='圧縮後 '+size.toLocaleString('ja-JP')+' / 192,000 バイト（'+pct+'%・1世代あたり）\n'+
          (past?'前の世代 '+past.count+'件　'+jst(past.at):'前の世代なし')+
          (near?'\n容量が残り少なくなりました。履歴をJSONで退避してください。':'')+
          (traceFailed?'\n端末の記録を書き込めません。':'');
        $('reserve-diagnosis').textContent=autoSummary;
        $('reserve-quick').hidden=!inventoryStatus.missing?.length;
        const warning=!inventoryStatus.ok||reserveWarning||near||traceFailed;
        $('protection-alert').hidden=!warning;
        $('protection-alert').textContent=!inventoryStatus.ok?'練習履歴を確認してください。'+autoSummary:
          traceFailed?'端末の記録を保存できません。':reserveWarning?'予備コピーを確認してください。':near?'予備コピーの使用量 '+pct+'%':'';
        $('protection-open').textContent=warning?'⚠ 履歴の保護・更新結果':'履歴の保護・更新結果';
      }
      async function unpackCopy(copy){
        if(!copy||!Number.isSafeInteger(copy.count)||typeof copy.data!=='string'||copy.data.length>limitBytes*4/3)throw Error();
        const bytes=Uint8Array.from(atob(copy.data),c=>c.charCodeAt(0));
        const reader=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip')).getReader();
        const parts=[];let size=0;
        for(;;){
          const {done,value}=await reader.read();if(done)break;
          if((size+=value.length)>20000000){await reader.cancel();throw Error();}
          parts.push(value);
        }
        const rows=JSON.parse(await new Blob(parts).text());
        if(!Array.isArray(rows)||rows.length!==copy.count||new Set(rows.map(recordKey)).size!==rows.length)throw Error();
        if(copy.hash&&copy.hash!==await jsonHash(rows))throw Error();
        return rows;
      }
      async function verifyCopy(copy,known){
        const rows=await unpackCopy(copy);
        const list=await Promise.all(rows.map(describeRow));
        if(list.some(([key,digest])=>known.get(key)!==digest))throw Error();
        return rows;
      }
      function saveSafety(){
        clearTimeout(safetyTimer);
        const epoch=safetyEpoch;
        safetyQueue=safetyQueue.then(()=>writeSafety(epoch)).catch(()=>false);
        return safetyQueue;
      }
      async function writeSafety(epoch){
        if(epoch!==safetyEpoch||!inventoryStatus.ok||writing||pendingEvidence.size||journalFailed)return false;
        if(!savedLog.length){
          reserveState=copyInfo(safetyKey)?'件数を確認してください':'対象の履歴なし';
          reserveWarning=!!copyInfo(safetyKey);renderPracticeProtection();return !reserveWarning;
        }
        try{
          const reference=localStorage.getItem(inventoryKey),entries=JSON.parse(reference).entries,known=new Map(entries);
          const rows=savedLog.slice();
          if(rows.length!==known.size||known.size!==entries.length)return false;
          const stamp=await jsonHash(entries);
          const oldRaw=localStorage.getItem(safetyKey),old=copyInfo(safetyKey);
          let verified=false;
          if(old?.count>rows.length)throw Error();
          if(old)try{await verifyCopy(old,known);verified=true;}catch{}
          if(!verified||old.count!==rows.length||!old.hash){
            const input=new TextEncoder().encode(JSON.stringify(rows));
            if(input.length>20000000)throw new DOMException('limit','QuotaExceededError');
            const buffer=await new Response(new Blob([input]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer();
            if(buffer.byteLength>limitBytes)throw new DOMException('limit','QuotaExceededError');
            const data=new Uint8Array(buffer);let binary='';
            for(let i=0;i<data.length;i+=8192)binary+=String.fromCharCode(...data.subarray(i,i+8192));
            const next={at:nowISO(),count:rows.length,stamp,data:btoa(binary),hash:await jsonHash(rows)};
            await verifyCopy(next,known);
            const payload=JSON.stringify(next);
            if(epoch!==safetyEpoch||localStorage.getItem(inventoryKey)!==reference||localStorage.getItem(safetyKey)!==oldRaw||!inventoryStatus.ok)return false;
            if(verified&&old.count!==rows.length){
              localStorage.setItem(previousSafety,oldRaw);
              if(localStorage.getItem(previousSafety)!==oldRaw)throw Error();
            }
            localStorage.setItem(safetyKey,payload);
            if(localStorage.getItem(safetyKey)!==payload)throw Error();
            await verifyCopy(copyInfo(safetyKey),known);
            markHealth('予備コピー保存・解凍照合');
          }
          if(epoch!==safetyEpoch||localStorage.getItem(inventoryKey)!==reference||!inventoryStatus.ok)return false;
          safetyMessage='';reserveWarning=false;reserveState='解凍・内容一致 '+rows.length+' / '+rows.length+'件';
          return true;
        }catch(e){
          reserveWarning=true;reserveState='更新できません';
          safetyMessage=(e.name==='QuotaExceededError'?'容量不足または1世代の上限です。':'保存・解凍照合に失敗しました。')+'JSONを退避してください。';
          markHealth('予備コピー失敗',e.name);return false;
        }finally{renderPracticeProtection();}
      }
      function scheduleSafety(){
        clearTimeout(safetyTimer);
        reserveState='照合中';
        safetyTimer=setTimeout(saveSafety,600);
      }
      async function diagnoseGaps(){
        const info=inventoryStatus;
        autoSummary='';
        if(!info.ok){
          reserveState='履歴本体に要確認あり';
          if(info.missing?.length&&!info.changed?.length){
            const gaps=new Set(info.missing.map(m=>m.key));
            try{
              const candidate=await localHistory(gaps);
              const result=await compareBackup(candidate.actions,getInventory().entries,gaps);
              if(info!==inventoryStatus)return;
              autoSummary=result.conflicts?'相違があります。復旧を停止しました。':
                '欠落 '+gaps.size+'件のうち、端末から復旧可能 '+result.valid.length+'件。'+(result.valid.length<gaps.size?'確定ZIPも確認してください。':'');
            }catch{autoSummary='欠落 '+gaps.size+'件。保存済みの確定ZIPかJSONを選択してください。';}
          }
        }
        renderPracticeProtection();
      }
      async function updateSignature(){
        return {scope:await jsonHash(draftKey(state.sheet?.id)),counts:dataCounts(state),hash:await fingerprint(tables(state)),
          dirty:!!state.sheet?.dirty,history:savedLog.length,expected:inventoryStatus.expected,build,at:nowISO()};
      }
      async function prepareTransfer(){
        await syncLabLog();
        if(busy||resuming||externalChange||conflict||draftWriteFailed||state.sheet?.pendingCheck||pendingEvidence.size||writing)
          throw Error('未保存の操作または照合待ちがあります。完了してから更新してください。');
        const before=await updateSignature();
        const complete=recordAudit().complete;
        if(!complete||!await saveSafety()){
          if((!complete&&!inventoryStatus.missing?.length)||recoveryBlocked()||state.sheet?.dirty||[...journalErrors.keys()].some(k=>k!=='missing'))
            throw Error('更新前に「履歴の保護」で未保存・相違を確認してください。');
          if(!await ask('履歴を退避して更新しますか？',(complete?'予備コピーを更新できません。':'欠落 '+inventoryStatus.missing.length+'件。')+'現在の履歴と索引の控えを保存します。',
            '元の索引と予備コピーは保ちます。更新後に復旧内容を確認してください。','退避して更新'))return false;
          const recovery={app:release,at:before.at,actions:savedLog.slice(),index:getInventory()};
          const key='upgrade-rescue';
          await journal(key,recovery);
          if(!sameRecord(await journal(key),recovery))throw Error('更新前の退避に失敗しました。');
          downloadCopy(jsonFile(recovery),'RECOVERY-'+release+'-'+Date.now()+'.json');
          before.recovery=true;
        }
        if(!welcomeNeeded()){
          if(state.sheet)await captureBackup(true,null,null,'自動・更新前');
          else await localSnapshot('更新前');
        }
        const after=await updateSignature();
        if(after.scope!==before.scope||after.hash!==before.hash||after.history!==before.history||after.dirty!==before.dirty||
          pendingEvidence.size||writing||externalChange||draftWriteFailed||!storeInventory(true))throw Error('更新準備中にデータが変わりました。もう一度確認してください。');
        const raw=JSON.stringify(before);
        sessionStorage.setItem(transitionKey,raw);
        if(sessionStorage.getItem(transitionKey)!==raw)throw Error('引き継ぎ情報を保存できません。');
        markHealth('更新前照合');
        return true;
      }
      async function checkTransfer(){
        const before=JSON.parse(sessionStorage.getItem(transitionKey)||'null');
        const after=await updateSignature();
        let result=copyInfo(lastUpgrade);
        if(before&&after.scope===before.scope&&Date.now()-Date.parse(before.at)<300000&&
           performance.getEntriesByType('navigation')[0]?.type==='reload'){
          const match=after.hash===before.hash&&before.dirty===after.dirty&&before.history===after.history&&inventoryStatus.ok;
          result={...after,from:before.build,match,prior:before.counts,priorHistory:before.history,priorDirty:before.dirty};
          localStorage.setItem(lastUpgrade,JSON.stringify(result));sessionStorage.removeItem(transitionKey);
          markHealth('更新後照合',match?'一致':'要確認');
        }
        const legacy=inventoryStatus.before_update;
        if(legacy?.app==='v50'&&result?.build!==build){
          const matched=legacy.count===after.history&&inventoryStatus.ok;
          result={...after,legacy:true,priorHistory:legacy.count,match:matched};
          try{localStorage.setItem(lastUpgrade,JSON.stringify(result));}catch{}
          markHealth('v50から履歴引き継ぎ',matched?'一致':'要確認');
        }
        const counts=v=>'曲 '+v[0]+' ／ 公演 '+v[1]+' ／ 明細 '+v[2];
        $('upgrade-result').textContent=result?.scope===after.scope&&result.build===build?
          result.legacy?'v50 → '+build+'　'+jst(result.at)+'\n練習履歴 '+result.priorHistory+' → '+result.history+'件　'+(result.match?'索引と一致':'要確認')+'\n起動時　'+counts(result.counts)+'。旧版の3表の更新前照合は未記録です。':
          result.from+' → '+build+'　'+jst(result.at)+'\n更新前　'+counts(result.prior)+' ／ 履歴 '+result.priorHistory+' ／ 下書き '+(result.priorDirty?'あり':'なし')+
          '\n更新後　'+counts(result.counts)+' ／ 履歴 '+result.history+' ／ 下書き '+(result.dirty?'あり':'なし')+'\n'+(result.match?'3表の内容・履歴・下書き状態が一致':'要確認。更新前のバックアップを確認してください。'):
          'ビルド '+build+'　更新前の比較記録なし。起動時　'+counts(after.counts)+' ／ 練習履歴 '+after.history+'件';
      }
      let inventoryStatus={ok:false,message:'履歴を確認中'},recoveryRows=[];
      const pendingEvidence=new Map(), journalErrors=new Map(), recentErrors=[];
      const rescuePrefix='backstage.pending.v45.', logKey='practice-log';
      let databasePromise,writeQueue=Promise.resolve(),journalFailed=false,writing=0;
      const recordKey=r=>r.session_id+'.'+r.sequence;
      const sameRecord=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
      function openJournal(){
        if(!databasePromise)databasePromise=new Promise((resolve,reject)=>{
          const request=indexedDB.open('backstage.checks.v43',1);
          let stopped=false;
          const stop=e=>{stopped=true;clearTimeout(timer);reject(e);};
          const timer=setTimeout(()=>stop(new DOMException('open','TimeoutError')),4000);
          request.onupgradeneeded=()=>{
            request.result.createObjectStore('checks');
            request.result.createObjectStore('practice',{autoIncrement:true});
          };
          request.onerror=()=>stop(request.error);
          request.onblocked=()=>stop(new DOMException('blocked','InvalidStateError'));
          request.onsuccess=()=>{
            clearTimeout(timer);
            const db=request.result;
            if(stopped){db.close();return;}
            db.onversionchange=()=>{db.close();databasePromise=null;};
            db.onclose=()=>{databasePromise=null;};
            resolve(db);
          };
        });
        return databasePromise;
      }
      function reconnectJournal(){
        databasePromise?.then(db=>db.close(),()=>{});
        databasePromise=null;
      }
      function updateRecordStatus(){
        journalFailed=journalErrors.size>0;
        const failed=Array.from(journalErrors.values()).at(-1);
        const problem=failed||(!inventoryStatus.ok&&inventoryStatus.message!=='履歴を確認中'?inventoryStatus.message||'履歴の保護で欠落・変更を確認してください':'')||(!writing&&pendingEvidence.size?'未保存の操作があります':'');
        const text=problem?'確認記録に要対応　'+problem+'。未保存 '+pendingEvidence.size+'件。閉じる前に再試行またはJSON退避を行ってください。':'';
        for(const el of document.querySelectorAll('.journal-warning')){
          if(el.dataset.message===text)continue;
          el.dataset.message=text;
          el.replaceChildren();
          if(!text)continue;
          const retry=v36Node('button','再試行'),backup=v36Node('button','JSON退避');
          retry.onclick=retryEvidence;backup.onclick=saveRescue;
          el.append(document.createTextNode(text),retry,backup);
          if(el.id==='journal-banner'){
            const open=v36Node('button','履歴の保護');open.onclick=openProtection;
            el.append(open);
          }
        }
        for(const el of document.querySelectorAll('.journal-state')){
          el.textContent=problem?'保存の確認が必要です':writing?'端末への記録を確認中…':'端末記録　読み戻し一致 '+savedLog.length+'件（練習履歴）';
        }
      }
      function localOnly(e,key='session'){
        const code=e?.name||'Error';
        const reason=({QuotaExceededError:'端末の空き容量不足',SecurityError:'アクセス制限',NotAllowedError:'許可なし',
          AbortError:'書き込み中断',InvalidStateError:'接続が無効',TimeoutError:'応答なし',DataError:'読み戻し不一致'})[code]||'保存先にアクセスできません';
        journalErrors.set(key,reason+'（'+code+'）');
        markHealth('保存・読み取り失敗',code);
        recentErrors.push({at:nowISO(),area:key.split(':')[0],code});
        if(recentErrors.length>30)recentErrors.shift();
        if(key!=='session')queueMicrotask(()=>keepCheck());
        updateRecordStatus();
      }
      async function journal(key,value,remove=false,itemKey){
        const db=await openJournal();
        return new Promise((resolve,reject)=>{
          const log=key===logKey,table=log?'practice':'checks',read=value===undefined&&!remove;
          const tx=db.transaction(table,read?'readonly':'readwrite');
          const store=tx.objectStore(table);
          const req=remove?(log?store.clear():store.delete(key)):
            read?(log&&itemKey===undefined?store.getAll():store.get(log?itemKey:key)):
            store.put(value,log?itemKey:key);
          const timer=setTimeout(()=>{try{tx.abort();}catch{}reject(new DOMException('transaction','TimeoutError'));},4000);
          tx.oncomplete=()=>{clearTimeout(timer);resolve(req.result);};
          tx.onabort=tx.onerror=()=>{clearTimeout(timer);reject(req.error||tx.error||new DOMException('transaction','AbortError'));};
        });
      }
      function verifyJournalCopy(stored,value){
        if(!sameRecord(stored,value))throw new DOMException('readback','DataError');
      }
      async function resilient(op,reconnect=reconnectJournal){
        try{return await op();}
        catch(err){
          reconnect();
          await new Promise(r=>setTimeout(r,150));
          return op();
        }
      }
      function rescue(item,clear=false){
        if(!item.stash)return;
        for(const area of ['localStorage','sessionStorage']){
          try{
            const store=window[area];
            if(clear){
              if(store.getItem(item.stash)===JSON.stringify(item))store.removeItem(item.stash);
            }else{
              store.setItem(item.stash,JSON.stringify(item));
              if(store.getItem(item.stash)===JSON.stringify(item))break;
            }
          }catch{}
        }
      }
      function queueEvidence(item){
        const {key,value,id}=item;
        writing++;updateRecordStatus();
        const job=writeQueue.then(async()=>{
          if(pendingEvidence.get(id)!==item)return false;
          const rowKey=key===logKey?[value.session_id,value.sequence]:undefined;
          try{
            await resilient(async()=>{
              await journal(key,value,false,rowKey);
              const stored=await journal(key,undefined,false,rowKey);
              verifyJournalCopy(stored,value);
            });
            if(pendingEvidence.get(id)===item){
              pendingEvidence.delete(id);rescue(item,true);
              journalErrors.delete(id);journalErrors.delete('read:'+key);
              if(rowKey&&!savedLog.some(r=>recordKey(r)===recordKey(value))){
                savedLog.push(value);
                await rememberAction(value);markHealth('履歴保存');scheduleSafety();
              }
            }
            return true;
          }catch(e){localOnly(e,id);return false;}
        }).finally(()=>{writing--;updateRecordStatus();});
        writeQueue=job.catch(e=>{localOnly(e,id);return false;});
        return writeQueue;
      }
      function writeJournal(key,value){
        if(key.startsWith('field:')){
          resumeOnActivity();
          (readOnlySession.field??={})[key]=value.at||value.updated_at;
          keepCheck();
        }
        const id=key===logKey?'practice:'+recordKey(value):key;
        const stash=(key===logKey||key.startsWith('field:'))?rescuePrefix+id:null;
        const item={key,id,stash,value:structuredClone(value)};
        const prev=pendingEvidence.get(id);
        if(prev&&prev.stash!==stash)rescue(prev,true);
        pendingEvidence.set(id,item);rescue(item);
        return queueEvidence(item);
      }
      async function readJournal(key){
        if(pendingEvidence.has(key))return pendingEvidence.get(key).value;
        try{
          const value=await resilient(()=>journal(key));
          if(key.startsWith('field:')&&!pendingEvidence.has(key)){
            const expected=readOnlySession.field?.[key];
            if(expected&&(!value||(value.at||value.updated_at)!==expected)){
              localOnly(new DOMException('missing','DataError'),'read:'+key);
              return null;
            }
          }
          if(journalErrors.delete('read:'+key))updateRecordStatus();
          return value;
        }catch(e){localOnly(e,'read:'+key);return null;}
      }
      let savedLog=[];
      function restorePending(){
        const found=new Map();
        for(const area of ['sessionStorage','localStorage']){
          try{
            const store=window[area];
            for(const name of Object.keys(store).filter(k=>k.startsWith(rescuePrefix))){
              const item=JSON.parse(store.getItem(name));
              if(name!==item.stash||name!==rescuePrefix+item.id||!item.value)continue;
              if(item.key===logKey?item.id!=='practice:'+recordKey(item.value):
                !item.key.startsWith('field:')||item.key!==item.id)continue;
              found.set(item.id,item);
            }
          }catch(e){if(e.name==='SyntaxError')localOnly(e,'rescue');}
        }
        for(const item of found.values()){
          pendingEvidence.set(item.id,item);queueEvidence(item);
        }
      }
      function saveRescue(){
        downloadCopy(jsonFile({app:'v51',at:nowISO(),scope:'未保存を含む端末確認記録・公演データなし',
          errors:recentErrors,pending:[...pendingEvidence.values()],practice:practiceResult(),manual:touchRecord}),
          'RECOVERY-v51-'+Date.now()+'.json');
      }
      async function retryEvidence(){
        await writeQueue;
        reconnectJournal();
        for(const item of [...pendingEvidence.values()])queueEvidence(item);
        await writeQueue;
        for(const key of [...journalErrors.keys()]){
          if(key.startsWith('read:'))await readJournal(key.slice(5));
        }
        keepCheck();
        await syncLabLog();
        if($('touch-dialog').open){await loadFieldRecord();await fieldView();}
        if($('lab-history').open)showLabHistory();
        updateRecordStatus();
      }
      window.addEventListener('beforeunload',e=>{
        if(pendingEvidence.size||writing){e.preventDefault();e.returnValue='';}
      });
      restorePending();
      const labNames={start:'練習開始',size:'行数変更',reset:'曲順リセット',move:'移動',reveal:'削除を表示',delete:'削除',undo:'取り消し',cancel:'キャンセル',close:'終了',dismiss:'削除を閉じる',noop:'移動なし',rejected:'操作不成立'};
      const logCounts=rows=>Object.fromEntries(Object.keys(labNames).map(k=>[k,rows.filter(r=>r.action===k).length]));
      const practiceOrder=rows=>rows.map(r=>r.row_id);
      // Goals are opt-in. A free move carries no inferred intent or pass mark.
      const challenges=[
        {from:5,to:2,size:5},{from:18,to:3},{from:3,to:18},{from:1,to:20},{from:20,to:1},
        {from:20,remove:true}
      ];
      let challenge=null;
      const taskSelect=$('lab-task'),taskHint=$('task-instruction');
      challenges.forEach((t,i)=>taskSelect.add(new Option('課題 '+(i+1)+'　'+(t.remove?'EC削除と取消':t.from+' → '+t.to+'行目'),String(i))));
      function stopChallenge(){
        challenge=null;taskSelect.value='';
        $('lab-progress').hidden=false;
        taskHint.hidden=$('task-again').hidden=$('task-next').hidden=true;
      }
      function beginChallenge(index){
        const t=challenges[index],size=t.size||20;
        $('task-negative').checked=false;
        cancelLabGesture();
        $('lab-size').value=String(size);
        resetLab('reset');
        $('lab-guide').open=false;
        $('lab-jump').disabled=true;
        const row=lab.rows[t.from-1];
        const label=t.from+'行目 '+labLabel(row)+(t.remove?' を左スワイプして削除し、元に戻す':' → '+t.to+'行目へ');
        challenge={index,...t,id:row.row_id,label,start:performance.now(),phase:'ready'};
        taskSelect.value=String(index);
        taskHint.hidden=$('task-again').hidden=false;
        $('task-next').hidden=index===challenges.length-1;
        taskHint.textContent=label;taskHint.dataset.state='ready';
        $('lab-progress').hidden=true;
        const card=labList.children[t.from-1];
        card.classList.add('task-source');
        labList.scrollTop+=card.getBoundingClientRect().top-labList.getBoundingClientRect().top-64;
      }
      function scoreChallenge(record){
        const t=challenge;
        if(!t||t.done||!['move','delete','undo','cancel','noop','rejected'].includes(record.action))return;
        const elapsed=Math.round(performance.now()-t.start);
        let result='目標未達',msg='対象の行を確認してもう一度試しましょう。';
        const target=record.id===t.id;
        if(record.action==='cancel'){
          result='中止';msg='キャンセルしました。';
        }else if(!t.remove&&record.action==='move'&&target&&record.to===t.to&&record.preview_to===record.to&&record.after[t.to-1]===t.id){
          result='成功';msg=t.to+'行目に移動しました。';
        }else if(t.remove&&target&&record.action==='delete'&&t.phase==='ready'){
          result='取消待ち';msg='「元に戻す」を押してください。';t.phase='undo';t.before=record.before;
        }else if(t.remove&&target&&record.action==='undo'&&t.phase==='undo'&&JSON.stringify(record.after)===JSON.stringify(t.before)){
          result='成功';msg='ECだけを削除し、全行を復元しました。';
        }else if(record.action==='move'){
          msg=(target?'':'別の行を移動しました。')+'結果 '+record.to+'行目。';
        }
        record.challenge={intentional:$('task-negative').checked,number:t.index+1,label:t.label,target_id:t.id,target_to:t.to??null,actual_id:record.id,
          actual_to:record.to??null,preview_to:record.preview_to??null,elapsed_ms:elapsed,result};
        t.done=result!=='取消待ち';
        if(t.done)$('task-negative').checked=false;
        taskHint.dataset.state=result==='成功'?'pass':t.done?'retry':'ready';
        taskHint.textContent=t.label+' ／ '+result+'　'+msg;
      }
      taskSelect.onchange=()=>{
        if(taskSelect.value===''){stopChallenge();$('lab-progress').hidden=false;resetLab('reset');}
        else beginChallenge(Number(taskSelect.value));
      };
      $('task-again').onclick=()=>beginChallenge(challenge.index);
      $('task-next').onclick=()=>beginChallenge(challenge.index+1);

      function notePractice(action,row,details={},before=lab.rows){
        resumeOnActivity();
        const record={session_id:lab.session,practice_session_id:lab.session,review_run_id:readOnlySession.id,tab_id:reviewTab,app:release,sequence:lab.actions.length+1,at:nowISO(),size:lab.size,action,display_mode:deviceMode(),profile:touchRecord?.selected||'unknown',
          id:row?.row_id||null,title:row?.title||null,type:row?.type||null,duration_sec:row?.duration_sec??null,
          before:practiceOrder(before),after:practiceOrder(lab.rows),...details};
        scoreChallenge(record);
        if(action==='undo')record.input=lab.actions.find(a=>a.sequence===record.undo_of)?.input||'unknown';
        lab.actions.push(record);
        lab.history.push(record);
        readOnlySession.owners[record.session_id]=reviewTab;
        (readOnlySession.practice??={})[record.session_id]=record.sequence;
        keepCheck();
        writeJournal(logKey,record);
      }
      function distanceScores(trials,grade){
        const valid=trials.filter(a=>!a.challenge.intentional);
        const measure=rows=>{
          const timed=rows.filter(a=>Number.isFinite(a.duration_ms));
          const avg=k=>timed.length?Math.round(timed.reduce((total,a)=>total+(a[k]||0),0)/timed.length):null;
          return {...grade(rows),timed:timed.length,mean_duration_ms:avg('duration_ms'),mean_scroll_ms:avg('auto_scroll_ms')};
        };
        const ranges=[[18,3],[3,18],[1,20],[20,1]].map(([from,to],index)=>{
          const events=valid.filter(a=>a.challenge.number===index+2);
          return {from,to,first_ten:measure(events.slice(0,10)),extra:measure(events.slice(10)),all:measure(events)};
        });
        const long=valid.filter(a=>a.challenge.number>=2&&a.challenge.number<=5);
        const device=a=>[a.profile||'unknown',a.display_mode||'不明',a.input||'不明'].join(' / ');
        return {ranges,long_moves:measure(long),devices:[...new Set(valid.map(device))].map(label=>({label,...measure(valid.filter(a=>device(a)===label))}))};
      }
      const fractionOf=r=>r.attempts?r.passed+' / '+r.attempts+'（'+r.rate+'%）':'未実施';
      const meanSeconds=value=>value==null?'未計測':(value/1000).toFixed(2)+'秒';
      function showDistances(el,audit){
        const {ranges,devices,long_moves}=audit.score;
        el.append(v36Node('h3','長距離移動　'+fractionOf(long_moves)),v36Node('p','平均操作 '+meanSeconds(long_moves.mean_duration_ms)+'　うち自動スクロール '+meanSeconds(long_moves.mean_scroll_ms)));
        for(const r of ranges){
          const row=v36Node('div','','range-result');
          row.append(v36Node('strong',r.from+' → '+r.to),v36Node('span','最初の10回まで '+fractionOf(r.first_ten)+'　追加 '+fractionOf(r.extra)),
            v36Node('small','平均 '+meanSeconds(r.all.mean_duration_ms)+'　自動スクロール '+meanSeconds(r.all.mean_scroll_ms)));
          el.append(row);
        }
        el.append(v36Node('h3','環境別の成績（環境は本人申告）'),...devices.map(d=>v36Node('p',d.label+'　'+fractionOf(d))));
      }
      function trainingSummary(actions){
        const trials=actions.filter(a=>a.challenge&&a.challenge.result!=='取消待ち');
        function grade(events){
          const attempts=events.filter(r=>!r.challenge.intentional);
          const passes=attempts.filter(r=>r.challenge.result==='成功').length;
          return {attempts:attempts.length,passed:passes,rate:attempts.length?Math.round(passes*1000/attempts.length)/10:null,
            cancelled:attempts.filter(r=>r.challenge.result==='中止').length,intentional:events.length-attempts.length};
        }
        const tasks=challenges.map((t,i)=>{
          const events=trials.filter(a=>a.challenge.number===i+1);
          const real=events.filter(a=>!a.challenge.intentional);
          return {number:i+1,first:real[0]?.challenge.result||'未実施',all:grade(events),after_first:grade(real.slice(1))};
        });
        const inputs=[...new Set(trials.map(a=>a.input||'不明'))];
        return {scope:'課題のみ。中止を含む。意図的な異常操作は別集計。初回後は課題ごとの2回目以降。',
          first_passed:tasks.filter(t=>t.first==='成功').length,first_attempted:tasks.filter(t=>t.all.attempts).length,
          tasks_passed:tasks.filter(t=>t.all.passed).length,all:grade(trials),tasks,
          ...distanceScores(trials,grade),
          input:inputs.map(input=>({input,...grade(trials.filter(r=>(r.input||'不明')===input))})),
          auto_scroll_ms:actions.reduce((n,a)=>n+(a.auto_scroll_ms||0),0),
          undo_count:actions.filter(a=>a.action==='undo').length,
          undo_matched:actions.filter(a=>a.action==='undo'&&a.undo_of&&actions.some(b=>b.session_id===a.session_id&&b.sequence===a.undo_of&&sameRecord(b.before,a.after))).length};
      }
      function recordAudit(){
        const expected=readOnlySession.practice||{};
        const current=lab.history.filter(r=>Object.hasOwn(expected,r.session_id));
        const verified=new Map(savedLog.map(a=>[recordKey(a),a]));
        const sessions=Object.entries(expected).map(([id,total])=>{
          const rows=current.filter(a=>a.session_id===id);
          const matched=rows.filter(a=>a.sequence>=1&&a.sequence<=total&&sameRecord(verified.get(recordKey(a)),a));
          return {id,practice_session_id:id,tab_id:readOnlySession.owners[id]||null,expected:total,read_back:new Set(matched.map(r=>r.sequence)).size};
        });
        const n=sessions.reduce((sum,s)=>sum+s.expected,0),ok=sessions.reduce((sum,s)=>sum+s.read_back,0);
        const duplicates=savedLog.length-new Set(savedLog.map(recordKey)).size;
        const complete=inventoryStatus.ok&&!journalFailed&&!pendingEvidence.size&&!writing&&n===ok&&!duplicates&&current.length===n;
        const fieldRecords=Object.keys(readOnlySession.field||{}).length;
        const thisTab=current.filter(a=>readOnlySession.owners[a.session_id]===reviewTab);
        return {scope:'今回の検証全体（タブ再開を含む）。実機の合否は別判定',since:readOnlySession.since,
          run_id:readOnlySession.id,review_run_id:readOnlySession.id,tab_id:reviewTab,ended_at:readOnlySession.ended_at,duplicates,
          history_check:structuredClone(inventoryStatus),
          totals:{prior:lab.history.length-current.length,run:current.length,tab:thisTab.length,device:lab.history.length},
          tab:{id:reviewTab,score:trainingSummary(thisTab)},
          status:!complete?'記録不完全':n?'読み戻し一致':'今回の練習なし',complete,field_records:fieldRecords,expected:n,read_back:ok,missing:n-ok,
          pending:pendingEvidence.size,errors:reviewErrors(),sessions,score:trainingSummary(current)};
      }
      function auditLabel(a){
        return a.status+'　'+a.read_back+' / '+a.expected+'件　課題 '+a.score.tasks_passed+' / 6';
      }
      function showLabHistory(){
        showProtection();
        const check=recordAudit(),g=check.score;
        $('practice-score').textContent=check.expected?check.status+'　'+check.read_back+' / '+check.expected+'件　・　取消一致 '+g.undo_matched+' / '+g.undo_count:check.status;
        const stats=$('practice-breakdown');
        stats.parentElement.hidden=!g.tasks.some(t=>t.all.attempts||t.all.intentional);
        stats.parentElement.querySelector('summary').textContent='課題 '+g.tasks_passed+' / 6　成績を見る';
        stats.replaceChildren(v36Node('p','初回成功 '+g.first_passed+' / '+g.first_attempted+'　全試行 '+g.all.passed+' / '+g.all.attempts+'　中止 '+g.all.cancelled+'　意図的な異常操作 '+g.all.intentional),
          ...g.tasks.map(t=>v36Node('p','課題 '+t.number+'　初回 '+t.first+'　2回目以降 '+t.after_first.passed+' / '+t.after_first.attempts)));
        showDistances(stats,check);
        const counts=logCounts(lab.history);
        $('lab-stats').textContent=new Set(lab.history.map(a=>a.session_id)).size+'回の練習　移動 '+counts.move+' ／ 削除 '+counts.delete+' ／ 取り消し '+counts.undo;
        $('lab-history-list').replaceChildren(...[...lab.history].reverse().map(r=>{
          const item=v36Node('li','');
          item.append(v36Node('small',jst(r.at)+' ・ '+r.size+'行 ・ '+(r.input||'操作')+' ・ '+r.session_id.slice(0,8)),
            v36Node('div',[r.challenge?('課題 '+r.challenge.label+' ・ '+(r.challenge.intentional?'意図的な異常 ・ ':'')+r.challenge.result):'',labNames[r.action],r.type!==r.title?r.type:'',r.title,r.type==='MC'?r.duration_sec+'秒':'',r.from?r.from+'行目':'',r.to?'→ '+r.to+'行目':'',r.reason].filter(Boolean).join(' ')));
          return item;
        }));
      }
      function getInventory(){
        const value=JSON.parse(localStorage.getItem(inventoryKey)||'null');
        if(value&&(!Array.isArray(value.entries)||value.count!==value.entries.length))throw Error('履歴索引を確認できません');
        return value||{entries:[]};
      }
      const describeRow=async r=>[recordKey(r),await jsonHash(r),r.at,r.action,r.title];
      function storeInventory(updating=false,entries=null){
        try{
          const previous=getInventory();
          const next=entries||previous.entries;
          const payload=JSON.stringify({app:release,count:next.length,entries:next,
            before_update:updating?{app:release,at:nowISO(),count:next.length,last_key:next.at(-1)?.[0]||null}:previous.before_update});
          localStorage.setItem(inventoryKey,payload);
          if(localStorage.getItem(inventoryKey)!==payload)throw Error();
          return true;
        }catch{
          inventoryStatus={ok:false,message:'履歴索引を記録できません。JSONを退避してください。'};
          return false;
        }
      }
      function forgetInventory(){
        delete readOnlySession.previous;
        safetyEpoch++;clearTimeout(safetyTimer);localStorage.removeItem(safetyKey);localStorage.removeItem(previousSafety);
        localStorage.removeItem(traceKey);localStorage.removeItem(lastUpgrade);reserveWarning=false;safetyMessage='';autoSummary='';
        localStorage.removeItem(inventoryKey);
        inventoryStatus={ok:true,expected:0,read_back:0,missing:[],changed:[]};
        recoveryRows=[];
      }
      async function rememberAction(row){
        try{
          const entry=await describeRow(row),{entries}=getInventory();
          if(entries.some(e=>e[0]===entry[0]))return checkInventory(savedLog);
          if(storeInventory(false,[...entries,entry])&&inventoryStatus.ok){
            inventoryStatus.expected++;inventoryStatus.read_back++;
          }
        }catch{inventoryStatus={ok:false,message:'履歴索引を更新できません'};}
      }
      async function checkInventory(rows){
        try{
          const live=await Promise.all(rows.map(describeRow)),source=getInventory();
          const expected=new Map(source.entries.map(e=>[e[0],e]));
          if(expected.size!==source.entries.length)throw Error();
          const protectedCount=Math.max(copyInfo(safetyKey)?.count||0,copyInfo(previousSafety)?.count||0);
          if(protectedCount>expected.size){
            inventoryStatus={ok:false,expected:protectedCount,read_back:rows.length,message:'索引と履歴が予備コピーより少ないため更新を停止しました。JSONを退避してください。'};
            return;
          }
          for(const sessions of [readOnlySession.previous?.practice,readOnlySession.practice]){
            for(const [id,n] of Object.entries(sessions||{})){
              if(!Number.isSafeInteger(n)||n<0||n>100000)throw Error();
              for(let i=1;i<=n;i++){
                const k=id+'.'+i;
                if(!expected.has(k))expected.set(k,[k,null]);
              }
            }
          }
          const seen=new Set(),changed=[],missing=[];
          for(const row of live){
            const [key,digest]=row;
            if(seen.has(key)||(expected.get(key)?.[1]&&expected.get(key)[1]!==digest))changed.push(key);
            else expected.set(key,row);
            seen.add(key);
          }
          for(const [key,[,sha256,at,action,title]] of expected)if(!seen.has(key))missing.push({key,at,action,title,sha256});
          inventoryStatus={ok:!missing.length&&!changed.length,expected:expected.size,read_back:seen.size,
            missing,changed,before_update:source.before_update||null,legacy:readOnlySession.previous?.app||null};
          if(!source.app||expected.size!==source.entries.length||source.entries.some(e=>!e[1]&&seen.has(e[0])))storeInventory(false,[...expected.values()]);
        }catch{inventoryStatus={ok:false,message:'履歴索引を照合できません。JSONを退避してください。'};}
      }
      function showProtection(){
        const a=inventoryStatus;
        $('protection-status').textContent=a.message||[
          (a.ok?'履歴一致':'要確認')+'　'+a.read_back+' / '+a.expected+'件（端末全体）',
          a.before_update?'更新前 '+a.before_update.app+'　'+jst(a.before_update.at)+'　'+a.before_update.count+'件':'',
          '欠落 '+a.missing.length+'件 ／ 変更・重複 '+a.changed.length+'件',
          a.missing.length&&a.missing.every(m=>m.at)?'欠落期間 '+jst(a.missing.map(m=>m.at).sort()[0])+' 〜 '+jst(a.missing.map(m=>m.at).sort().at(-1)):'',
          a.missing.length?'端末の履歴本体が索引より少ない状態です。まず予備コピー・確定ZIPと比較してください。Googleシートへの書き込みはありません。':''
        ].filter(Boolean).join('\n');
        renderPracticeProtection();
        $('history-details').textContent=a.message||[
          ...a.missing.map(m=>'欠落 '+m.key+' '+(m.at?jst(m.at):'日時不明')+' '+(m.action||'')+' '+(m.title||'')),
          ...a.changed.map(k=>'変更・重複 '+k)
        ].filter(Boolean).join('\n');
      }
      $('history-copy').onclick=exportPractice;
      async function compareBackup(actions,entries,gaps){
        if(!Array.isArray(actions)||actions.length>50000)throw Error();
        const known=new Map(entries),keys=new Set(),valid=[];
        let conflicts=0,unknown=0,duplicates=0;
        for(const row of actions){
          if(typeof row?.session_id!=='string'||!Number.isSafeInteger(row.sequence)||row.sequence<1)throw Error();
          const [key,sha]=await describeRow(row);
          if(!known.get(key)){unknown++;continue;}
          if(sha!==known.get(key)){conflicts++;continue;}
          if(keys.has(key)||!gaps.has(key)){duplicates++;continue;}
          keys.add(key);valid.push(row);
        }
        return {valid,conflicts,unknown,duplicates};
      }
      let compareToken=0;
      function clearPreview(){
        recoveryRows=[];$('restore-add').disabled=true;$('restore-info').textContent='';
        return ++compareToken;
      }
      async function zipHistory(file,ref){
        await loadScript('./pdf.js?release=v51');
        const files=await window.readStageArchive(file,64);
        const manifest=JSON.parse(await files.find(f=>f.name==='manifest.json').text());
        if(!manifest.finalized||!manifest.snapshot_id||(ref&&ref.id!==manifest.snapshot_id)||
           !manifest.record_integrity?.complete||manifest.files.length!==files.length-1||
           new Set(manifest.files.map(f=>f.filename)).size!==manifest.files.length)throw Error();
        for(const entry of manifest.files){
          const f=files.find(f=>f.name===entry.filename);
          if(!f||f.name==='manifest.json'||f.size!==entry.bytes||await fileHash(f)!==entry.sha256)throw Error();
        }
        const known=(readOnlySession.archives||[]).find(a=>a.id===manifest.snapshot_id);
        if(known&&known.sha256!==await fileHash(file))throw Error();
        const records=JSON.parse(await files.find(f=>f.name==='practice.json').text()).actions;
        if(!Array.isArray(records)||records.length!==manifest.record_integrity.totals.device)throw Error();
        return records;
      }
      async function localHistory(gaps){
        const sources=[],unavailable=[];
        const pending=new Set(gaps),known=new Map(getInventory().entries);
        for(const [key,name] of [[safetyKey,'予備コピー'],[previousSafety,'前の世代']]){
          if(!pending.size&&sources.length)break;
          try{
            const copy=copyInfo(key);
            if(!copy)continue;
            const rows=await verifyCopy(copy,known);
            sources.push({rows:sources.length?rows.filter(r=>pending.has(recordKey(r))):rows,name});
            for(const row of rows)pending.delete(recordKey(row));
          }catch{unavailable.push(name);}
        }
        if(pending.size){
          try{
            const rescue=await journal('upgrade-rescue');
            const rows=rescue?.actions?.filter(r=>pending.has(recordKey(r)))||[];
            if(rows.length){
              sources.push({rows,name:'更新前の控え'});
              for(const r of rows)pending.delete(recordKey(r));
            }
          }catch{unavailable.push('更新前の控え');}
        }
        for(const ref of readOnlySession.archives||[]){
          if(!pending.size&&sources.length)break;
          try{
            const archive=await sealedReview(ref);
            const rows=await zipHistory(new Blob([archive.bytes]),ref);
            sources.push({rows:sources.length?rows.filter(r=>pending.has(recordKey(r))):rows,name:(ref.app||'旧版')+' 確定ZIP'});
            for(const row of rows)pending.delete(recordKey(row));
          }catch{unavailable.push((ref.app||'旧版')+' 確定ZIP');}
        }
        if(!sources.length)throw Error('端末で照合できるコピーがありません。ダウンロード済みの確定ZIPまたは練習結果JSONを選択してください。');
        return {actions:sources.flatMap(x=>x.rows),name:sources.map(x=>x.name).join('、')+
          (unavailable.length?'（読み取り不可 '+unavailable.join('、')+'）':'')};
      }
      // A missing current-session row is what we're repairing. Only an unreadable
      // log, conflicting content or an outstanding write blocks this transaction.
      function recoveryBlocked(){
        return !inventoryStatus.missing||!!inventoryStatus.changed?.length||writing>0||
          pendingEvidence.size>0||journalErrors.has('read:'+logKey);
      }
      $('history-local').onclick=()=>previewBackup(null,true);
      async function previewBackup(file,local=false){
        const token=clearPreview(),out=$('restore-info');
        if(!file&&!local)return;
        out.textContent='履歴と照合中…';
        try{
          await syncLabLog();showProtection();
          const gaps=new Set(inventoryStatus.missing.map(m=>m.key));
          if(file?.size>20000000)throw Error();
          const archive=/\.zip$/i.test(file?.name||'');
          const raw=local?await localHistory(gaps):archive?{actions:await zipHistory(file)}:JSON.parse(await file.text());
          const result=await compareBackup(raw.actions||raw.practice?.actions,getInventory().entries,gaps);
          if(token!==compareToken)return;
          const {valid,conflicts,unknown,duplicates}=result;
          const blocked=!!conflicts||recoveryBlocked();
          recoveryRows=blocked?[]:valid;
          out.textContent=(local?raw.name:archive?'確定ZIP 内部照合済み':'練習結果JSON')+'\n追加候補 '+valid.length+'件 ／ 既存・重複 '+duplicates+'件 ／ 内容相違 '+conflicts+'件 ／ 照合元なし '+unknown+'件\n'+
            (blocked?'相違または保存エラーがあるため追加できません。':valid.length?'まだ追加していません。候補のみ追加できます。':'追加対象はありません。')+'\n'+
            valid.slice(0,5).map(r=>jst(r.at)+' '+r.action+' '+(r.title||'')+' '+recordKey(r)).join('\n')+
            (valid.length>5?'\nほか '+(valid.length-5)+'件。対象は欠落明細と照合済みです。':'');
          $('restore-add').disabled=!recoveryRows.length;
        }catch(e){if(token===compareToken)out.textContent=local&&e.message.startsWith('端末で')?e.message:'比較できません。確定ZIPまたは練習結果JSONを確認してください。';}
      }
      $('history-file').onchange=e=>{
        const file=e.target.files[0];e.target.value='';$('history-source').value='';previewBackup(file);
      };
      $('history-source').oninput=clearPreview;
      $('history-compare').onclick=()=>previewBackup(new Blob([$('history-source').value]));
      $('inspect-dialog').addEventListener('close',()=>{$('history-source').value='';clearPreview();});
      function renderRecovery(){
        const report=readOnlySession.recovery_drill;
        $('recovery-status').textContent=report?'復旧練習 '+report.passed_count+' / 8\n'+report.cases.map(c=>(c.passed?'✓ ':'要確認 ')+c.name).join('\n'):'未実施';
      }
      let evidenceTesting=false;
      function lockTests(busy){
        evidenceTesting=busy;
        for(const key of ['simulate-storage','recovery-run','review-seal'])$(key).disabled=busy||!!readOnlySession.ended_at||sealing;
        for(const key of ['review-json','review-copy','review-new'])$(key).disabled=busy;
        $('review-end').disabled=busy||!!readOnlySession.ended_at;
      }
      $('recovery-run').onclick=async()=>{
        if(evidenceTesting||sealing||readOnlySession.ended_at)return;
        lockTests(true);
        const run=readOnlySession.id;
        $('recovery-status').textContent='比較しています…';
        try{
          const rows=Array.from({length:12},(_,i)=>({session_id:'example',sequence:i+1,action:'move',title:'例 '+i}));
          const entries=await Promise.all(rows.map(describeRow)),cases=[];
          const check=(name,passed)=>cases.push({name,passed});
          const preview=(kept,source=rows)=>compareBackup(JSON.parse(JSON.stringify(source)),entries,
            new Set(rows.filter(x=>!kept.some(y=>recordKey(y)===recordKey(x))).map(recordKey)));
          const full=await preview(rows),one=await preview(rows.slice(1)),ten=await preview(rows.slice(10));
          check('重複は追加しない',full.duplicates===12&&!full.valid.length);
          check('欠落1件',one.valid.length===1);
          check('欠落10件',ten.valid.length===10);
          const changed=await preview([],[{...rows[0],title:'変更'}]);
          check('内容相違を拒否',changed.conflicts===1&&!changed.valid.length);
          const middle=await preview(rows.filter(r=>r.sequence!==5));
          check('途中の欠番を特定',middle.valid.length===1&&middle.valid[0].sequence===5);
          const other=await preview([],[{...rows[1],session_id:'other'}]);
          check('別の履歴を除外',other.unknown===1&&!other.valid.length);
          const kept=rows.slice(10),staged=[...ten.valid,...kept];
          check('復旧後の再投入は追加0件',sameRecord(staged,rows)&&!(await preview(staged)).valid.length);
          const simulate=async()=>{
            const next=kept.slice();
            for(const item of ten.valid){next.push(item);if(next.length===5)throw Error('中断');}
            return next;
          };
          const after=await simulate().catch(()=>kept);
          check('途中中断で元の2件を維持',sameRecord(after,rows.slice(10)));
          if(run!==readOnlySession.id||readOnlySession.ended_at||sealing)throw Error();
          readOnlySession.recovery_drill={review_run_id:run,at:nowISO(),scope:'架空データ・メモリ上の模擬',cases,
            passed_count:cases.filter(c=>c.passed).length,passed:cases.every(c=>c.passed)};
          if(!keepCheck())throw Error();
          renderRecovery();refreshReview();refreshGrid();
        }catch{$('recovery-status').textContent='記録できません。検証中の状態で再度お試しください。';}
        finally{lockTests(false);}
      };

      $('restore-add').onclick=async()=>{
        const restore=recoveryRows,token=compareToken;
        if(!restore.length||!await ask('欠落した練習履歴を追加しますか？',
          '端末の索引と内容が一致した '+restore.length+' 件を追加します。',
          '既存の履歴と公演は変更しません。Googleシートへの書き込みはありません。',
          restore.length+'件を端末に追加'))return;
        if(token!==compareToken||recoveryRows!==restore)return;
        $('restore-add').disabled=true;
        markHealth('復旧前');recoveryRows=[];
        try{
          await syncLabLog();
          if(recoveryBlocked())throw Error();
          const gaps=new Map(inventoryStatus.missing.map(m=>[m.key,m.sha256]));
          for(const row of restore)if(gaps.get(recordKey(row))!==await jsonHash(row))throw Error();
          const db=await openJournal();
          await new Promise((resolve,reject)=>{
            const tx=db.transaction('practice','readwrite');
            tx.oncomplete=resolve;tx.onabort=tx.onerror=reject;
            for(const row of restore)tx.objectStore('practice').add(row,[row.session_id,row.sequence]);
          });
          await syncLabLog();
          if(!restore.every(r=>savedLog.some(o=>sameRecord(o,r))))throw Error();
          await saveSafety();await diagnoseGaps();markHealth('復旧後');paintTrace();
          $('restore-info').textContent=restore.length+'件を追加し、読み戻しました。';
        }catch(e){markHealth('復旧失敗',e.name);$('restore-info').textContent='復旧を確認できません。履歴を再照合してください。';}
        inspectRows();
      };
      async function syncLabLog(){
        await writeQueue;
        const rows=await readJournal(logKey);
        if(Array.isArray(rows)){
          savedLog=rows.filter(a=>typeof a?.at==='string'&&typeof a.session_id==='string'&&Number.isInteger(a.sequence));
          await checkInventory(savedLog);
          if(inventoryStatus.ok)scheduleSafety();
          if(savedLog.length!==rows.length)localOnly(new DOMException('history','DataError'),'read:'+logKey);
        }
        const all=new Map(savedLog.map(r=>[recordKey(r),r]));
        for(const item of pendingEvidence.values())if(item.key===logKey)all.set(recordKey(item.value),item.value);
        for(const row of lab.actions)if(!all.has(recordKey(row)))all.set(recordKey(row),row);
        lab.history=[...all.values()].sort((a,b)=>a.at.localeCompare(b.at)||a.sequence-b.sequence);
        if(!pendingEvidence.size&&!writing){
          if(recordAudit().missing)journalErrors.set('missing','今回の練習記録に欠落があります');
          else journalErrors.delete('missing');
        }
        updateRecordStatus();
      }
      const historyReady=syncLabLog();
      const rescuePanel=$('history-rescue'),rescueHome=rescuePanel.parentElement,rescueNext=rescuePanel.nextSibling;
      const guardDialog=$('protection-dialog');
      async function openProtection(){
        if(guardDialog.open)return;
        $('protection-slot').append(rescuePanel);rescuePanel.open=true;
        guardDialog.showModal();guardDialog.scrollTop=0;
        await historyReady;await syncLabLog();showProtection();paintTrace();
        await diagnoseGaps();await saveSafety();showProtection();paintTrace();
      }
      $('protection-open').onclick=openProtection;
      $('reserve-quick').onclick=async()=>{
        await previewBackup(null,true);
        $('restore-info').scrollIntoView({block:'center'});
      };
      $('reserve-retry').onclick=async()=>{
        await retryEvidence();await diagnoseGaps();await saveSafety();showProtection();paintTrace();
      };
      guardDialog.addEventListener('close',()=>{
        rescuePanel.open=false;rescueHome.insertBefore(rescuePanel,rescueNext);$('history-source').value='';clearPreview();
      });
      document.addEventListener('visibilitychange',()=>{
        if(document.hidden){markHealth('バックグラウンド');saveSafety();}
      });
      window.addEventListener('pagehide',()=>markHealth('画面を離れた時点'));
      window.addEventListener('pageshow',e=>{if(e.persisted)syncLabLog().then(diagnoseGaps);});
      historyReady.then(async()=>{
        const prior=practiceTraceEntries().at(-1);
        const kind=performance.getEntriesByType('navigation')[0]?.type==='reload'?'再読み込み':'起動';
        markHealth(kind,prior&&prior.actual>savedLog.length?'前回より '+(prior.actual-savedLog.length)+'件減少':'');
        try{await checkTransfer();}catch{$('upgrade-result').textContent='更新前後の照合は未確認です。';}
        await diagnoseGaps();await saveSafety();
      }).catch(()=>{$('protection-alert').hidden=false;$('protection-alert').textContent='履歴の読み取りを確認してください。';});
      $('lab-log').onclick=async()=>{await syncLabLog();showLabHistory();$('lab-history').showModal();};
      $('lab-forget').onclick=async()=>{
        if(!await ask('練習履歴を削除しますか？','この端末の全練習履歴を削除します。','公演・シート・実機チェックは変わりません。取り消せません。','練習履歴を削除',true))return;
        await writeQueue;
        try{
          await journal('upgrade-rescue',null,true);
          await journal(logKey,null,true);
          for(const [id,item] of pendingEvidence)if(item.key===logKey){
            rescue(item,true);pendingEvidence.delete(id);journalErrors.delete(id);
          }
          savedLog=[];forgetInventory();journalErrors.delete('missing');readOnlySession.practice={};readOnlySession.owners={};keepCheck();updateRecordStatus();
        }
        catch(e){localOnly(e);return;}
        lab.history=[];lab.actions=[];lab.started=null;lab.undo=null;lab.session=null;
        if(labDialog.open)startLab();
        showLabHistory();
      };
      async function exportPractice(){await syncLabLog();downloadCopy(jsonFile(practiceResult()),'gesture-practice-v51-'+Date.now()+'.json');}
      $('lab-history-json').onclick=exportPractice;
      const touchTasks=['Safariでの起動','ホーム画面からのPWA起動','長押しドラッグ','18行目から3行目へ移動','左スワイプで削除して取り消し','縦スクロールと誤操作防止','元に戻す','画面点灯維持と復帰','機内モードで起動','オフライン編集','オフラインPDF作成','再起動後のデータ維持'];
      const touchScope=()=>deviceMode()+' / '+(deviceEnvironment().iphone_hint?'iPhone候補':'その他');
      const touchKey=()=> 'field:'+touchScope();
      const profileTasks=profile=>profile==='android'?['Android Chromeでの起動',...touchTasks.slice(1)]:touchTasks;
      const fieldLabels={unknown:'環境未選択',iphone:'iPhone実機',android:'Android実機',emulation:'タッチエミュレーション',desktop:'PC'};
      let touchRecord=null;
      readJournal(touchKey()).then(record=>{if(!touchRecord&&record)touchRecord=structuredClone(record);});
      async function loadFieldRecord(){
        const key=touchKey();
        const data=await readJournal(key)||{profiles:{},selected:'unknown'};
        if(touchKey()!==key)return;
        touchRecord=structuredClone(data);
        $('touch-profile').value=data.selected;
        drawFieldRecord();
      }
      function claimSuggestions(data){
        const result=[];
        for(const profile of ['desktop','iphone','android','emulation']){
          const actions=lab.history.filter(r=>r.review_run_id===readOnlySession.id&&r.profile===profile&&r.display_mode===deviceMode()&&
            (profile==='desktop'?r.input==='mouse':r.input==='touch')&&!r.challenge?.intentional);
          const restored=r=>actions.some(u=>u.action==='undo'&&u.session_id===r.session_id&&u.undo_of===r.sequence&&sameRecord(u.after,r.before));
          const moved=actions.filter(r=>r.action==='move'&&r.to!==r.from&&r.to===r.preview_to);
          const observations=[
            [2,moved[0]],[3,moved.find(r=>r.from===18&&r.to===3)],
            [4,actions.find(r=>r.action==='delete'&&r.type==='EC'&&restored(r)&&actions.some(x=>x.session_id===r.session_id&&x.id===r.id&&x.action==='reveal'&&x.sequence<r.sequence))],
            [6,moved.find(restored)]
          ];
          for(const [index,row] of observations){
            if(!row)continue;
            const item=data?.profiles?.[profile]?.items?.[index];
            result.push({profile,index,task:profileTasks(profile)[index],input:row.input,mode:row.display_mode,key:recordKey(row),
              pending:!currentClaim(item)||item.result==='未確認'});
          }
        }
        return result;
      }
      function renderSuggestions(profile){
        const box=$('observed-prompts');
        const candidates=claimSuggestions(touchRecord).filter(c=>c.profile===profile&&c.pending);
        box.replaceChildren();box.hidden=!candidates.length;
        if(box.hidden)return;
        box.append(v36Node('strong','操作記録あり・本人確認待ち '+candidates.length+'件'),
          v36Node('p','選択した環境でご自身が結果を確認した項目だけ記録してください。'));
        for(const c of candidates){
          const button=v36Node('button',c.task+'　成功を記録');
          button.disabled=!!readOnlySession.ended_at;
          button.onclick=()=>{
            if(readOnlySession.ended_at||!claimSuggestions(touchRecord).some(r=>r.key===c.key&&r.index===c.index&&r.pending))return drawFieldRecord();
            const data=touchRecord.profiles[profile]??={items:{}};
            data.items[c.index]={task:c.task,result:'成功',at:nowISO(),app:release,review_run_id:readOnlySession.id,
              environment:deviceEnvironment(),observation:c.key};
            saveFieldRecord();drawFieldRecord();
          };
          box.append(button);
        }
      }

      function drawFieldRecord(){
        const profile=$('touch-profile').value;
        const record=touchRecord.profiles[profile]||{};
        renderSuggestions(profile);
        if(profile==='android'&&record.items?.[0]?.task===touchTasks[0]){
          record.legacy_safari=record.items[0];delete record.items[0];
        }
        $('touch-scope').textContent=touchScope()+'　／　操作環境と各結果は本人申告です。タッチ検出だけで実機合格にはしません。';
        $('touch-list').replaceChildren(...profileTasks(profile).map((name,i)=>{
          const line=v36Node('label',name),select=v36Node('select','');
          for(const t of ['未確認','成功','要確認','対象外'])select.add(new Option(t,t));
          select.value=record.items?.[i]?.result||'未確認';
          select.disabled=profile==='unknown';
          select.onchange=()=>{
            const data=touchRecord.profiles[profile]??={items:{}};
            resumeOnActivity();
            data.items[i]={task:name,result:select.value,at:nowISO(),app:release,review_run_id:readOnlySession.id,environment:deviceEnvironment()};
            saveFieldRecord();drawFieldRecord();
          };
          const item=record.items?.[i];
          if(item){
            line.append(v36Node('small',(currentClaim(item)?'今回':'過去')+'　'+(item.app||'旧版')+'　'+jst(item.at)));
            if(!currentClaim(item))select.value='未確認';
          }
          line.append(select);return line;
        }));
        const items=Object.values(record.items||{});
        const results=items.filter(currentClaim).map(x=>x.result);
        $('claim-age').textContent='今回の記録 '+results.length+'件 ／ 過去の申告 '+(items.length-results.length)+'件。過去の記録は今回の合格に含めません。';
        $('field-counts').textContent=fieldLabels[profile]+'　成功 '+results.filter(x=>x==='成功').length+' ／ 要確認 '+results.filter(x=>x==='要確認').length+
          ' ／ 未確認 '+(touchTasks.length-results.filter(x=>x!=='未確認').length)+' ／ 対象外 '+results.filter(x=>x==='対象外').length;
        const entries=lab.history.filter(r=>r.action==='move'||r.action==='reveal');
        fieldView();
        $('touch-observed').textContent='練習の入力記録（端末内全履歴）　'+['mouse','touch','pen'].map((p,i)=>['マウス','タッチ','ペン'][i]+' '+entries.filter(r=>r.input===p).length).join(' ／ ');
      }
      const fieldHints=[
        'Safariで開き、起動と画面表示を確認します。','ホーム画面から起動します。上の環境表示で起動方法を確認してください。',
        '練習で取っ手を約0.4秒長押しして移動します。','練習の課題2を選び、18行目を3行目に移します。',
        '課題6でECを左にスワイプし、削除後に元に戻します。','曲名の上を縦にスクロールし、順番や行数が変わらないか確認します。',
        '移動後に「元に戻す」を押し、曲順を確認します。','当日モードで点灯表示を確認し、他アプリから戻って再確認します。',
        'オフライン準備後、通信を中断できる時だけ機内モードで開き直します。Wi-Fiも確認してください。',
        '練習または分離したデモで編集します。実公演は変更しません。','デモでPDFを作成し、本文を確認してください。実際の配布は不要です。',
        '下のボタンで状態を記録し、再起動後に比較します。最後に通信を戻してください。'
      ];
      let fieldStep=0;
      const transferKey='imported-touch-v44';
      const fieldKey=()=>touchKey()+':'+(touchRecord?.selected||'unknown');
      const timeOfBoot=practiceBoot;
      const networkKey='network:'+touchScope();
      let connections=Promise.resolve();
      function noteNetwork(kind){
        const item={at:nowISO(),kind,online:navigator.onLine};
        connections=connections.then(async()=>{
          const prior=await readJournal(networkKey)||[];
          await writeJournal(networkKey,[...prior.slice(-39),item]);
          if($('touch-dialog').open)fieldView();
        }).catch(localOnly);
      }
      for(const kind of ['offline','online'])window.addEventListener(kind,()=>noteNetwork(kind));
      noteNetwork('open');
      // Keep fingerprints rather than copies of show data in the restart evidence.
      async function restartEvidence(){
        const manual=await readJournal(touchKey());
        const mark=async(id,value)=>[id,await jsonHash(value)];
        return {
          practice:await Promise.all(lab.history.map(a=>mark(recordKey(a),a))),
          tasks:await Promise.all(lab.history.filter(a=>a.challenge).map(a=>mark(recordKey(a),a.challenge))),
          device:await Promise.all(Object.entries(manual?.profiles?.[manual.selected]?.items||{}).map(([id,v])=>mark(id,v)))
        };
      }
      function compareMarks(before,after){
        const past=new Map(before),now=new Map(after);
        const missing=[],changed=[],added=[];
        for(const [id,value] of past){
          if(!now.has(id))missing.push(id);
          else if(now.get(id)!==value)changed.push(id);
        }
        for(const id of now.keys())if(!past.has(id))added.push(id);
        const duplicates=after.length-now.size;
        return {missing,changed,added,duplicates,preserved:!missing.length&&!changed.length&&!duplicates};
      }
      function sequenceIssues(rows){
        const sessions=new Map();
        for(const r of rows){
          const seq=sessions.get(r.session_id)||new Set();
          seq.add(r.sequence);sessions.set(r.session_id,seq);
        }
        return [...sessions].filter(([,seq])=>[...seq].some(n=>n<1||n>seq.size)).map(([id])=>id);
      }
      async function fieldStatus(){
        const key=fieldKey();
        await connections;
        const snap=await readJournal(key+':snapshot');
        const stale=snap&&(!snap.baseline||!snap.app)?'旧版基準・再記録が必要':
          snap&&snap.review_run_id!==readOnlySession.id?'別の検証・再記録が必要':
          snap&&snap.app!==release?'旧版基準・再記録が必要':null;
        const sameBoot=snap?.boot===timeOfBoot;
        const differences=[],details={};
        let comparison=!snap?'未記録':sameBoot?'記録済み・再起動待ち':'再起動後に一致',added=0;
        if(stale)comparison=stale;
        if(snap&&!stale&&!sameBoot){
          await syncLabLog();
          const current=await fieldParts();
          for(const [name,hash] of Object.entries(snap.parts||{})){
            if(name==='練習履歴'&&snap.baseline)continue;
            if(current[name]!==hash)differences.push(name);
          }
          if(snap.baseline){
            const after=await restartEvidence();
            for(const [area,label] of Object.entries({practice:'練習履歴',tasks:'課題結果',device:'実機記録'})){
              const diff=details[area]=compareMarks(snap.baseline[area],after[area]);
              if(diff.missing.length)differences.push(label+' 欠落'+diff.missing.length+'件');
              if(diff.changed.length)differences.push(label+' 変更'+diff.changed.length+'件');
              if(diff.duplicates)differences.push(label+' 重複');
            }
            details.gaps=sequenceIssues(lab.history);
            if(details.gaps.length)differences.push('練習の連番に欠番');
            if(savedLog.length>new Set(savedLog.map(recordKey)).size)differences.push('練習履歴の重複');
            added=details.practice.added.length+details.device.added.length;
            if(added)comparison='既存記録維持';
          }else if(snap.signature!==await fieldSignature()&&!differences.length)differences.push('旧版記録の相違');
          if(differences.length)comparison='再起動後に相違';
        }
        if(journalErrors.has('read:'+key+':snapshot')||journalErrors.has('read:'+touchKey())||journalErrors.has('read:'+logKey))comparison='比較不能';
        if(pendingEvidence.size||writing)comparison='未保存・読み戻し待ち';
        const events=await readJournal(networkKey)||[];
        return {comparison,added:stale?null:added,details,differences,
          baseline_app:snap?.app||(snap?'旧版・バージョン情報未保存':null),baseline_review_run_id:snap?.review_run_id||null,
          compared:!!snap&&!stale&&!sameBoot&&['再起動後に一致','再起動後に相違','既存記録維持'].includes(comparison),
          preserved:['再起動後に一致','既存記録維持'].includes(comparison),
          recorded_at:comparison.startsWith('未保存')?null:snap?.at||null,scope:'同じ起動方法・操作環境の3表、練習、課題、実機記録。端末の再起動は本人確認が必要です。',events};
      }
      async function fieldParts(){
        const entries=[['曲マスター',state.songs],['公演',state.events],['公演明細',state.rows],['練習履歴',lab.history]];
        return Object.fromEntries(await Promise.all(entries.map(async([k,v])=>[k,await jsonHash(v)])));
      }
      async function fieldSignature(){
        await syncLabLog();
        return jsonHash([tables(state),lab.history]);
      }
      async function saveBaseline(){
        await writeQueue;
        resumeOnActivity();
        const run=readOnlySession.id;
        const key=fieldKey(),signature=await fieldSignature();
        if(key!==fieldKey())return;
        if(!recordAudit().complete){
          $('field-compare').textContent='未保存の記録があります。再試行してから記録してください。';return;
        }
        const parts=await fieldParts();
        if(key!==fieldKey())return;
        $('field-compare').textContent='記録を読み戻して確認中…';
        const baseline=await restartEvidence();
        if(key!==fieldKey()||!recordAudit().complete||signature!==await fieldSignature())return;
        if(run!==readOnlySession.id)return false;
        const ok=await writeJournal(key+':snapshot',{signature,parts,baseline,app:release,review_run_id:run,at:nowISO(),boot:timeOfBoot});
        if($('touch-dialog').open)await fieldView();
        return ok;
      }
      $('field-snapshot').onclick=saveBaseline;
      function baselineLabel(info){
        return (info.baseline_app?[info.baseline_app,info.recorded_at?jst(info.recorded_at):'',info.baseline_review_run_id?.slice(0,8)].filter(Boolean).join(' ／ ')+'\n':'')+
          info.comparison+(info.added?'・'+info.added+'件追加':'')+(info.differences.length?' ／ '+info.differences.join('・'):'');
      }
      $('review-baseline').onclick=async e=>{
        const button=e.currentTarget;
        button.disabled=true;
        try{
          const ok=await saveBaseline();
          $('baseline-info').textContent=ok?baselineLabel(await fieldStatus()):'記録できません。未保存の履歴や端末の空き容量を確認してください。';
        }finally{button.disabled=false;}
      };
      let fieldRender=0;
      async function fieldView(){
        const turn=++fieldRender,i=fieldStep;
        const android=touchRecord?.selected==='android'&&i===0;
        $('field-step').textContent=(i+1)+' / '+touchTasks.length+'　'+(android?'Android Chromeでの起動':touchTasks[i]);
        $('field-hint').textContent=android?'Chromeで開き、起動と画面表示を確認します。':fieldHints[i];
        $('field-prev').disabled=i===0;
        $('field-next').disabled=i===touchTasks.length-1;
        const original=$('touch-list').querySelectorAll('select')[i];
        const select=original.cloneNode(true);
        select.value=original.value;select.setAttribute('aria-label','この項目の本人申告');
        select.onchange=()=>{original.value=select.value;original.onchange();};
        $('field-choice').replaceChildren(select);
        $('field-snapshot').disabled=original.disabled;
        const info=await fieldStatus();
        if(turn!==fieldRender)return;
        $('field-compare').textContent=baselineLabel(info);
        const last=info.events.filter(e=>e.kind!=='open'||!e.online).slice(-3);
        $('field-detect').textContent='ブラウザ検知　'+(navigator.onLine?'オンライン':'オフライン')+
          last.map(e=>' ／ '+(e.online?'復帰':e.kind==='open'?'オフライン起動':'切断')+' '+jst(e.at)).join('')+'。機内モード判定は手動です。';
      }
      $('field-prev').onclick=()=>{if(fieldStep>0)fieldStep--;fieldView();};
      $('field-next').onclick=()=>{if(fieldStep<touchTasks.length-1)fieldStep++;fieldView();};
      async function openFieldCheck(){
        if($('touch-dialog').open)return;
        await historyReady;await loadFieldRecord();
        const items=touchRecord.profiles[touchRecord.selected]?.items;
        fieldStep=Math.max(0,touchTasks.findIndex((_,i)=>!currentClaim(items?.[i])||items[i].result==='未確認'));
        fieldView();showTransfers();
        $('touch-dialog').showModal();$('touch-dialog').scrollTop=0;
      }
      async function showTransfers(){
        const items=await readJournal(transferKey)||[];
        $('field-imports').replaceChildren(...items.map(r=>{
          const el=v36Node('details','');
          el.append(v36Node('summary',fieldLabels[r.profile]+' ・ '+r.mode+' ／ '+jst(r.at)+'（外部申告）'));
          r.results.forEach((result,i)=>el.append(v36Node('p',(['v45','v46','v47','v48','v49','v50','v51'].includes(r.app)?profileTasks(r.profile):touchTasks)[i]+'　'+result)));
          el.append(v36Node('p','再起動比較　'+r.comparison+' ／ 通信記録 '+r.events.length+'件'));
          return el;
        }));
      }
      $('field-load').onclick=()=>$('field-load-file').click();
      $('field-load-file').onchange=async e=>{
        const file=e.target.files[0],out=$('field-import-status');e.target.value='';
        if(!file)return;
        try{
          if(file.size>5000000)throw Error();
          const raw=await file.text(),r=JSON.parse(raw),profile=r.manual?.selected;
          const validTime=s=>typeof s==='string'&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString()===s;
          const mode=r.environment?.mode;
          if(!['v43','v44','v45','v46','v47','v48','v49','v50','v51'].includes(r.app)||!validTime(r.checked_at)||!['ホーム画面','ブラウザ'].includes(mode)||
             !['desktop','emulation','iphone','android'].includes(profile)||JSON.stringify(r.tasks)!==JSON.stringify(['v45','v46','v47','v48','v49','v50','v51'].includes(r.app)?profileTasks(profile):touchTasks))throw Error();
          const answers=r.manual.profiles[profile]?.items;
          if(!answers||!Object.keys(answers).length)throw Error();
          const results=r.tasks.map((t,i)=>{
            const item=answers[i];
            if(!item||r.app===release&&(item.app!==release||!r.review_run_id||item.review_run_id!==r.review_run_id))return '未確認';
            if(item.task!==t||!['未確認','対象外','要確認','成功'].includes(item.result)||!validTime(item.at))throw Error();
            return item.result;
          });
          const events=(r.field?.events||[]).slice(-40).map(({kind,at,online})=>{
            if(!['open','online','offline'].includes(kind)||!validTime(at)||typeof online!=='boolean')throw Error();
            return {kind,at,online};
          });
          const comparison=['再起動後に一致','既存記録維持','再起動後に相違','記録済み・再起動待ち'].includes(r.field?.comparison)?r.field.comparison:'未記録';
          const source_sha256=await fileHash(file);
          const list=await readJournal(transferKey)||[];
          if(list.some(x=>x.source_sha256===source_sha256)){out.textContent='取り込み済みです。';return;}
          if(!await writeJournal(transferKey,[{app:r.app,at:r.checked_at,mode,profile,results,events,comparison,source_sha256},...list])){
            out.textContent='端末への保存に失敗しました。再試行してください。';return;
          }
          out.textContent='外部の本人申告として追加しました。端末の結果は維持します。';showTransfers();
        }catch{out.textContent='記録済みの実機記録JSON（v43以降・5MB以内）を確認してください。';}
      };

      function saveFieldRecord(){
        touchRecord.selected=$('touch-profile').value;
        touchRecord.updated_at=nowISO();
        writeJournal(touchKey(),touchRecord).then(()=>{if($('touch-dialog').open)fieldView();});
      }
      $('touch-profile').onchange=()=>{saveFieldRecord();drawFieldRecord();};
      function currentClaim(item){
        return item?.app===release&&item.review_run_id===readOnlySession.id&&item.at>=readOnlySession.since;
      }
      async function touchSummary(){
        await historyReady;
        await syncLabLog();
        for(const key of Object.keys(readOnlySession.field||{}))await readJournal(key);
        const recorded=await readJournal(touchKey())||null;
        const selected=recorded?.selected||'unknown';
        return {field:await fieldStatus(),profile:selected,suggestions:claimSuggestions(recorded),record_integrity:recordAudit(),
          by_profile:Object.entries(recorded?.profiles||{}).map(([profile,r])=>({profile,
            past:Object.values(r.items||{}).filter(item=>!currentClaim(item)).map(({at,app,task,result})=>({at,app,task,result})),
            results:touchTasks.map((t,i)=>currentClaim(r.items?.[i])?r.items[i].result:'未確認')})),app:'v51',scope:'操作環境と実機結果は本人申告。入力方式はブラウザ観測。',checked_at:nowISO(),
          environment:deviceEnvironment(),mode:touchScope(),manual:recorded,review_run_id:readOnlySession.id,tasks:profileTasks(selected),
          observed:lab.history.filter(a=>a.input).map(({action,at,input,session_id,profile,display_mode,from,to,id})=>({action,at,input,session_id,profile,display_mode,from,to,id}))};
      }
      $('touch-json').onclick=async()=>downloadCopy(jsonFile(await touchSummary()),'touch-check-v51-'+Date.now()+'.json');
      for(const b of document.querySelectorAll('[data-touch-check]'))b.onclick=async()=>{
        await openFieldCheck();
      };

      function markMoved(row){
        if(!row)return;
        row.classList.add('just-moved');setTimeout(()=>row.classList.remove('just-moved'),1500);
      }
      const cancelLabGesture=installRowGestures(labList,lab);
      function practiceResult(){
        return {app:'v51',scope:'練習専用・実機判定なし',started_at:lab.started,checked_at:nowISO(),
          initial_count:lab.size,remaining:lab.rows.length,session_id:lab.session,actions:lab.history,
          steps:logCounts(lab.history),session_steps:logCounts(lab.actions),storage_warning:!recordAudit().complete,
          record_integrity:recordAudit(),training:trainingSummary(lab.history),
          catalogs:{5:practiceRows(5),20:practiceRows(20)},
          challenge_results:lab.history.filter(a=>a.challenge).map(a=>({session_id:a.session_id,sequence:a.sequence,...a.challenge})),
          device_verified:false,google_writes:0};
      }
      const labLabel=r=>(r.type==='EC'?'EC ':'')+r.title+(r.type==='MC'?' '+r.duration_sec+'秒':'');
      $('lab-jump').onclick=()=>{
        if(challenge)return;
        const source=$('jump-from');
        source.replaceChildren(...lab.rows.map((r,i)=>new Option((i+1)+'行目　'+labLabel(r),i)));
        source.selectedIndex=Math.min(1,lab.rows.length-1);
        $('jump-dialog').showModal();
      };
      for(const side of ['first','last'])$('jump-'+side).onclick=()=>{
        $('jump-dialog').close();
        if(challenge||!labDialog.open)return;
        const before=lab.rows.slice(),from=$('jump-from').selectedIndex,to=side==='first'?0:before.length-1;
        if(!moveRow(lab.rows,from,to))return paintLab('位置は変わりません。');
        lab.undo=before;
        notePractice('move',before[from],{input:'button',from:from+1,to:to+1,preview_to:to+1},before);
        paintLab(labLabel(before[from])+' を'+(to+1)+'行目に移動しました。');
      };
      $('jump-close').onclick=()=>$('jump-dialog').close();
      const feedbackKey='backstage.feedback.draft.1';
      const feedback=$('feedback-dialog'),feedbackStatus=$('draft-state');
      for(const option of ['曲の追加・削除','並べ替え','保存','配布PDF','当日モード','その他']){
        const label=v36Node('label',option),box=document.createElement('input');
        box.type='checkbox';box.value=option;label.prepend(box);$('feedback-topics').append(label);
      }
      for(let n=1;n<=5;n++){
        const label=v36Node('label','★ '+n),radio=document.createElement('input');
        radio.type='radio';radio.name='rating';radio.value=n;label.prepend(radio);$('feedback-score').append(label);
      }
      const questions={independent:'説明なしで使えた',effort:'セトリ作成の負担が減った',order:'曲順を変更しやすかった',pdf:'PDFを現場で使える',google:'Google連携に不安を感じた',again:'また使いたい'};
      for(const [id,title] of Object.entries(questions)){
        const field=document.createElement('fieldset'),group=document.createElement('div');
        field.append(v36Node('legend',title),group);
        for(let n=1;n<=5;n++){
          const label=v36Node('label',String(n)),radio=document.createElement('input');
          radio.type='radio';radio.name='trial-'+id;radio.value=n;label.prepend(radio);group.append(label);
        }
        const clear=v36Node('button','未回答に戻す');
        clear.onclick=()=>{for(const r of group.querySelectorAll('input'))r.checked=false;feedback.oninput();};
        field.append(clear);$('trial-ratings').append(field);
      }
      function feedbackData(){
        const {mode,browser_hint,width,height}=deviceEnvironment();
        return {app:release,at:nowISO(),environment:{mode,browser_hint,width,height},source:$('feedback-role').value,
          rating:Number(feedback.querySelector('[name=rating]:checked')?.value)||null,
          role:$('trial-user').value,unused:$('trial-unused').value.trim(),wanted:$('trial-wanted').value.trim(),
          scale:'1 そう思わない〜5 そう思う。Googleは不安の強さ',questions,
          answers:Object.fromEntries(Object.keys(questions).map(k=>[k,Number(feedback.querySelector('[name=trial-'+k+']:checked')?.value)||null])),
          topics:Array.from(feedback.querySelectorAll('input[type=checkbox]:checked'),c=>c.value),note:$('trial-note').value.trim()};
      }
      function loadFeedback(data={}){
        $('feedback-role').value=data.source||'実利用者';$('trial-note').value=data.note||'';
        $('trial-user').value=data.role||'未選択';$('trial-unused').value=data.unused||'';$('trial-wanted').value=data.wanted||'';
        for(const box of feedback.querySelectorAll('input'))box.checked=box.type==='radio'?
          Number(box.value)===(box.name==='rating'?data.rating:data.answers?.[box.name.slice(6)]):data.topics?.includes(box.value)||false;
        $('feedback-output').hidden=true;
      }
      for(const b of document.querySelectorAll('[data-feedback]'))b.onclick=()=>{
        try{
          const data=JSON.parse(localStorage.getItem(feedbackKey));
          loadFeedback(data||{});feedbackStatus.textContent=data?'下書き　'+jst(data.at):'';
        }catch{feedbackStatus.textContent='下書きを読み込めません。回答をコピーして保管してください。';}
        feedback.showModal();
      };
      feedback.oninput=()=>{
        $('feedback-output').hidden=true;
        try{
          const data=feedbackData(),raw=JSON.stringify({...data,note:$('trial-note').value});
          localStorage.setItem(feedbackKey,raw);
          if(localStorage.getItem(feedbackKey)!==raw)throw Error();
          feedbackStatus.textContent='このブラウザに保存済み　'+jst(data.at);
        }catch{feedbackStatus.textContent='下書き未保存。回答をコピーして保管してください。';}
      };
      $('feedback-clear').onclick=async()=>{
        if(!await ask('試用メモを消しますか？','このブラウザの回答を消します。','元に戻せません。','下書きを消す',true))return;
        try{localStorage.removeItem(feedbackKey);loadFeedback();feedbackStatus.textContent='下書きを消しました。';}
        catch{feedbackStatus.textContent='下書きを削除できませんでした。';}
      };
      for(const id of ['trial-save','feedback-copy'])$(id).onclick=()=>{
        const d=feedbackData();
        if(!d.rating&&!d.topics.length&&!d.note&&!d.unused&&!d.wanted&&!Object.values(d.answers).some(Boolean))return feedbackStatus.textContent='評価、操作、気づいたことのいずれかを入力してください。';
        if(id==='trial-save')return downloadCopy(jsonFile(d),'trial-v51-'+Date.now()+'.json');
        const text=['舞台裏セトリ '+d.app+'　'+d.source,jst(d.at)+'　'+d.environment.mode,
          d.role,d.scale,...Object.entries(questions).map(([k,title])=>title+'　'+(d.answers[k]||'未回答')),
          '不要な機能　'+(d.unused||'未回答'),'追加希望　'+(d.wanted||'未回答'),'使いやすさ '+(d.rating?d.rating+'/5':'未回答'),d.topics.join('、'),d.note].filter(Boolean).join('\n');
        copyMuseText(text,$('feedback-output'),'回答をコピーしました');
      };

      for(const button of document.querySelectorAll('[data-quick-step]'))button.onclick=()=>{
        fieldStep=Number(button.dataset.quickStep);fieldView();
        $('field-compare').closest('details')?.setAttribute('open','');
      };
      function paintLab(note){
        cancelLabGesture();
        lab.pending=null;labList.inert=false;$('lab-confirm').hidden=true;
        $('lab-note').textContent=note;
        $('lab-back').disabled=!lab.undo;
        $('lab-jump').disabled=!!challenge;
        const steps=logCounts(lab.actions);
        $('lab-progress').replaceChildren(...['移動','スワイプ削除','取り消し'].map((s,i)=>{
          const ok=[steps.move,steps.delete,steps.undo][i];
          return v36Node('span',(ok?'✓ ':'○ ')+s,ok?'done':'');
        }));
        labList.replaceChildren(...lab.rows.map((r,i)=>{
          const card=v36Node('div',''),bar=v36Node('div','','row-strip');
          card.dataset.rowId=r.row_id;
          const grip=v36Node('button','','row-grip'),title=v36Node('button','','compact-row'),del=v36Node('button','削除','swipe-delete');
          grip.setAttribute('aria-label',(i+1)+'行目を長押しで移動');
          grip.onclick=()=>$('lab-note').textContent='取っ手を約0.4秒押し続け、そのまま上下に動かします。';
          title.append(v36Node('b',String(i+1)),v36Node('span',labLabel(r)));
          title.onclick=()=>$('lab-note').textContent='曲名を左にスワイプしてみましょう。';
          del.hidden=true;
          del.onclick=()=>{
            lab.pending=r;labList.inert=true;
            $('lab-confirm').hidden=false;
            $('lab-confirm').querySelector('strong').textContent=(i+1)+'行目 '+labLabel(r)+' を削除しますか？';
            $('lab-no').focus();
          };
          bar.append(grip,title,del);card.append(bar);
          return card;
        }));
      }
      $('lab-no').onclick=()=>{
        notePractice('cancel',lab.pending,{reason:'削除確認'});
        paintLab('削除をキャンセルしました。');
      };
      $('lab-yes').onclick=()=>{
        if(!lab.pending||!lab.rows.includes(lab.pending))return;
        const id=lab.pending.row_id;
        lab.undo=lab.rows.map(r=>({...r}));
        removePracticeRow(lab.rows,id);
        notePractice('delete',lab.pending,{input:lab.lastSwipe,from:lab.pending.order_no},lab.undo);
        paintLab('削除しました。「元に戻す」で取り消せます。');
      };
      $('lab-back').onclick=()=>{
        if(!lab.undo)return;
        const old=lab.rows;
        lab.rows=lab.undo;lab.undo=null;
        const prior=lab.actions.findLast(a=>['delete','move'].includes(a.action));
        notePractice('undo',lab.rows.find(r=>r.row_id===prior?.id),{undo_of:prior?.sequence},old);
        paintLab('直前の操作を取り消しました。');
      };
      function resetLab(reason){
        cancelLabGesture();
        const before=lab.rows;
        lab.size=Number($('lab-size').value);
        lab.rows=practiceRows(lab.size);lab.undo=null;lab.started=lab.started||nowISO();
        notePractice(reason,null,{},before);
        labDialog.querySelector('output').textContent='';
        paintLab(lab.size===20?'上端・下端でスクロール。中央に戻すと止まります。':'左の取っ手を約0.4秒長押ししてみましょう。');
        labList.scrollTop=0;
      }
      function startLab(){
        stopChallenge();
        lab.session=crypto.randomUUID();lab.actions=[];lab.rows=[];lab.started=nowISO();
        resetLab('start');
      }
      $('lab-reset').onclick=()=>challenge?beginChallenge(challenge.index):resetLab('reset');
      $('lab-size').onchange=()=>{stopChallenge();resetLab('size');};
      for(const btn of document.querySelectorAll('[data-open-lab]'))btn.onclick=async()=>{
        await historyReady;
        if(labDialog.open)return;
        labDialog.showModal();startLab();labDialog.scrollTop=0;
      };
      labDialog.addEventListener('close',()=>{
        cancelLabGesture();
        if(lab.pending)notePractice('cancel',lab.pending,{reason:'確認中に終了'});
        stopChallenge();notePractice('close',null);
        if($('touch-dialog').open)drawFieldRecord();
        labList.replaceChildren();lab.pending=null;lab.undo=null;
      });
      $('lab-json').onclick=exportPractice;
      // Session evidence never requires a write or a formal submission.
      // Only lightweight references and counters live here. Practice records stay in IndexedDB.
      const checkKey='backstage.review.v51';
      let sealing=false;
      const traceNames={start:'検証開始',reload:'再読み込み',tab_open:'タブを開く',end:'終了',resume:'再開',seal:'証拠を確定'};
      function reviewEvent(kind,at=nowISO()){
        const run=readOnlySession,entries=Object.entries(run.practice);
        return {kind,at,tab_id:reviewTab,review_run_id:run.id,verification_id:run.latest[inspectionKey()]?.verification_id||null,
          expected:entries.reduce((n,[,v])=>n+v,0),tab_expected:entries.reduce((n,[id,v])=>n+(run.owners[id]===reviewTab?v:0),0)};
      }
      function traceReview(kind){(readOnlySession.trail??=[]).push(reviewEvent(kind));}

      const inspectionKey=()=>JSON.stringify([state.sheet?.id,state.selectedEventId,getCurrentEvent()?.revision]);
      function newReview(prior=null){
        return {id:crypto.randomUUID(),version:0,since:nowISO(),ended_at:null,post_attempts:0,post_ok:0,
          edits:[],starts:[],latest:{},owners:{},errors:[],practice:{},field:{},trail:[],previous:prior?.previous,archives:prior?.archives||[]};
      }
      function loadReview(){
        const saved=JSON.parse(localStorage.getItem(checkKey));
        if(saved&&(!saved.id||!saved.since||!Array.isArray(saved.starts)||!saved.owners||!saved.practice))throw new DOMException('review','DataError');
        return saved;
      }
      let reviewTab=crypto.randomUUID(),readOnlySession=newReview();
      try{
        if(performance.getEntriesByType('navigation')[0]?.type==='reload')reviewTab=sessionStorage.getItem(checkKey+'.tab')||reviewTab;
        sessionStorage.setItem(checkKey+'.tab',reviewTab);
        const prior=loadReview();
        readOnlySession=prior||readOnlySession;
        if(!prior){
          for(const app of ['v50','v49','v48','v47','v46']){
            const previous=JSON.parse(localStorage.getItem('backstage.review.'+app));
            if(!previous?.id||!previous.practice)continue;
            readOnlySession.previous={app,id:previous.id,practice:previous.practice};
            if(Array.isArray(previous.archives))readOnlySession.archives=previous.archives;
            break;
          }
        }
      }catch(e){localOnly(e);}
      let starts=new Map(readOnlySession.starts);
      const reviewErrors=()=>[...new Map([...readOnlySession.errors,...recentErrors].map(e=>[JSON.stringify(e),e])).values()].slice(-30);
      function activateReview(run){
        readOnlySession=run;
        starts=new Map(run.starts);
      }
      function resumeOnActivity(){
        if(readOnlySession.ended_at){
          activateReview(newReview(readOnlySession));traceReview('start');
          recentErrors.length=0;
          keepCheck(true);
        }
      }
      function keepCheck(replace=false){
        try{
          const current=loadReview();
          if(!replace&&current&&(current.id!==readOnlySession.id||current.version!==readOnlySession.version))
            throw new DOMException('changed in another tab','InvalidStateError');
          const next={...readOnlySession,version:readOnlySession.version+1,errors:reviewErrors(),starts:[...starts]};
          const raw=JSON.stringify(next);
          localStorage.setItem(checkKey,raw);
          if(localStorage.getItem(checkKey)!==raw)throw new DOMException('review','DataError');
          readOnlySession=next;
          if(journalErrors.delete('session'))updateRecordStatus();
          return true;
        }catch(e){localOnly(e);return false;}
      }
      if(!journalErrors.has('session')){
        traceReview(!readOnlySession.version?'start':performance.getEntriesByType('navigation')[0]?.type==='reload'?'reload':'tab_open');
        keepCheck();
      }
      window.addEventListener('storage',e=>{
        if(e.key!==checkKey||journalErrors.has('session'))return;
        try{
          const updated=loadReview();
          if(!updated)throw new DOMException('missing','DataError');
          if(updated.id!==readOnlySession.id)recentErrors.length=0;
          activateReview(updated);
          syncLabLog().then(()=>{if($('inspect-dialog').open)inspectRows();});
        }catch(error){localOnly(error);}
      });
      const diagnosticContext=()=>proofContext()||JSON.stringify([state.selectedEventId,tables(state)]);
      function noteRowEdit(action){
        resumeOnActivity();readOnlySession.edits.push({key:inspectionKey(),action,at:nowISO()});
        keepCheck();
      }
      const sampleStates={connected:'接続中',reconnect:'再接続待ち',draft:'未同期',saving:'保存中',update:'更新通知',clock:'計測中',demo:'デモ',offline:'オフライン'};
      function sampleFrame(doc,condition){
        const el=id=>doc.getElementById(id);
        const sync=['reconnect','draft','saving','offline'].includes(condition);
        el('sync-bar').hidden=!sync;
        el('sync-bar').querySelector('.sheet-progress').textContent=condition==='saving'?'Googleシートに保存中…':'';
        el('sync-summary').textContent=sampleStates[condition];
        for(const [id,key] of Object.entries({'btn-draft':'draft','btn-reconnect':'reconnect','demo-label':'demo','clock-return':'clock','update-notice':'update'}))
          if(el(id))el(id).hidden=condition!==key;
        const save=el('btn-save-event');
        if(save){save.disabled=condition==='saving';save.textContent=condition==='saving'?'保存中…':condition==='draft'?'シートに保存':'保存済み';}
        if(el('offline-short'))el('offline-short').textContent=condition==='offline'?'オフライン':'準備完了';
      }
      const previewKey=async(context,kind,mode)=>kind+':'+mode+':'+await jsonHash(context);
      async function archivePreview(context,report,kind='screens'){
        const key=await previewKey(context,kind,report.mode);
        const previous=await readJournal(key);
        await writeJournal(key,{current:report,previous:previous?.current||null});
      }
      function showConditions(record){
        const {current,previous}=record;
        const warnings=current.checks.filter(c=>c.review);
        $('condition-status').textContent=(current.mode==='advanced'?'詳細':'通常')+'　模擬 '+current.checks.length+'画面・要確認 '+warnings.length+
          '画面'+(previous?'　前回 '+previous.checks.filter(c=>c.review).length+'画面':'　初回');
        $('condition-results').replaceChildren(...Object.entries(sampleStates).map(([k,label])=>{
          const group=current.checks.filter(c=>c.condition===k);
          const item=v36Node('details','');
          const bad=group.filter(c=>c.review);
          item.append(v36Node('summary',label+'　'+(bad.length?'要確認 '+bad.length+'件':'5幅・指摘なし')));
          for(const c of group)item.append(v36Node('p',c.width+'px　'+(c.review?[...c.notes,...c.findings.filter(f=>f.kind!=='ellipsis').map(f=>f.selector+' '+f.width+'×'+f.height)].join(' ／ '):'指摘なし')));
          return item;
        }));
        $('condition-save').hidden=false;
        $('condition-save').onclick=()=>downloadCopy(jsonFile(record),'screen-conditions-v51-'+current.mode+'.json');
      }
      async function diagnoseConditions(mode,probe,out,live){
        const context=diagnosticContext(),event=getCurrentEvent();
        const report={app:'v51',mode,scope:'表示条件の模擬・実通信なし',event_id:event?.event_id,revision:event?.revision,environment:deviceEnvironment(),
          verification_id:currentProof()?.verification_id||null,checked_at_sheet:currentProof()?.checked_at||null,connected:!!onlineSession(),unsynced:!!state.sheet?.dirty,checked_at:nowISO(),expected:40,checks:[]};
        if(!event)throw Error('公演を選択してください。');
        for(const condition of Object.keys(sampleStates))for(const width of [320,375,390,430,768]){
          if(!live())return;
          out.textContent=sampleStates[condition]+'　'+width+'px　'+(report.checks.length+1)+' / 40';
          const frame=phoneFrame(probe,width,'card',event,mode);
          sampleFrame(frame.contentDocument,condition);
          await readyFrame(frame,width);
          if(!live())return;
          const m=phoneMetrics(frame,width);
          const controls={};
          for(const id of ['btn-reconnect','btn-draft','btn-save-event','btn-update','clock-return','end-demo','offline-control']){
            const rect=frame.contentDocument.getElementById(id)?.getBoundingClientRect();
            if(rect?.width)controls[id]=[rect.width,rect.height];
          }
          report.checks.push({width,condition,controls,...m,review:m.notes.length>0});
        }
        if(context!==diagnosticContext()||report.verification_id!==(currentProof()?.verification_id||null))throw Error('公演データが変わりました。再実行してください。');
        report.complete=true;
        await archivePreview(context,report,'conditions');
        return report;
      }
      let sampleRun=0;
      $('condition-run').onclick=async()=>{
        const turn=++sampleRun,probe=$('condition-probe'),button=$('condition-run'),out=$('condition-status');
        const mode=$('preview-mode').value;
        button.disabled=true;$('condition-results').replaceChildren();$('condition-save').hidden=true;
        try{
          if(!await diagnoseConditions(mode,probe,out,()=>turn===sampleRun&&$('mobile-dialog').open))return;
          showConditions(await readJournal(await previewKey(diagnosticContext(),'conditions',mode)));
        }catch(e){out.textContent='診断を中断しました。'+e.message;}
        finally{button.disabled=false;probe.replaceChildren();}
      };
      $('mobile-dialog').addEventListener('close',()=>{sampleRun++;});
      // A check-only package labels prior evidence. Only a matching verification ID counts as current.
      const purposeName={review:'既存データの確認',save:'新規登録・保存の確認',practice:'ジェスチャー練習',field:'ライブ前の実機確認'};
      function testAt(proof,name){
        if(!proof||!proofReady())return null;
        const run=readRun();
        return [run.tests,run.otherTests].map(t=>t?.[name]).find(t=>t&&t.verification_id===proof.verification_id)||null;
      }
      function gridEvents(){
        const ev=getCurrentEvent();
        if(!ev)return [];
        const others=state.events.filter(e=>e.event_id!==ev.event_id&&getEventRows(e.event_id).length)
          .sort((a,b)=>getEventRows(b.event_id).length-getEventRows(a.event_id).length);
        const newest=others.slice(1).sort((a,b)=>b.date.localeCompare(a.date))[0];
        return [ev,others[0],newest].filter(Boolean);
      }
      // A matching count alone does not prove coverage: check the full Cartesian product.
      async function gridStatus(ctx=diagnosticContext(),proof=inspectionProof()){
        const events=gridEvents(),ev=events[0],parts=[];
        const widths=[320,375,390,430,768];
        for(const kind of ['screens','conditions'])for(const mode of ['normal','advanced']){
          const screen=kind==='screens',label=(mode==='normal'?'通常':'詳細')+(screen?'・'+events.length+'公演':'・条件別');
          const filename=(screen?'phone-preview-':'conditions-')+mode+'.json';
          const entry=await readJournal(await previewKey(ctx,kind,mode)),r=entry?.current;
          const keys=new Set();
          if(ev)for(const width of widths){
            if(screen)for(const event of events)for(const view of Object.keys(views))keys.add(JSON.stringify([width,event.event_id,view]));
            else for(const id of Object.keys(sampleStates))keys.add(JSON.stringify([width,id]));
          }
          const expected=keys.size;
          const valid=!!(expected&&r?.complete&&r.mode===mode&&r.event_id===ev.event_id&&r.revision===ev.revision&&
            r.expected===expected&&r.checks.length===expected&&r.checks.every(c=>keys.delete(JSON.stringify(screen?[c.width,c.event_id,c.view]:[c.width,c.condition]))));
          const versionOK=/v51$/.test(r?.app||'');
          const linked=!!(valid&&versionOK&&proof?.verification_id&&r.verification_id===proof.verification_id);
          const current=linked||!!(valid&&versionOK&&!proof&&!r.verification_id);
          const issues=r?.checks.filter(c=>c.review).length||0;
          const status=!r?'未実施':!valid?'未完了・対象違い':!versionOK?'旧版':!current?'旧結果・ID不一致':!linked?'シート照合前':'ID一致';
          parts.push({mode,kind,filename,label,entry,expected,valid,linked,current,issues,status,
            checked_at:r?.checked_at||null,verification_id:r?.verification_id||null});
        }
        const sum=fn=>parts.reduce((s,p)=>s+fn(p),0);
        const summary={expected:sum(p=>p.expected),completed:sum(p=>p.valid?p.expected:0),linked:sum(p=>p.linked?p.expected:0),
          review:sum(p=>p.issues),verification_id:proof?.verification_id||null,checked_at_sheet:proof?.checked_at||null,
          parts:parts.map(({entry,...part})=>part)};
        return {parts,summary};
      }
      let gridTurn=0,gridRunning=false;
      async function refreshGrid(){
        const turn=++gridTurn;
        const {parts,summary:s}=await gridStatus();
        if(turn!==gridTurn||gridRunning||$('inspect-export').disabled)return;
        drawSteps(s).catch(()=>{$('step-count').textContent='実施状況を取得できません';});
        $('grid-summary').textContent=s.expected?'診断 '+s.completed+' / '+s.expected+'画面　要確認 '+s.review+'件'+
          (s.verification_id?'　検証ID一致 '+s.linked+' / '+s.expected+'画面（'+s.verification_id.slice(0,8)+'）':'　シート照合前・ID未連携'):'公演を選択してください。';
        $('grid-groups').replaceChildren(...parts.map(p=>v36Node('div',p.label+'　'+(p.entry?.current?.checks.length||0)+' / '+p.expected+'　'+p.status+(p.issues?'　要確認 '+p.issues:'')+(p.checked_at?'　'+jst(p.checked_at):''))));
        $('grid-run').textContent=s.expected?s.expected+'画面をまとめて確認':'まとめて確認';
        $('grid-run').disabled=!s.expected;
        $('grid-retry').disabled=!s.expected||parts.every(p=>p.current);
      }
      async function runGrid(probe,out,active,retry){
        const proof=inspectionProof(),ctx=diagnosticContext(),shows=gridEvents();
        if(!proof&&currentProof()){
          throw Error('新しい検証でシートを再照合してください。');
        }
        const live=()=>active()&&proof===inspectionProof()&&ctx===diagnosticContext();
        const {parts}=await gridStatus(ctx,proof);
        let normal;
        for(const p of parts){
          if(!live())return;
          if(retry&&p.current)continue;
          const report=p.kind==='screens'?await diagnoseViews(shows,probe,out,live,p.mode):await diagnoseConditions(p.mode,probe,out,live);
          if(!live())return;
          if(!report?.complete)throw Error(p.label+'の診断が未完了です。'+(report?.reason||''));
          if(p.kind==='screens'&&p.mode==='normal')normal=report;
        }
        return normal;
      }
      function gridControls(running){
        gridRunning=running;
        for(const id of ['inspect-export','inspect-select','grid-run','grid-retry'])$(id).disabled=running;
        $('grid-stop').hidden=!running;
      }
      async function launchGrid(retry){
        const turn=++gridTurn,probe=$('grid-probe'),out=$('grid-progress');
        const live=()=>turn===gridTurn&&$('inspect-dialog').open;
        gridControls(true);
        $('inspect-detail').hidden=true;$('inspect-result').textContent='';
        try{
          await runGrid(probe,out,live,retry);
          if(!live())return;
          const {parts}=await gridStatus();
          if(live())out.textContent=parts.every(p=>p.current)?'診断完了。実機確認は別途必要です。':'未確認・旧結果が残っています。';
        }catch(err){if(live())out.textContent='中断しました。'+err.message;}
        finally{if(live()){gridControls(false);probe.replaceChildren();refreshGrid();}}
      }
      $('grid-run').onclick=()=>launchGrid(false);
      $('grid-retry').onclick=()=>launchGrid(true);
      function stopGrid(){
        gridTurn++;$('grid-probe').replaceChildren();gridControls(false);
        $('grid-progress').textContent='中止しました。完了した診断だけを保持しました。';
      }
      $('grid-stop').onclick=()=>{stopGrid();refreshGrid();};
      $('inspect-dialog').addEventListener('close',()=>{if(gridRunning)stopGrid();$('grid-progress').textContent='';});

      function inspectRows(){
        const purpose=$('inspect-select').value,proof=inspectionProof(),steps=logCounts(lab.history);
        const run=state.sheet?readRun():null;
        const score=t=>t?t.passed_count+' / '+t.case_count:'未実施';
        const saved=run?.after?.event_id===state.selectedEventId&&run?.after?.revision===getCurrentEvent()?.revision?run?.after:null;
        const rows=[
          ['確認開始',jst(readOnlySession.since)],
          ['Googleへの書込要求',readOnlySession.post_attempts+'回（検証開始から全タブ合計）'],
          ['保存直後の証拠',purpose!=='save'?'対象外（保存不要）':saved?jst(saved.checked_at)+' の保存記録':'未取得'],
          ['現在のシート照合',proof?proof.matched?'一致':'不一致':'未確認'],
          ['総合テスト',score(testAt(proof,'suite'))],['復元シミュレーション',score(testAt(proof,'recovery'))],
          ['今回の練習・端末照合',auditLabel(recordAudit())],
          ['練習履歴（全セッション）','移動 '+steps.move+' ／ 削除 '+steps.delete+' ／ 取り消し '+steps.undo],
          ['実機の操作結果','本人申告と入力記録を別々に収録']
        ];
        $('inspect-checks').replaceChildren(...rows.map(([k,v])=>{
          const r=v36Node('div','');r.append(v36Node('span',k),v36Node('b',v));
          if(k==='今回の練習・端末照合')r.lastChild.dataset.practiceStatus='';return r;
        }));
        refreshReview();
        $('inspect-result').textContent='';$('inspect-detail').hidden=true;refreshGrid();
      }
      async function openInspection(purpose){
        await historyReady;
        $('inspect-select').value=purpose;inspectRows();$('inspect-dialog').showModal();
        await syncLabLog();
        const current=$('inspect-checks').querySelector('[data-practice-status]');
        if(current)current.textContent=auditLabel(recordAudit());
        refreshReview();
      }
      $('inspect-select').onchange=inspectRows;
      $('inspect-purpose').onclick=()=>openInspection('review');
      for(const b of document.querySelectorAll('[data-purpose]'))b.onclick=()=>openInspection(b.dataset.purpose);
      function proofOverview(proof){
        if(!proof)return null;
        const {verification_id,checked_at,event_id,revision,matched,groups,selected_matched_rows,selected_mismatched_rows}=proof;
        return {verification_id,checked_at,event_id,revision,matched,groups,selected_matched_rows,selected_mismatched_rows};
      }
      function reviewDevices(manual,imports){
        const group=(profile,mode,results,source)=>{
          const tasks=profileTasks(profile);
          return {profile,mode,source,success:results.filter(v=>v==='成功').length,
            review:tasks.filter((_,i)=>results[i]==='要確認'),
            pending:tasks.filter((_,i)=>!results[i]||results[i]==='未確認'),
            excluded:tasks.filter((_,i)=>results[i]==='対象外')};
        };
        const local=['desktop','iphone','android','emulation'].map(profile=>group(profile,manual.environment.mode,
          manual.by_profile.find(r=>r.profile===profile)?.results||[],'この端末の本人申告'));
        return local.concat(imports.map(r=>group(r.profile,r.mode,r.results,'外部の本人申告')));
      }
      function inspectionProof(){
        const evidence=currentProof();
        return evidence&&readOnlySession.latest[inspectionKey()]?.verification_id===evidence.verification_id?evidence:null;
      }
      // Compare only observed events. A rehearsal, a manual claim and a simulation are separate evidence.
      function evidenceSteps(purpose,a,trail,grid,suggestions,proof){
        const run=readOnlySession,rows=lab.history.filter(r=>Object.hasOwn(run.practice,r.session_id));
        const steps=[],training=['practice','review'].includes(purpose);
        const count=kind=>trail.filter(t=>t.kind===kind).length;
        function add(id,label,actual,target,applies=true,failed=false,detail=''){
          const status=!applies?'対象外':failed?'失敗':actual>=target?'完了':actual?'未確認':'未実施';
          steps.push({id,label,status,actual,target,detail});
        }
        const start=starts.get(inspectionKey());
        add('sheet','開始・最終のシート照合',new Set([start?.verification_id,proof?.verification_id].filter(Boolean)).size,2,
          purpose==='review'||purpose==='save',start?.matched===false||proof?.matched===false);
        add('reload','再読み込み',count('reload'),3);
        add('tab','別タブ・タブ再開',count('tab_open'),1);
        add('resume','検証終了後に再開',trail.filter((t,i)=>t.kind==='resume'&&trail.slice(0,i).some(x=>x.kind==='end')).length,1);
        add('tasks','練習課題の達成',a.score.tasks_passed,6,training);
        for(const r of a.score.ranges){
          const g=r.first_ten;
          add('move-'+r.from,r.from+'→'+r.to+' の最初の10回',g.attempts,10,training,g.attempts===10&&g.passed<9,'成功 '+g.passed+'回');
        }
        const undo=new Map(rows.filter(r=>r.action==='undo').map(r=>[r.session_id+'.'+r.undo_of,r]));
        for(const type of ['曲','EC','MC','SE']){
          const deleted=rows.filter(r=>r.action==='delete'&&r.type===type&&(!['曲','EC'].includes(type)||r.title==='Shining'));
          const matched=deleted.filter(r=>sameRecord(undo.get(recordKey(r))?.after||[],r.before));
          const name=type==='曲'?'通常 Shining':type==='EC'?'EC Shining':type;
          add('undo-'+type,name+' の削除と復帰',matched.length,Math.max(1,deleted.length),training,
            deleted.some(r=>undo.has(recordKey(r))&&!matched.includes(r)),'削除 '+deleted.length+'件');
          if(training&&deleted.length&&!matched.length&&steps.at(-1).status!=='失敗')steps.at(-1).status='未確認';
        }
        add('grid','検証ID一致の画面診断',grid.linked,200,purpose!=='practice',grid.review>0);
        add('storage','保存障害の模擬',run.simulation?.passed_count||0,8,purpose==='review',run.simulation?.passed===false);
        add('restore','JSON復旧の練習',run.recovery_drill?.passed_count||0,8,purpose==='review',run.recovery_drill?.passed===false);
        const pending=suggestions.filter(c=>c.pending);
        add('claims','操作候補への本人回答',suggestions.length-pending.length,suggestions.length,!!suggestions.length);
        add('seal','証拠の確定',Number(trail.at(-1)?.kind==='seal'),1);
        const required=steps.filter(x=>x.status!=='対象外');
        return {purpose,steps,completed:required.filter(x=>x.status==='完了').length,required:required.length,pending_claims:pending};
      }
      const stepText=s=>s.label+'　'+s.status+(s.status==='対象外'?'':' '+s.actual+'/'+s.target)+(s.detail?'　'+s.detail:'');
      async function historyChange(a){
        const run=readOnlySession,ref=run.archives?.find(r=>r.review_run_id!==run.id);
        let prior=null;
        if(ref){
          try{
            const summary=ref.total==null?(await sealedReview(ref)).report:null;
            prior={app:ref.app||summary.app,count:ref.total??summary.record_integrity.totals.device,at:ref.at};
          }catch{prior={at:ref.at,count:null};}
        }
        const update=inventoryStatus.before_update||null;
        const classify=rows=>{
          const opened=rows.filter(r=>r.action==='start').length,closed=rows.filter(r=>r.action==='close').length;
          return {count:rows.length,opened,closed,other:rows.length-opened-closed,last:rows.length?recordKey(rows.at(-1)):null};
        };
        const current=classify(lab.history.filter(r=>Object.hasOwn(run.practice,r.session_id)));
        const interval=prior?classify(lab.history.filter(r=>r.at>prior.at&&!Object.hasOwn(run.practice,r.session_id))):null;
        const delta=prior?.count!=null?a.totals.prior-prior.count:null;
        const describe=g=>g.count+'件（開始 '+g.opened+'・終了 '+g.closed+'・その他 '+g.other+'）';
        const text=[
          prior?.count!=null?'前回確定 '+prior.app+'　'+prior.count+'件':'前回確定の比較基準なし',
          update?'更新前 '+update.app+'　'+update.count+'件　'+jst(update.at):'更新前の記録なし',
          '今回以前 '+a.totals.prior+'件'+(delta!=null?'　前回確定比 '+(delta>=0?'+':'')+delta:''),
          interval?'前回確定後〜今回開始前 '+describe(interval):'',
          '今回 '+describe(current)+' ／ 端末全体 '+a.totals.device+'件',
          inventoryStatus.message||('索引との照合　欠落 '+inventoryStatus.missing.length+'・変更または重複 '+inventoryStatus.changed.length)
        ].filter(Boolean).join('\n');
        return {text,prior,before_update:update,delta,interval,current,device:a.totals.device,prior_count:a.totals.prior,
          missing:inventoryStatus.missing?.length,changed:inventoryStatus.changed?.length};
      }
      let stepTurn=0;
      async function drawSteps(grid){
        const turn=++stepTurn,run=readOnlySession;
        $('step-list').replaceChildren();$('history-changes').textContent='';
        const a=recordAudit(),changes=await historyChange(a);
        const recorded=await readJournal(touchKey());
        if(turn!==stepTurn||run!==readOnlySession)return;
        const frozen=run.ended_at&&run.archive?.at===run.ended_at;
        const report=frozen?(await sealedReview(run.archive)).report:null;
        if(turn!==stepTurn||run!==readOnlySession)return;
        const check=report?.checklist||evidenceSteps($('inspect-select').value,a,run.trail,grid,claimSuggestions(recorded),inspectionProof());
        $('step-note').textContent=frozen?'確定時の記録　'+jst(run.ended_at)+'　'+purposeName[check.purpose]:'今回の操作記録と照合します。未確認でも確定できます。実機の結果は本人が記録してください。';
        $('step-count').textContent='実施状況　完了 '+check.completed+' / '+check.required+'　履歴の増減';
        $('step-list').replaceChildren(...check.steps.map(item=>{
          const p=v36Node('p',stepText(item));p.dataset.status=item.status;return p;
        }));
        $('history-changes').textContent=(report?.history_change||changes).text;
      }

      for(const button of document.querySelectorAll('[data-review-target]'))button.onclick=()=>{
        const target=$(button.dataset.reviewTarget);
        document.querySelector('.review-tools').open=true;
        if(target.tagName==='DETAILS')target.open=true;
        target.scrollIntoView({block:'center'});
        (target.querySelector('summary')||target).focus({preventScroll:true});
      };
      function refreshReview(){
        const run=readOnlySession,a=recordAudit(),t=a.totals;
        $('review-state').textContent=(run.ended_at?'終了':'検証中')+'　'+run.id.slice(0,8)+'\n開始　'+jst(run.since)+'\n'+
          '過去 '+t.prior+'件 ／ 今回 '+t.run+'件 ／ 端末全体 '+t.device+'件\n今のタブ '+t.tab+'件\n'+
          '今回の課題 '+a.score.tasks_passed+' / 6　今のタブ '+a.tab.score.tasks_passed+' / 6';
        $('review-resume').disabled=!run.ended_at;
        $('review-end').disabled=!!run.ended_at;
        $('review-body').hidden=true;
        showProtection();
        lockTests(evidenceTesting);
        renderRecovery();
        const id=run.id;
        fieldStatus().then(info=>{if(id===readOnlySession.id)$('baseline-info').textContent=baselineLabel(info);});
        $('review-seal').disabled=sealing||!!run.ended_at||evidenceTesting;
        const archives=run.archives||[];
        $('review-repeat').hidden=$('archive-choice').hidden=!archives.length;
        $('archive-choice').replaceChildren(...archives.map(r=>new Option(jst(r.at)+' ／ '+r.review_run_id.slice(0,8),r.id)));
        if($('seal-info').dataset.run!==run.id){
          $('seal-info').dataset.run=run.id;
          $('seal-info').textContent='';
        }
        $('review-events').textContent=(run.trail||[]).map(t=>jst(t.at)+'　'+traceNames[t.kind]+'　'+t.tab_id.slice(0,8)).join('\n');
        const sim=run.simulation;
        $('simulation-results').textContent=sim?'模擬 '+sim.passed_count+' / '+sim.cases.length+'\n'+sim.cases.map(c=>(c.passed?'✓ ':'要確認 ')+c.name).join('\n'):'未実施';
      }
      async function changeReview(action){
        await syncLabLog();
        if(sealing||!recordAudit().complete||labDialog.open||busy||gridRunning||$('inspect-export').disabled){
          $('review-state').textContent='練習や処理を終了し、記録の保存状態を確認してください。';return;
        }
        const previous=readOnlySession;
        if(action==='new'){
          if(!confirm('新しい検証を開始します。現在の集計が必要な場合は先に確認専用ZIPを保存してください。練習履歴は残ります。'))return;
          activateReview(newReview(readOnlySession));recentErrors.length=0;
        }else readOnlySession={...previous,trail:[...previous.trail],ended_at:action==='end'?nowISO():null};
        traceReview(action==='new'?'start':action);
        if(!keepCheck(action==='new')){activateReview(previous);return;}
        inspectRows();
        if(action==='new'&&confirm('今の状態を再起動比較の基準として記録しますか？ 以前の比較基準は置き換わります。')){
          await saveBaseline();refreshReview();
        }
      }
      for(const action of ['new','resume','end'])$('review-'+action).onclick=()=>changeReview(action);
      function museReview(a,manual,imports){
        const run=readOnlySession,key=inspectionKey(),g=a.score,prior=run.latest[key]||null;
        const fresh=currentProof();
        const end=prior&&fresh?.verification_id===prior.verification_id?proofOverview(fresh):null;
        const rows=lab.history.filter(r=>Object.hasOwn(run.practice,r.session_id));
        const actions=rows.filter(r=>['move','delete','undo','cancel','noop','rejected'].includes(r.action)).map(r=>{
          const original=rows.find(b=>b.session_id===r.session_id&&b.sequence===r.undo_of);
          return {session_id:r.session_id,sequence:r.sequence,at:r.at,action:r.action,id:r.id,title:r.title,type:r.type,reason:r.reason,
            from:r.from,target:r.challenge?.target_to,preview:r.preview_to,actual:r.to,challenge:r.challenge,undo_of:r.undo_of,
            restored:r.action==='undo'?!!original&&sameRecord(original.before,r.after):undefined};
        });
        const removed=actions.filter(r=>r.action==='delete'),cancelled=actions.filter(r=>r.action==='cancel'&&r.reason==='削除確認');
        const names=events=>events.map(r=>[r.type,r.title,r.id].filter(Boolean).join(' ')).join('、')||'なし';
        const devices=reviewDevices(manual,imports);
        const text=[
          '舞台裏セトリ v51　確認専用　'+run.id,
          '今回の検証 '+jst(run.since)+' 〜 '+(a.ended_at?jst(a.ended_at):'継続中'),
          'シート照合　開始 '+(starts.get(key)?.verification_id||'未取得')+' ／ 現在 '+(end?.verification_id||'再照合が必要'),
          'Google書込要求 '+run.post_attempts+'回　成功 '+run.post_ok+'回',
          a.status+'　'+a.read_back+' / '+a.expected+'件　未保存 '+a.pending+'件　欠落 '+a.missing+'件',
          '端末全体 '+a.totals.device+'件　過去 '+a.totals.prior+'件　今回 '+a.totals.run+'件　今のタブ '+a.totals.tab+'件',
          '今回の課題 '+g.tasks_passed+' / 6　初回成功 '+g.first_passed+' / '+g.first_attempted+'　全試行 '+fractionOf(g.all)+'　意図的な異常 '+g.all.intentional+'件（別集計）',
          '長距離 '+fractionOf(g.long_moves)+'　平均操作 '+meanSeconds(g.long_moves.mean_duration_ms)+'　うち自動スクロール '+meanSeconds(g.long_moves.mean_scroll_ms),
          ...g.ranges.map(r=>r.from+'→'+r.to+'　最初の10回まで '+fractionOf(r.first_ten)+'　追加 '+fractionOf(r.extra)),
          '練習で削除 '+removed.length+'件　'+names(removed),'削除確認で中止 '+cancelled.length+'件　'+names(cancelled),
          '取り消し後に元の順序と一致 '+g.undo_matched+' / '+g.undo_count,
          '再起動比較　'+baselineLabel(manual.field),
          ...g.devices.map(d=>'課題の入力環境　'+d.label+'　'+fractionOf(d)),
          '実機は本人申告。PC・模擬の成功は含めません。',
          ...devices.map(d=>d.source+'　'+fieldLabels[d.profile]+' ／ '+d.mode+'　成功 '+d.success+'　要確認 '+d.review.length+'　未確認 '+d.pending.length+'　対象外 '+d.excluded.length)
        ].join('\n');
        return {app:'v51',text,created_at:nowISO(),record_integrity:a,actions,start:starts.get(key)||null,end,previous_observation:prior,devices,
          google:{requests:run.post_attempts,ok:run.post_ok},restart:manual.field,profiles:manual.by_profile,external:imports,simulation:run.simulation||null};
      }
      function checkReport(report,practice){
        const audit=report.record_integrity,problems=[];
        const ids=new Set(audit.sessions.map(s=>s.id));
        const rows=practice.actions.filter(r=>ids.has(r.session_id));
        const visible=rows.filter(r=>['move','delete','undo','cancel','noop','rejected'].includes(r.action));
        if(!sameRecord(visible.map(recordKey),report.actions.map(recordKey)))problems.push('操作明細');
        const undo=report.actions.filter(r=>r.action==='undo');
        if(undo.length!==audit.score.undo_count||undo.some(r=>!r.restored))problems.push('取消後の順序');
        if(rows.length!==audit.expected||rows.length!==audit.read_back)problems.push('読み戻し件数');
        const trials=rows.filter(r=>r.challenge&&r.challenge.result!=='取消待ち');
        const normal=trials.filter(r=>!r.challenge.intentional);
        if(normal.length!==audit.score.all.attempts||trials.length-normal.length!==audit.score.all.intentional||
           normal.filter(r=>r.challenge.result==='成功').length!==audit.score.all.passed)problems.push('課題成績');
        if(visible.some(r=>r.action==='move'&&r.preview_to!=null&&r.preview_to!==r.to))problems.push('移動先');
        if(report.end?.verification_id!==report.verification_id&&report.verification_id)problems.push('シート検証ID');
        return {matched:!problems.length,problems,rows:rows.length,normal:normal.length,intentional:trials.length-normal.length};
      }
      async function sealedReview(ref=readOnlySession.archive){
        if(!ref)throw Error('確定した証拠がありません。');
        const record=await journal(ref.key);
        if(!record||record.report.snapshot_id!==ref.id||await fileHash(new Blob([record.bytes]))!==ref.sha256||
           await jsonHash(record.report)!==ref.report_hash)throw Error('確定した証拠を照合できません。');
        return {...record,name:ref.name};
      }
      async function exportReview(copy){
        const box=$('review-body');
        try{
          const final=readOnlySession.ended_at&&readOnlySession.archive?.at===readOnlySession.ended_at;
          const {report}=final?await sealedReview():await collectReview($('inspect-select').value);
          box.hidden=false;box.value=report.text;
          if(copy)await copyMuseText(report.text,box,'今回の検証結果をコピーしました');
          else downloadCopy(jsonFile(report),'muse-report-v51-'+report.record_integrity.run_id+'.json');
        }catch(err){box.hidden=false;box.value='報告を作成できません。'+err.message;}
      }
      $('review-repeat').onclick=async()=>{
        try{
          const {bytes,name}=await sealedReview(readOnlySession.archives.find(r=>r.id===$('archive-choice').value));
          downloadCopy(new Blob([bytes],{type:'application/zip'}),name);
          $('seal-info').textContent='前回の確定ZIPとSHA-256が一致しました。';
        }catch(e){$('seal-info').textContent=e.message;}
      };
      $('review-seal').onclick=e=>inspectZip(e.currentTarget,$('inspect-select').value,true);
      $('review-copy').onclick=()=>exportReview(true);
      $('review-json').onclick=()=>exportReview(false);

      // Fault injection uses an isolated adapter, never the user's IndexedDB or network.
      async function simulateStorage(){
        const cases=[],sample={session_id:'sample',sequence:1,action:'move'},key=recordKey(sample);
        const records=new Map(),pending=new Map([[key,sample]]);
        const save=async fault=>{
          const record=pending.get(key);
          if(fault&&fault!=='DataError')throw new DOMException('simulation',fault);
          records.set(key,structuredClone(record));
          verifyJournalCopy(fault?null:records.get(key),record);
          pending.delete(key);
        };
        async function check(name,test){
          try{cases.push({name,passed:!!await test()});}
          catch(e){cases.push({name,passed:false,error:e.name});}
        }
        for(const [error,label] of [['QuotaExceededError','容量不足'],['AbortError','書き込み中断'],['DataError','読み戻し不一致']]){
          await check(label+'で未保存を維持',async()=>{
            try{await save(error);return false;}catch(e){return e.name===error&&pending.has(key);}
          });
        }
        await check('退避JSONを読み戻す',async()=>sameRecord(JSON.parse(await jsonFile([...pending.values()]).text()),[sample]));
        await check('不完全な確認ZIPを区別',async()=>{
          await loadScript('./pdf.js?release=v51');
          const meta={complete:!pending.size,pending:pending.size};
          const files=[new File([jsonFile(meta)],'summary.json')];
          const blob=await window.stagePdfArchive(files);
          await window.checkEvidenceArchive(blob,files);
          return !meta.complete&&inspectionFilename(meta,'sample').includes('INCOMPLETE');
        });
        await check('一時中断から自動再試行',async()=>{
          let i=0;
          await resilient(()=>save(++i===1?'AbortError':null),()=>{});
          return i===2&&!pending.size&&sameRecord(records.get(key),sample);
        });
        await check('再送時の重複防止',async()=>{pending.set(key,sample);await save();return records.size===1&&!pending.size;});
        await check('既存記録の消失検出',()=>compareMarks([[key,'a']],[]).missing[0]===key);
        return {scope:'架空の記録による模擬試験。端末の障害復旧実績とは別集計',at:nowISO(),cases,passed_count:cases.filter(c=>c.passed).length,passed:cases.every(c=>c.passed)};
      }
      $('simulate-storage').onclick=async e=>{
        if(evidenceTesting||sealing||readOnlySession.ended_at)return;
        const run=readOnlySession.id;
        lockTests(true);
        $('simulation-results').textContent='確認しています…';
        try{
          const result=await simulateStorage();
          if(run===readOnlySession.id&&!readOnlySession.ended_at){
            readOnlySession.simulation=result;keepCheck();refreshReview();refreshGrid();
          }
        }finally{lockTests(false);}
      };
      function inspectionFilename(integrity,eventId){
        return 'CHECK-ONLY-v51-'+(integrity.complete?'':'INCOMPLETE_記録不完全_')+(eventId||'practice')+'-'+Date.now()+'.zip';
      }
      async function collectReview(purpose,finish=false){
          await syncLabLog();
          const ctx=diagnosticContext(),ev=getCurrentEvent(),proof=inspectionProof(),key=inspectionKey();
          const version=readOnlySession.version,at=nowISO(),device=deviceReport();
          const identity={snapshot_id:crypto.randomUUID(),snapshot_at:at,finalized:finish,review_run_id:readOnlySession.id,
            sheet_run_id:device.run_id,tab_id:reviewTab,verification_id:proof?.verification_id||null};
          const trail=[...readOnlySession.trail,...(finish?[reviewEvent('seal',at)]:[])];
          const files=[],index=[],missing=[],review=[],prior=[];
          const put=(name,data)=>files.push(new File([jsonFile(data)],name,{type:'application/json'}));
          const manual=await touchSummary();
          const logic=gestureCases(),practice=practiceResult();
          const original=recordAudit();
          const integrity={...original,ended_at:finish?at:original.ended_at};
          for(const result of [manual,practice])Object.assign(result,identity,{record_integrity:integrity});
          put('review-history.json',{...identity,trail,sessions:integrity.sessions});
          put('gesture-tests.json',{scope:'判定ロジックの模擬試験・実機操作を含まない',case_count:logic.length,passed_count:logic.filter(t=>t.passed).length,cases:logic});
          if(logic.some(t=>!t.passed))review.push('模擬判定に失敗あり');
          if(practice.actions.length||practice.record_integrity.expected||purpose==='practice')put('practice.json',practice);
          const recentSteps=logCounts(practice.actions.filter(a=>Object.hasOwn(readOnlySession.practice||{},a.session_id)));
          if(['review','practice'].includes(purpose))for(const [k,v] of Object.entries({move:'移動',reveal:'削除表示',delete:'削除',undo:'取り消し'}))
            if(!recentSteps[k])missing.push('練習未実施 '+v);
          put('touch-check.json',manual);
          const imports=await readJournal(transferKey)||[];
          if(imports.length)put('imported-devices.json',{scope:'外部端末の本人申告。端末内の観測・合否とは別記録',reports:imports});
          put('device-check.json',{...device,...identity,sheet_verification_id:device.verification_id});
          const iphone=manual.manual?.profiles?.iphone?.items||{};
          if(manual.profile==='android'||purpose==='field'){
            const todoAndroid=profileTasks('android').filter((_,i)=>manual.by_profile.find(r=>r.profile==='android')?.results[i]!=='成功');
            if(todoAndroid.length)missing.push('Androidの本人申告で成功未記録　'+todoAndroid.join('、'));
          }
          const todo=touchTasks.filter((name,i)=>!currentClaim(iphone[i])||iphone[i].result!=='成功');
          if(todo.length)missing.push('この環境でiPhone本人申告の成功未記録（外部記録は別集計） '+todo.join('、'));
          const modes={},grid=await gridStatus(ctx,proof);
          for(const part of grid.parts){
            const {filename:name,label,kind,mode,entry,valid,linked}=part;
            const report=entry?.current;
            if(!report){missing.push(label+' 未実施');continue;}
            put(name,kind==='screens'?report:entry);
            if(!linked)prior.push(name);
            if(!valid)missing.push(label+' 未完了・対象違い');
            else if(!linked)missing.push(label+' '+part.status);
            if(report.checks.some(c=>c.review))review.push(name+' に要確認あり');
            if(kind==='screens'&&linked)modes[mode]=report;
          }
          const same=Object.values(modes).filter(r=>proof&&r.verification_id===proof.verification_id).sort((a,b)=>b.checked_at.localeCompare(a.checked_at));
          if(same.length)put('phone-preview.json',same[0]);
          else if(proof)missing.push('現在の検証IDでの画面診断なし');
          if(proof)put('verification.json',proof);
          else missing.push('現在のシート照合なし');
          if(proof&&!proof.matched)review.push('シート照合不一致');
          const start=starts.get(key)||null,end=proofOverview(proof);
          if(start)put('verification-start.json',start);

          const comparison={start,end,distinct:!!(start&&end&&start.verification_id!==end.verification_id),scope:'同じ公演・版での照合集計。全セル比較は各照合時点のみ'};
          if(comparison.distinct)comparison.counts=end.groups.map(g=>({table:g.table,before:start.groups.find(x=>x.table===g.table)?.sheet,after:g.sheet}));
          put('comparison.json',comparison);
          for(const [test,file] of [['suite','suite.json'],['recovery','recovery-tests.json']]){
            const result=testAt(proof,test);
            if(result&&(test!=='suite'||result.gesture_checks?.length===48)){
              put(file,result);if(!result.passed)review.push(file+' に失敗あり');
            }else missing.push('現在の検証IDでの '+file+' なし');
          }
          if(purpose==='save'){
            const after=state.sheet?readRun().after:null;
            if(after&&after.event_id===ev?.event_id&&after.revision===ev.revision)put('previous-save.json',proofOverview(after));
            else missing.push('同じ公演・版の保存直後の証拠');
          }
          await writeQueue;
          if(!sameRecord(original,recordAudit())||version!==readOnlySession.version)throw Error('練習履歴が変わりました。再度お試しください。');
          if(!integrity.complete)review.push('記録不完全。端末へ未保存、または読み戻し未確認の記録があります。');

          if((purpose==='field'||!manual.field.compared)&&!manual.field.preserved)missing.push('再起動比較　'+manual.field.comparison);
          if(manual.field.comparison==='再起動後に相違')review.push('再起動後に相違　'+manual.field.differences.join('、'));
          if(manual.field.comparison==='比較不能')review.push('再起動比較不能');
          const writes=readOnlySession.post_attempts,ok=readOnlySession.post_ok;
          const meta={...identity,record_integrity:integrity,app:'舞台裏セトリ v51',scope:'確認専用・正式提出対象外',purpose:purposeName[purpose],checked_at:at,event_id:ev?.event_id||null,revision:ev?.revision,
            sheet_id_suffix:state.sheet?.id.slice(-8)||null,google_connected:!!onlineSession(),unsynced:!!state.sheet?.dirty,
            verification_id:proof?.verification_id||null,checked_at_sheet:proof?.checked_at||null,matched:proof?.matched??null,
            count:{songs:state.songs.length,events:state.events.length,rows:state.rows.length,selected:ev?getEventRows(ev.event_id).length:0},
            google:{scope:'今回の検証開始からのSheets書込要求・全接続先（再読み込みを含む）',since:readOnlySession.since,requests:writes,ok,zip_requests:0},
            diagnostics:grid.summary,row_actions:readOnlySession.edits.filter(r=>r.key===key).map(({action,at})=>({action,at})),unverified:missing,review,
            excluded:purpose==='save'?[]:['保存直後の確認（Google保存不要）'],previous_or_unlinked_previews:prior};
          const report={...museReview(integrity,manual,imports),...identity,created_at:at,diagnostics:grid.summary};
          const checklist=evidenceSteps(purpose,integrity,trail,grid.summary,manual.suggestions,proof);
          const history=await historyChange(integrity);
          history.protection={build,events:practiceTraceEntries(),status:reserveState,warning:reserveWarning,capacity:limitBytes,
            current:copyInfo(safetyKey)?.count??null,previous:copyInfo(previousSafety)?.count??null};
          Object.assign(meta,{checklist,history_change:history});
          Object.assign(report,{checklist,history_change:history});
          put('checklist.json',{...identity,...checklist,history_change:history});
          if(readOnlySession.recovery_drill)put('recovery-drill.json',readOnlySession.recovery_drill);
          for(const step of checklist.steps){
            if(step.status==='失敗')review.push(stepText(step));
            if(step.status==='未実施'||step.status==='未確認')missing.push(stepText(step));
          }
          report.text+='\n実施状況　完了 '+checklist.completed+' / '+checklist.required+'\n'+checklist.steps.map(stepText).join('\n')+
            '\n履歴の増減\n'+history.text;

          report.crosscheck=checkReport(report,practice);
          report.observed_inputs=manual.observed.filter(r=>Object.hasOwn(readOnlySession.practice,r.session_id));
          if(checklist.pending_claims.length)report.text+='\n本人確認待ち　'+checklist.pending_claims.map(c=>fieldLabels[c.profile]+' '+c.task).join('、');
          report.observation_scope='今回の練習でブラウザが検知した入力。本人申告、外部記録、模擬試験は別集計。';
          if(!report.crosscheck.matched)review.push('報告と記録の照合に要確認　'+report.crosscheck.problems.join('、'));
          const pastClaims=manual.by_profile.reduce((n,r)=>n+r.past.length,0);
          report.text+='\n'+(finish?'確定':'途中')+'　'+identity.snapshot_id+' ／ タブ '+reviewTab.slice(0,8)+
            '\n自己申告の過去記録 '+pastClaims+'件は今回の合格から除外。外部申告 '+imports.length+'件は別集計。'+
            '\n診断 '+grid.summary.linked+' / '+grid.summary.expected+'画面　報告と操作履歴 '+(report.crosscheck.matched?'一致':'要確認');
          meta.crosscheck=report.crosscheck;
          if(readOnlySession.simulation){
            put('storage-tests.json',readOnlySession.simulation);
            if(!readOnlySession.simulation.passed)review.push('保存障害の模擬テストで未達あり');
          }
          put('unverified-items.json',{diagnostics:grid.summary,unverified:missing,review,excluded:meta.excluded,previous_or_unlinked_previews:prior});
          report.unverified=missing;
          report.review=review;
          report.files=[...files.map(f=>f.name),'muse-report.json','summary.json','manifest.json'];
          report.text+='\n要確認 '+review.length+'件　未確認 '+missing.length+'件'+
            (review.length?'\n'+review.join('\n'):'')+(missing.length?'\n'+missing.join('\n'):'');
          put('muse-report.json',report);
          meta.run_id=integrity.run_id;
          meta.restart=manual.field.comparison;
          put('summary.json',meta);
          return {put,files,index,meta,report,ctx,proof,writes,ok,integrity,original,ev,review,missing,grid,trail,version};
      }
      async function inspectZip(button,purpose='review',finish=false){
        if(evidenceTesting)return showToast('テスト完了後に保存してください');
        if(sealing)return;
        const panel=finish||button.id==='inspect-export';
        let status=panel?$('inspect-result'):button.parentElement.parentElement.querySelector('.inspect-status');
        if(finish&&(labDialog.open||gridRunning||busy||$('inspect-export').disabled||readOnlySession.ended_at))return;
        if(finish){sealing=true;$('inspect-export').disabled=true;status=$('seal-info');}
        button.disabled=true;
        if(panel){$('grid-run').disabled=$('grid-retry').disabled=true;$('inspect-select').disabled=true;$('inspect-detail').hidden=true;}
        status.textContent='確認記録をまとめています…';
        try{
          const {put,files,index,meta,report,ctx,proof,writes,ok,integrity,original,ev,review,missing,grid,trail,version}=await collectReview(purpose,finish);
          if(finish&&(!integrity.complete||!report.crosscheck.matched))throw Error('記録が不完全です。履歴の保護を確認するか、途中のZIPを保存してください。');
          for(const f of files)index.push({filename:f.name,bytes:f.size,sha256:await fileHash(f)});
          put('manifest.json',{...meta,files:index});
          await loadScript('./pdf.js?release=v51');
          const blob=await window.stagePdfArchive(files);
          await window.checkEvidenceArchive(blob,files);
          const guard=()=>{
            if(version!==readOnlySession.version||!sameRecord(original,recordAudit())||ctx!==diagnosticContext()||inspectionProof()!==proof||writes!==readOnlySession.post_attempts||ok!==readOnlySession.post_ok)
              throw Error('確認中に状態が変わりました。もう一度お試しください。');
          };
          guard();
          const name=inspectionFilename(integrity,ev?.event_id);
          if(finish){
            const key='sealed:'+meta.snapshot_id;
            const bytes=await blob.arrayBuffer();
            const ref={key,app:release,total:integrity.totals.device,id:meta.snapshot_id,at:meta.snapshot_at,review_run_id:meta.review_run_id,sha256:await fileHash(blob),name,report_hash:await jsonHash(report)};
            await journal(key,{bytes,report});
            try{
              const back=await journal(key);
              if(!sameRecord(back.report,report)||await fileHash(new Blob([back.bytes]))!==ref.sha256)throw Error('読み戻し不一致');
              guard();
              const prior=readOnlySession;
              readOnlySession={...prior,archive:ref,archives:[ref,...(prior.archives||[])],trail,ended_at:integrity.ended_at};
              if(!keepCheck()){readOnlySession=prior;throw Error('終了記録を保存できません');}
            }catch(e){await journal(key,null,true).catch(()=>{});throw e;}
          }
          downloadCopy(blob,name);
          status.textContent=auditLabel(integrity)+'。確認専用ZIP '+files.length+'件を作成・内容照合済み。要確認 '+review.length+'件、未確認 '+missing.length+'項目。Google送信なし。';
          status.textContent+='  manifest以外の'+index.length+'件のSHA-256を内部照合。検証ID一致 '+grid.summary.linked+' / '+grid.summary.expected+'画面。保存後の再読込は別途必要です。';
          if(panel){
            $('inspect-detail').hidden=false;
            $('inspect-index').textContent=index.map(f=>f.filename+'　'+f.bytes+' B　'+f.sha256).join('\n')+'\nmanifest.json\n'+[...review,...missing,...meta.excluded].join('\n');
          }
        }catch(err){status.textContent='確認専用ZIPを作成できません。'+err.message;}
        finally{button.disabled=false;
          if(finish){sealing=false;$('inspect-export').disabled=false;refreshReview();}
          if(panel){$('inspect-select').disabled=false;refreshGrid();}}
      }
      $('inspect-export').onclick=e=>inspectZip(e.currentTarget,$('inspect-select').value);
      for(const b of document.querySelectorAll('[data-inspect]'))b.onclick=()=>inspectZip(b,b.closest('#gesture-lab')?'practice':'review');

      // 初期描画
      restoreProfile(state);
      try{const m=localStorage.getItem(modeKey);setRole(m==='team'?'team':m==='advanced'?'muse':'artist',false);}catch{setAdvanced(false,false);}
      if(offlineBoot&&navigator.serviceWorker?.controller&&getCurrentEvent()){
        observeOffline('boot');
        const key=trialKey(),previous=trialRecord();
        if(previous.edit&&previous.savedHash)fingerprint(tables(state)).then(hash=>{
          if(key===trialKey()&&trialRecord().edited===previous.edited&&previous.savedHash===hash){
            observeOffline('restart');liveCheck();
          }
        }).catch(()=>{});
      }
      setupAppUpdates();
      resumeSheet();
      setupMuse();
      resumeUpdateView();
      const checkDeviceLink=()=>{if(location.hash==='#device-check')openFieldCheck();};
      window.addEventListener('hashchange',checkDeviceLink);
      setTimeout(checkDeviceLink,0);
      if(activeTab==='export'&&document.body.dataset.role!=='team')setAdvanced(true);
      refreshPanel();
      renderAll();
    })();
