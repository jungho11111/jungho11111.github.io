/* ═══════════════════════════════════════════════════════════════
   VELDRIN KNIGHTS — localisation (한국어 · English · 日本語 · 繁中)
   ═══════════════════════════════════════════════════════════════ */
(function (global) {
  'use strict';

  const LANG_ORDER = ['ko', 'en', 'ja', 'tw'];

  const LANG_META = {
    ko: { code: 'KR', alt: 'EN', htmlLang: 'ko',    native: '한국어' },
    en: { code: 'EN', alt: 'KR', htmlLang: 'en',    native: 'English' },
    ja: { code: 'JP', alt: 'EN', htmlLang: 'ja',    native: '日本語' },
    tw: { code: 'TW', alt: 'EN', htmlLang: 'zh-Hant', native: '繁中' }
  };

  const STRINGS = {
    ko: {
      settings: '설정',
      languageAria: '언어 변경',
      close: '닫기',
      active: '활성',
      on: 'ON',
      off: 'OFF',

      googleContinue: 'Google로 계속하기',
      guestModeShort: '게스트 모드',
      rotateHint: '가로로 돌리면 더 넓게 즐길 수 있어요',

      settingsTitle: '설정',
      secSound: '사운드',
      bgm: '배경 음악',
      bgmSub: '잔잔한 바람과 고토의 선율',
      sfx: '효과음',
      sfxSub: '버튼 클릭과 알림음',
      secFeedback: '피드백',
      haptics: '진동',
      hapticsSub: '버튼을 누를 때 짧게 진동합니다',
      push: '알림',
      pushSub: '업데이트 소식 받기 · 권한 요청은 다음 업데이트에서 연결됩니다',
      secDisplay: '디스플레이',
      quality: '그래픽 품질',
      qHigh: '높음',
      qMed: '보통',
      qLow: '절전',
      frame: '프레임',
      language: '언어',
      secAccount: '계정 연동',
      guestMode: '게스트 모드',
      guestSub: '이 브라우저에만 저장된 로컬 게스트입니다',
      linkGoogle: 'Google 연동 안내',
      resetData: '데이터 초기화',
      footNote: 'Steps 0.1–0.6 · VELDRIN KNIGHTS',

      serverTitle: '서버 선택',
      serverSub: '지금 플레이할 수 있는 서버를 선택하세요',
      serverSmooth: '원활',
      serverRecommended: '권장',
      serverPreparing: '준비 중',
      serverNote: '추가 서버는 다음 업데이트에서 열립니다',
      toastServerPreparing: '아직 준비 중인 서버입니다',

      startNoticeChip: 'STEP 0.6 · 준비 중',
      startNoticeTitle: '다음 장을 준비하고 있습니다',
      startNoticeBody: '캐릭터 생성과 로비(Step 0.6)는 다음 업데이트에서 열립니다.\n지금은 v0.1.0의 타이틀 화면을 먼저 감상해 주세요.',
      startNoticeCta: '타이틀 화면으로',

      googleChip: '계정 연동 안내',
      googleTitle: 'Google 계정 연동 안내',
      googleBody1: 'v0.1.0에는 아직 Google OAuth 백엔드가 연결되어 있지 않습니다.',
      googleBody2: '실제 Google 계정으로 로그인된 것처럼 표시하지 않습니다. 대신 이 기기에만 저장되는 게스트로 계속 이용할 수 있습니다.',
      googleGuestState: '현재 게스트 모드로 이용 중입니다',
      googleCtaGuest: '게스트로 계속하기',
      toastGuest: '게스트 모드로 시작되었습니다',

      resetTitle: '데이터를 초기화할까요?',
      resetBody: '이 기기에 저장된 설정(사운드·화면·언어)과 게스트 정보가 모두 삭제되며 되돌릴 수 없습니다.',
      resetCancel: '취소',
      resetConfirm: '초기화',
      toastReset: '설정과 게스트 데이터를 초기화했습니다',

      fullscreen: '전체화면',
      fullscreenSub: '가로 전체화면 자동 전환 · 버튼으로 켜고 끄기',

      lobbyNicknameDefault: '유키',
      lobbyRename: '닉네임 변경',
      lobbyRenamePlaceholder: '닉네임 입력 (1~12자)',
      lobbyRenameSave: '저장',
      lobbyRenameCancel: '취소',
      lobbyRenameInvalid: '닉네임은 1~12자로 입력해 주세요',
      lobbyRenameDone: '닉네임을 저장했습니다',
      lobbyGold: '골드',
      lobbyGems: '젬',
      lobbyEnergy: '에너지',
      lobbyEnergyFull: 'FULL',
      lobbyAdd: '충전',
      lobbyMail: '우편함',
      lobbyMenu: '메뉴',
      lobbyAdventure: '모험 시작',
      lobbyStageSub: 'STAGE 1-1 진행 중',
      lobbyNavHeroes: '영웅',
      lobbyNavHeroesSub: '대표 설정',
      lobbyNavSummon: '뽑기',
      lobbyNavSummonSub: '준비 중',
      lobbyNavShop: '상점',
      lobbyNavShopSub: '준비 중',
      lobbyNavGuild: '길드',
      lobbyNavGuildSub: '준비 중',
      lobbyAttendance: '출석부',
      lobbyMission: '임무',
      lobbyFriends: '친구',
      lobbyCodex: '도감',
      lobbyRanking: '랭킹',
      lobbyChat: '채팅',
      lobbyBackToTitle: '타이틀로 돌아가기',
      lobbyMenuTitle: '메뉴',
      lobbyMenuInfo: '접속 정보',
      lobbyMenuServer: 'GLOBAL-1 · 원활',
      lobbyMenuGuest: '게스트 모드 · 이 기기에만 저장',
      lobbyMenuVersion: '버전',
      lobbyHeroModalTitle: '영웅 편성',
      lobbyHeroModalSub: '1번 슬롯 대표 영웅을 선택하세요',
      lobbySlot1: '1번 슬롯 · 대표',
      lobbyHeroModalHint: '선택하면 로비의 대표 영웅이 바로 바뀝니다',
      lobbyIllustrationSlot: '일러스트 슬롯',
      lobbyIllustrationWait: '일러스트 대기 슬롯',
      lobbySdSlot: 'SD 스프라이트 슬롯',
      lobbySdBadge: 'SD 모드',
      lobbySdWait: 'SD 스프라이트 대기 슬롯',
      lobbyTapHint: '히어로를 탭하면 대화해요',
      lobbyHeroPlaced: '1번 슬롯 대표 영웅이 교체되었습니다',
      lobbyPreparingChip: '준비 중',
      lobbyStep07Chip: '0.7단계 준비 중',
      lobbyNoticeOk: '확인',
      lobbyBodySummon: '영웅 뽑기는 0.7단계에서 열립니다.\n지금은 [영웅] 편성에서 대표 영웅을 바로 바꿔 볼 수 있어요.',
      lobbyBodyShop: '상점은 준비 중입니다.\n골드·젬 충전과 아이템 구매는 다음 업데이트에서 열립니다.',
      lobbyBodyGuild: '길드는 준비 중입니다.\n길드원과 함께 성장하는 콘텐츠는 다음 업데이트에서 열립니다.',
      lobbyBodyAttendance: '출석부는 준비 중입니다.\n매일 출석 보상은 다음 업데이트에서 열립니다.',
      lobbyBodyMission: '임무는 준비 중입니다.\n일일·주간 임무는 다음 업데이트에서 열립니다.',
      lobbyBodyFriends: '친구는 준비 중입니다.\n친구 추가와 선물은 다음 업데이트에서 열립니다.',
      lobbyBodyCodex: '도감은 준비 중입니다.\n영웅 도감과 수집 보상은 다음 업데이트에서 열립니다.',
      lobbyBodyRanking: '랭킹은 준비 중입니다.\n서버 랭킹은 다음 업데이트에서 열립니다.',
      lobbyBodyChat: '채팅은 준비 중입니다.\n서버 채팅은 다음 업데이트에서 열립니다.',
      lobbyBodyMail: '우편함은 준비 중입니다.\n보상 우편은 다음 업데이트에서 열립니다.',
      lobbyBodyAdventure: '모험은 0.7단계에서 열립니다.\nSTAGE 1-1 전투는 다음 업데이트에서 시작됩니다.',
      lobbyBodyResource: '충전은 상점 오픈과 함께 열립니다.\n골드·젬·에너지 충전은 다음 업데이트에서 이용할 수 있어요.',

      toastLang: '언어가 한국어로 변경되었습니다'
    },

    en: {
      settings: 'Settings',
      languageAria: 'Change language',
      close: 'Close',
      active: 'Active',
      on: 'ON',
      off: 'OFF',

      googleContinue: 'Continue with Google',
      guestModeShort: 'Guest Mode',
      rotateHint: 'Rotate to landscape for the full view',

      settingsTitle: 'Settings',
      secSound: 'Sound',
      bgm: 'Background Music',
      bgmSub: 'Gentle wind & koto ambience',
      sfx: 'Sound Effects',
      sfxSub: 'UI clicks & chimes',
      secFeedback: 'Feedback',
      haptics: 'Haptics',
      hapticsSub: 'Short vibration on button press',
      push: 'Notifications',
      pushSub: 'Update news · permission request will arrive in a later update',
      secDisplay: 'Display',
      quality: 'Graphics Quality',
      qHigh: 'High',
      qMed: 'Medium',
      qLow: 'Low',
      frame: 'Frame Rate',
      language: 'Language',
      secAccount: 'Account',
      guestMode: 'Guest Mode',
      guestSub: 'Local guest saved only in this browser',
      linkGoogle: 'Google Sign-in Info',
      resetData: 'Reset Data',
      footNote: 'Steps 0.1–0.6 · VELDRIN KNIGHTS',

      serverTitle: 'Select Server',
      serverSub: 'Choose the server you want to play on',
      serverSmooth: 'Smooth',
      serverRecommended: 'Recommended',
      serverPreparing: 'Preparing',
      serverNote: 'More servers will open in upcoming updates',
      toastServerPreparing: 'This server is still being prepared',

      startNoticeChip: 'STEP 0.6 · IN PREPARATION',
      startNoticeTitle: 'The Next Chapter Is Coming',
      startNoticeBody: 'Character creation and the lobby (Step 0.6) will open in the next update.\nFor now, please enjoy the v0.1.0 title screen.',
      startNoticeCta: 'Back to Title',

      googleChip: 'ACCOUNT INFO',
      googleTitle: 'Google Sign-in Info',
      googleBody1: 'Real Google OAuth is not connected to a backend yet in v0.1.0.',
      googleBody2: 'We will never pretend a real Google account signed in. You can continue as a local Guest saved only on this device.',
      googleGuestState: 'You are currently using Guest Mode',
      googleCtaGuest: 'Continue as Guest',
      toastGuest: 'Started in Guest Mode',

      resetTitle: 'Reset all data?',
      resetBody: 'All settings (sound, display, language) and guest info saved on this device will be deleted. This cannot be undone.',
      resetCancel: 'Cancel',
      resetConfirm: 'Reset',
      toastReset: 'Settings and guest data were reset',

      fullscreen: 'Fullscreen',
      fullscreenSub: 'Auto landscape fullscreen · toggle manually here',

      lobbyNicknameDefault: 'Yuki',
      lobbyRename: 'Change nickname',
      lobbyRenamePlaceholder: 'Nickname (1–12 chars)',
      lobbyRenameSave: 'Save',
      lobbyRenameCancel: 'Cancel',
      lobbyRenameInvalid: 'Please enter 1–12 characters',
      lobbyRenameDone: 'Nickname saved',
      lobbyGold: 'Gold',
      lobbyGems: 'Gems',
      lobbyEnergy: 'Energy',
      lobbyEnergyFull: 'FULL',
      lobbyAdd: 'Add',
      lobbyMail: 'Mail',
      lobbyMenu: 'Menu',
      lobbyAdventure: 'START ADVENTURE',
      lobbyStageSub: 'STAGE 1-1 IN PROGRESS',
      lobbyNavHeroes: 'Heroes',
      lobbyNavHeroesSub: 'Leader',
      lobbyNavSummon: 'Summon',
      lobbyNavSummonSub: 'Coming soon',
      lobbyNavShop: 'Shop',
      lobbyNavShopSub: 'Coming soon',
      lobbyNavGuild: 'Guild',
      lobbyNavGuildSub: 'Coming soon',
      lobbyAttendance: 'Attendance',
      lobbyMission: 'Missions',
      lobbyFriends: 'Friends',
      lobbyCodex: 'Codex',
      lobbyRanking: 'Ranking',
      lobbyChat: 'Chat',
      lobbyBackToTitle: 'Back to Title',
      lobbyMenuTitle: 'Menu',
      lobbyMenuInfo: 'Connection Info',
      lobbyMenuServer: 'GLOBAL-1 · Smooth',
      lobbyMenuGuest: 'Guest Mode · saved only on this device',
      lobbyMenuVersion: 'Version',
      lobbyHeroModalTitle: 'Team Formation',
      lobbyHeroModalSub: 'Choose the Slot 1 representative hero',
      lobbySlot1: 'Slot 1 · Leader',
      lobbyHeroModalHint: 'Your pick swaps the lobby hero instantly',
      lobbyIllustrationSlot: 'Illustration Slot',
      lobbyIllustrationWait: 'Illustration slot awaiting art',
      lobbySdSlot: 'SD Sprite Slot',
      lobbySdBadge: 'SD Mode',
      lobbySdWait: 'SD sprite slot awaiting art',
      lobbyTapHint: 'Tap the hero to talk',
      lobbyHeroPlaced: 'Slot 1 representative hero updated',
      lobbyPreparingChip: 'IN PREPARATION',
      lobbyStep07Chip: 'STEP 0.7 · PREPARING',
      lobbyNoticeOk: 'OK',
      lobbyBodySummon: 'Hero summon opens in Step 0.7.\nFor now, switch the representative hero in Heroes.',
      lobbyBodyShop: 'The shop is being prepared.\nGold, gem and energy top-ups will open in a later update.',
      lobbyBodyGuild: 'The guild is being prepared.\nGuild content will open in a later update.',
      lobbyBodyAttendance: 'Attendance is being prepared.\nDaily check-in rewards will open in a later update.',
      lobbyBodyMission: 'Missions are being prepared.\nDaily and weekly missions will open in a later update.',
      lobbyBodyFriends: 'Friends are being prepared.\nFriend requests and gifts will open in a later update.',
      lobbyBodyCodex: 'The codex is being prepared.\nHero codex and collection rewards will open in a later update.',
      lobbyBodyRanking: 'Ranking is being prepared.\nServer rankings will open in a later update.',
      lobbyBodyChat: 'Chat is being prepared.\nServer chat will open in a later update.',
      lobbyBodyMail: 'Mail is being prepared.\nReward mail will open in a later update.',
      lobbyBodyAdventure: 'Adventure opens in Step 0.7.\nThe STAGE 1-1 battle will begin in a later update.',
      lobbyBodyResource: 'Top-ups open together with the shop.\nGold, gem and energy top-ups will be available in a later update.',

      toastLang: 'Language switched to English'
    },

    ja: {
      settings: '設定',
      languageAria: '言語を変更',
      close: '閉じる',
      active: '有効',
      on: 'ON',
      off: 'OFF',

      googleContinue: 'Google で続ける',
      guestModeShort: 'ゲストモード',
      rotateHint: '横向きにすると全画面で楽しめます',

      settingsTitle: '設定',
      secSound: 'サウンド',
      bgm: 'BGM',
      bgmSub: '穏やかな風と琴の調べ',
      sfx: '効果音',
      sfxSub: 'ボタンや通知の音',
      secFeedback: 'フィードバック',
      haptics: '振動',
      hapticsSub: 'ボタンを押すと短く振動します',
      push: '通知',
      pushSub: '更新情報を受け取る · 権限のリクエストは今後のアップデートで対応',
      secDisplay: '表示',
      quality: 'グラフィック品質',
      qHigh: '高',
      qMed: '中',
      qLow: '省電力',
      frame: 'フレームレート',
      language: '言語',
      secAccount: 'アカウント連携',
      guestMode: 'ゲストモード',
      guestSub: 'このブラウザにのみ保存されたローカルゲストです',
      linkGoogle: 'Google 連携のご案内',
      resetData: 'データを初期化',
      footNote: 'Steps 0.1–0.6 · VELDRIN KNIGHTS',

      serverTitle: 'サーバー選択',
      serverSub: 'プレイするサーバーを選択してください',
      serverSmooth: '快適',
      serverRecommended: 'おすすめ',
      serverPreparing: '準備中',
      serverNote: '追加サーバーは今後のアップデートで公開予定です',
      toastServerPreparing: 'このサーバーは準備中です',

      startNoticeChip: 'STEP 0.6 · 準備中',
      startNoticeTitle: '次の章を準備しています',
      startNoticeBody: 'キャラクター作成とロビー（Step 0.6）は次のアップデートで公開予定です。\nまずは v0.1.0 のタイトル画面をお楽しみください。',
      startNoticeCta: 'タイトルへ戻る',

      googleChip: 'アカウント連携',
      googleTitle: 'Google アカウント連携のご案内',
      googleBody1: 'v0.1.0 では Google OAuth のバックエンドがまだ接続されていません。',
      googleBody2: '実際の Google アカウントでログインしたふりはしません。代わりにこの端末にのみ保存されるゲストとして続けられます。',
      googleGuestState: '現在ゲストモードで利用中です',
      googleCtaGuest: 'ゲストで続ける',
      toastGuest: 'ゲストモードで開始しました',

      resetTitle: 'データを初期化しますか？',
      resetBody: 'この端末に保存された設定（サウンド・表示・言語）とゲスト情報がすべて削除され、元に戻せません。',
      resetCancel: 'キャンセル',
      resetConfirm: '初期化',
      toastReset: '設定とゲストデータを初期化しました',

      fullscreen: 'フルスクリーン',
      fullscreenSub: '自動で横向きフルスクリーン · ここで切り替え',

      lobbyNicknameDefault: 'ユキ',
      lobbyRename: 'ニックネーム変更',
      lobbyRenamePlaceholder: 'ニックネーム（1〜12文字）',
      lobbyRenameSave: '保存',
      lobbyRenameCancel: 'キャンセル',
      lobbyRenameInvalid: 'ニックネームは1〜12文字で入力してください',
      lobbyRenameDone: 'ニックネームを保存しました',
      lobbyGold: 'ゴールド',
      lobbyGems: 'ジェム',
      lobbyEnergy: 'エネルギー',
      lobbyEnergyFull: 'FULL',
      lobbyAdd: '補充',
      lobbyMail: '郵便箱',
      lobbyMenu: 'メニュー',
      lobbyAdventure: '冒険開始',
      lobbyStageSub: 'STAGE 1-1 進行中',
      lobbyNavHeroes: '英雄',
      lobbyNavHeroesSub: '代表設定',
      lobbyNavSummon: '召喚',
      lobbyNavSummonSub: '準備中',
      lobbyNavShop: 'ショップ',
      lobbyNavShopSub: '準備中',
      lobbyNavGuild: 'ギルド',
      lobbyNavGuildSub: '準備中',
      lobbyAttendance: '出席簿',
      lobbyMission: '任務',
      lobbyFriends: 'フレンド',
      lobbyCodex: '図鑑',
      lobbyRanking: 'ランキング',
      lobbyChat: 'チャット',
      lobbyBackToTitle: 'タイトルへ戻る',
      lobbyMenuTitle: 'メニュー',
      lobbyMenuInfo: '接続情報',
      lobbyMenuServer: 'GLOBAL-1 · 快適',
      lobbyMenuGuest: 'ゲストモード · この端末のみ保存',
      lobbyMenuVersion: 'バージョン',
      lobbyHeroModalTitle: '英雄編成',
      lobbyHeroModalSub: '1番スロットの代表英雄を選択してください',
      lobbySlot1: '1番スロット · 代表',
      lobbyHeroModalHint: '選択するとロビーの代表英雄がすぐに切り替わります',
      lobbyIllustrationSlot: 'イラストスロット',
      lobbyIllustrationWait: 'イラスト待機スロット',
      lobbySdSlot: 'SDスプライトスロット',
      lobbySdBadge: 'SDモード',
      lobbySdWait: 'SDスプライト待機スロット',
      lobbyTapHint: '英雄をタップすると会話できます',
      lobbyHeroPlaced: '1番スロットの代表英雄を交代しました',
      lobbyPreparingChip: '準備中',
      lobbyStep07Chip: '0.7 準備中',
      lobbyNoticeOk: '確認',
      lobbyBodySummon: '英雄召喚は0.7で開放予定です。\n今は[英雄]編成で代表英雄をすぐに切り替えられます。',
      lobbyBodyShop: 'ショップは準備中です。\nゴールド・ジェムの補充とアイテム購入は今後のアップデートで開放されます。',
      lobbyBodyGuild: 'ギルドは準備中です。\nギルドメンバーと成長するコンテンツは今後のアップデートで開放されます。',
      lobbyBodyAttendance: '出席簿は準備中です。\n毎日の出席報酬は今後のアップデートで開放されます。',
      lobbyBodyMission: '任務は準備中です。\nデイリー・ウィークリー任務は今後のアップデートで開放されます。',
      lobbyBodyFriends: 'フレンドは準備中です。\nフレンド追加とプレゼントは今後のアップデートで開放されます。',
      lobbyBodyCodex: '図鑑は準備中です。\n英雄図鑑と収集報酬は今後のアップデートで開放されます。',
      lobbyBodyRanking: 'ランキングは準備中です。\nサーバーランキングは今後のアップデートで開放されます。',
      lobbyBodyChat: 'チャットは準備中です。\nサーバーチャットは今後のアップデートで開放されます。',
      lobbyBodyMail: '郵便箱は準備中です。\n報酬メールは今後のアップデートで開放されます。',
      lobbyBodyAdventure: '冒険は0.7で開放予定です。\nSTAGE 1-1 の戦闘は今後のアップデートで始まります。',
      lobbyBodyResource: '補充はショップの開放と同時に始まります。\nゴールド・ジェム・エネルギーの補充は今後のアップデートで利用できます。',

      toastLang: '言語を日本語に変更しました'
    },

    tw: {
      settings: '設定',
      languageAria: '變更語言',
      close: '關閉',
      active: '啟用中',
      on: 'ON',
      off: 'OFF',

      googleContinue: '使用 Google 繼續',
      guestModeShort: '訪客模式',
      rotateHint: '橫向擺放可享有完整畫面',

      settingsTitle: '設定',
      secSound: '音效',
      bgm: '背景音樂',
      bgmSub: '微風與古箏的旋律',
      sfx: '音效',
      sfxSub: '按鈕與提示音',
      secFeedback: '回饋',
      haptics: '震動',
      hapticsSub: '按下按鈕時短暫震動',
      push: '通知',
      pushSub: '接收更新消息 · 權限要求將於後續更新開放',
      secDisplay: '顯示',
      quality: '畫質',
      qHigh: '高',
      qMed: '中',
      qLow: '省電',
      frame: '幀率',
      language: '語言',
      secAccount: '帳號連結',
      guestMode: '訪客模式',
      guestSub: '僅儲存在此瀏覽器的本機訪客',
      linkGoogle: 'Google 連結說明',
      resetData: '重設資料',
      footNote: 'Steps 0.1–0.6 · VELDRIN KNIGHTS',

      serverTitle: '選擇伺服器',
      serverSub: '請選擇要遊玩的伺服器',
      serverSmooth: '順暢',
      serverRecommended: '推薦',
      serverPreparing: '準備中',
      serverNote: '更多伺服器將於後續更新開放',
      toastServerPreparing: '此伺服器尚在準備中',

      startNoticeChip: 'STEP 0.6 · 準備中',
      startNoticeTitle: '下一章正在準備中',
      startNoticeBody: '角色建立與大廳（Step 0.6）將於下次更新開放。\n現在請先欣賞 v0.1.0 的標題畫面。',
      startNoticeCta: '返回標題畫面',

      googleChip: '帳號說明',
      googleTitle: 'Google 帳號連結說明',
      googleBody1: 'v0.1.0 尚未連接 Google OAuth 後端。',
      googleBody2: '我們不會假裝已登入真實的 Google 帳號。您可以用僅儲存在本裝置的訪客身分繼續。',
      googleGuestState: '您目前正以訪客模式使用',
      googleCtaGuest: '以訪客身分繼續',
      toastGuest: '已以訪客模式開始',

      resetTitle: '要重設所有資料嗎？',
      resetBody: '此裝置上儲存的所有設定（音效、顯示、語言）與訪客資料都會被刪除，且無法復原。',
      resetCancel: '取消',
      resetConfirm: '重設',
      toastReset: '已重設設定與訪客資料',

      fullscreen: '全螢幕',
      fullscreenSub: '自動橫向全螢幕 · 可在此手動切換',

      lobbyNicknameDefault: '雪希',
      lobbyRename: '變更暱稱',
      lobbyRenamePlaceholder: '輸入暱稱（1~12字）',
      lobbyRenameSave: '儲存',
      lobbyRenameCancel: '取消',
      lobbyRenameInvalid: '請輸入 1~12 個字元',
      lobbyRenameDone: '已儲存暱稱',
      lobbyGold: '金幣',
      lobbyGems: '寶石',
      lobbyEnergy: '體力',
      lobbyEnergyFull: 'FULL',
      lobbyAdd: '補充',
      lobbyMail: '信箱',
      lobbyMenu: '選單',
      lobbyAdventure: '開始冒險',
      lobbyStageSub: 'STAGE 1-1 進行中',
      lobbyNavHeroes: '英雄',
      lobbyNavHeroesSub: '代表設定',
      lobbyNavSummon: '召喚',
      lobbyNavSummonSub: '準備中',
      lobbyNavShop: '商店',
      lobbyNavShopSub: '準備中',
      lobbyNavGuild: '公會',
      lobbyNavGuildSub: '準備中',
      lobbyAttendance: '簽到',
      lobbyMission: '任務',
      lobbyFriends: '好友',
      lobbyCodex: '圖鑑',
      lobbyRanking: '排行榜',
      lobbyChat: '聊天',
      lobbyBackToTitle: '返回標題畫面',
      lobbyMenuTitle: '選單',
      lobbyMenuInfo: '連線資訊',
      lobbyMenuServer: 'GLOBAL-1 · 順暢',
      lobbyMenuGuest: '訪客模式 · 僅儲存於本裝置',
      lobbyMenuVersion: '版本',
      lobbyHeroModalTitle: '英雄編成',
      lobbyHeroModalSub: '請選擇 1 號欄位的代表英雄',
      lobbySlot1: '1 號欄位 · 代表',
      lobbyHeroModalHint: '選擇後大廳代表英雄會立即切換',
      lobbyIllustrationSlot: '插畫欄位',
      lobbyIllustrationWait: '插畫待機欄位',
      lobbySdSlot: 'SD 立繪欄位',
      lobbySdBadge: 'SD 模式',
      lobbySdWait: 'SD 立繪待機欄位',
      lobbyTapHint: '點擊英雄即可對話',
      lobbyHeroPlaced: '已更換 1 號欄位代表英雄',
      lobbyPreparingChip: '準備中',
      lobbyStep07Chip: '0.7 準備中',
      lobbyNoticeOk: '確定',
      lobbyBodySummon: '英雄召喚將於 0.7 開放。\n現在可以在 [英雄] 編成中立即切換代表英雄。',
      lobbyBodyShop: '商店正在準備中。\n金幣、寶石補充與道具購買將於後續更新開放。',
      lobbyBodyGuild: '公會正在準備中。\n與公會成員一同成長的內容將於後續更新開放。',
      lobbyBodyAttendance: '簽到正在準備中。\n每日簽到獎勵將於後續更新開放。',
      lobbyBodyMission: '任務正在準備中。\n每日與每週任務將於後續更新開放。',
      lobbyBodyFriends: '好友正在準備中。\n好友邀請與贈禮將於後續更新開放。',
      lobbyBodyCodex: '圖鑑正在準備中。\n英雄圖鑑與收集獎勵將於後續更新開放。',
      lobbyBodyRanking: '排行榜正在準備中。\n伺服器排行將於後續更新開放。',
      lobbyBodyChat: '聊天正在準備中。\n伺服器聊天將於後續更新開放。',
      lobbyBodyMail: '信箱正在準備中。\n獎勵郵件將於後續更新開放。',
      lobbyBodyAdventure: '冒險將於 0.7 開放。\nSTAGE 1-1 戰鬥將於後續更新開始。',
      lobbyBodyResource: '補充將隨商店開放一同啟用。\n金幣、寶石、體力補充將於後續更新開放。',

      toastLang: '語言已切換為繁體中文'
    }
  };

  function detectLang() {
    const list = Array.isArray(navigator.languages) && navigator.languages.length
      ? navigator.languages
      : [navigator.language || 'ko'];
    for (const raw of list) {
      const l = String(raw || '').toLowerCase();
      if (l.startsWith('ko')) return 'ko';
      if (l.startsWith('ja')) return 'ja';
      if (l.startsWith('zh')) return 'tw';
      if (l.startsWith('en')) return 'en';
    }
    return 'ko';
  }

  let current = 'ko';

  function t(key, lang) {
    const table = STRINGS[lang || current] || STRINGS.ko;
    if (key in table) return table[key];
    if (key in STRINGS.en) return STRINGS.en[key];
    return key;
  }

  function apply(lang) {
    if (!STRINGS[lang]) lang = 'ko';
    current = lang;
    const meta = LANG_META[lang];
    document.documentElement.lang = meta.htmlLang;
    document.documentElement.dataset.lang = lang;

    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      const key = el.getAttribute('data-i18n');
      if (key) el.textContent = t(key, lang);
    });
    document.querySelectorAll('[data-i18n-aria]').forEach(function (el) {
      const key = el.getAttribute('data-i18n-aria');
      if (key) el.setAttribute('aria-label', t(key, lang));
    });
    document.querySelectorAll('[data-i18n-title]').forEach(function (el) {
      const key = el.getAttribute('data-i18n-title');
      if (key) el.setAttribute('title', t(key, lang));
    });

    // Language pill: alternate code / active code
    const alt = document.getElementById('langAlt');
    const cur = document.getElementById('langCur');
    if (alt) alt.textContent = meta.alt;
    if (cur) cur.textContent = meta.code;

    // Modal root aria labels
    document.title = 'VELDRIN KNIGHTS';

    try {
      document.dispatchEvent(new CustomEvent('veldrin:lang', { detail: { lang: lang } }));
    } catch (e) { /* very old browsers */ }
  }

  function next(lang) {
    const i = LANG_ORDER.indexOf(lang);
    return LANG_ORDER[(i + 1) % LANG_ORDER.length];
  }

  global.VeldrinI18n = {
    LANG_ORDER: LANG_ORDER,
    LANG_META: LANG_META,
    STRINGS: STRINGS,
    detectLang: detectLang,
    t: t,
    apply: apply,
    next: next,
    get lang() { return current; }
  };
})(window);
