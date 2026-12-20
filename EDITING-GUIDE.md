# KaN Portfolio 編集ガイド

ビルド不要の静的サイトです。GitHub Pagesで `index.html` を公開します。

## ファイル

| ファイル | 内容 |
| --- | --- |
| `index.html` | 全セクションの文章、作品、リンク、料金 |
| `design.css` | レイアウト、配色、レスポンシブ、アニメーション |
| `script.js` | メニュー、モーション設定、拡大表示、マップコードのコピー |
| `assets/` | 作品画像、動画、ブランド画像 |
| `assets/icons/` | Devicon、Discord、CLIP STUDIO PAINT、Filmoraのロゴ素材と出典・ライセンス |
| `assets/fonts/` | ヘッダーロゴ用のLobsterフォントとOFLライセンス |
| `CNAME` | 独自ドメイン設定 |

作品を追加する場合は、`index.html` の該当セクションに作品を追加します。Fortniteマップは `script.js` 冒頭の `maps` 配列で管理します。

配色の共通値は `design.css` 冒頭の `:root` にあります。モーションONではサムネイルとWeb制作のカードがスクロールに合わせて横にスライドし、文字が画面内に入ると浮き上がります。OFFでは作品を均等なグリッドで表示します。スライドの進行は `script.js` の `renderGallerySlides()` で調整できます。スキルのアイコンは `assets/icons/` に保存したDevicon素材とDiscord公式シンボルを使います。素材のない項目は文字タグのまま表示します。

## ローカル確認

リポジトリで次を実行し、`http://localhost:8000/` をブラウザで開きます。

```sh
python -m http.server 8000
```

整形が必要な場合は `npm install` の後に `npm run format` を実行します。
