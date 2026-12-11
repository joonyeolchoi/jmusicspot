# 🌸 JMusicSpot
### 日本のライブハウス＆音楽スポット総合検索 SPA (React + TypeScript + Vite)

> **「日本の生きた音楽に出逢う、ライブハウス＆音楽スポット検索」**  
> `JMusicSpot` は、渋谷・下北沢・新宿・高円寺・六本木・京都など、日本全国の主要ライブハウス、注目のライブ公演、アクセス情報、チケット状況を検索できる **React + TypeScript Single Page Application (SPA)** です。

---

## 🎋 特徴＆機能

1. **🌐 グローバル11言語 (i18n) 完全対応＆国旗セレクター**
   - `ja`, `ko`, `en`, `es`, `zh`, `zh-TW`, `pt`, `ru`, `fr`, `de`, `it` の11言語に対応
   - `I18nContext` によりサイト全体が即座に切り替わり、選択言語は `localStorage` に永続化されます

2. **🧩 クリーンな状態管理とコンポーネント分離**
   - **Context + `useReducer` / Custom Hooks** による責務分離:
     - `I18nContext`: 多言語辞書・選択言語状態
     - `SavedGigsContext`: マイリスト (`localStorage` 永続化・`Set` による高速判定)
     - `GigsFilterContext`: `useReducer` による検索・エリア/ジャンル/日付フィルター・アクティブチップ・ソート状態管理
     - `OverlayContext`: 詳細モーダル・About/Contactモーダル・マイリストドロワー・ナビドロワーの排他/ESCキー制御
     - `useGeolocation`: Browser Geolocation API + 東京駅フォールバック

3. **スマートソート＆現在地連動（距離計算）**
   - 公演日順 / チケット料金順 / 距離順（Haversine 球面距離計算）

---

## 📂 ディレクトリ構成

```text
jmusicspot/
├── index.html
├── package.json
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
├── vite.config.ts
└── src/
    ├── main.tsx
    ├── App.tsx
    ├── styles/
    │   └── global.css
    ├── types/
    │   ├── gig.ts
    │   └── i18n.ts
    ├── data/
    │   ├── gigs.ts
    │   └── i18n.ts
    ├── utils/
    │   ├── geo.ts
    │   ├── gigFilter.ts
    │   ├── storage.ts
    │   └── time.ts
    ├── hooks/
    │   └── useGeolocation.ts
    ├── context/
    │   ├── GigsFilterContext.tsx
    │   ├── I18nContext.tsx
    │   ├── OverlayContext.tsx
    │   └── SavedGigsContext.tsx
    └── components/
        ├── common/
        │   └── ModalBackdrop.tsx
        ├── gigs/
        │   ├── GigCard.tsx
        │   ├── GigsGrid.tsx
        │   └── ResultsMetaBar.tsx
        ├── guide/
        │   └── GuideSection.tsx
        ├── layout/
        │   ├── Footer.tsx
        │   ├── Header.tsx
        │   ├── HeroSection.tsx
        │   └── LanguageSelector.tsx
        ├── overlays/
        │   ├── AboutModal.tsx
        │   ├── ContactModal.tsx
        │   ├── GigDetailModal.tsx
        │   ├── NavDrawer.tsx
        │   └── SavedGigsDrawer.tsx
        └── search/
            ├── ActiveFilterChips.tsx
            └── FilterPanel.tsx
```

---

## 🚀 起動・ビルド方法

```bash
npm install
npm run dev
```

型チェック & 本番ビルド:
```bash
npm run typecheck
npm run build
```
