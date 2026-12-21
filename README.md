# 舞台裏セトリ

ライブの曲順と持ち時間を調整し、当日の進行とスタッフ向けの配布表作成まで行うPWAです。初期版は v51（ビルド 51.1）です。

[アプリを開く](https://cubelic-fan.com/backstage/) ・ [データの取り扱い](https://cubelic-fan.com/backstage/privacy/)

## 手元で試す

Node.js 18 以上と Python 3 があれば動かせます。追加パッケージのインストールは不要です。

```sh
node build.mjs
python3 -m http.server 8080 --bind 127.0.0.1 --directory dist
```

[ローカル版](http://127.0.0.1:8080/backstage/) を開き、「デモを試す」を選びます。原宿眠眠さんのデモで時間計算、曲順変更、当日モード、配布表を試せます。オフラインで使う前に「ライブ前チェック」で準備状況を確認してください。

## Google連携

デモと端末内での編集にはGoogle認証は不要です。Google連携を有効にする場合は、利用するオリジンをOAuthクライアントに登録し、Google Picker用のブラウザキーを環境変数 `GOOGLE_PICKER_API_KEY` に設定してからビルドします。ブラウザキーは配信ファイルに入るため、利用元と使用APIを制限してください。別プロジェクトを使う場合は `app.js` の `APP_CONFIG` でクライアントIDとプロジェクト番号も合わせてください。

シートの中身、認証トークン、端末のバックアップ、検証ZIP、配布用PDFはリポジトリに入れないでください。

## 変更と公開

- `index.html`、`app.js`、`style.css`、`editor.css` が編集画面、`pdf.js` が配布表の出力を担当します。
- `build.mjs` が配信用ファイルを `dist/backstage/` に配置し、`privacy.html` を `privacy/index.html` に変換してオフライン用のハッシュを更新します。配信用ヘッダーは `dist/_headers` に出力します。
- 配信物を変更した際は `sw.js` のビルド番号を更新します。版を変える際は画面の版表示やPDFの読込先もそろえ、再ビルドしてください。
- Cloudflare Pagesでこのリポジトリを使う場合はビルドコマンドを `node build.mjs`、出力先を `dist` にします。公開先を変える場合は `_headers` の許可元とGoogleの設定を確認してください。既存サイト全体への上書きは避けてください。

同梱ライブラリとフォントの利用条件は [licenses.txt](licenses.txt) に記載しています。
