# slides

Marp の原稿は `src/<slug>/index.md` に置く。資料本体と表紙は [slides.su8ru.dev](https://slides.su8ru.dev/) で配信し、[ljoske](https://github.com/su8ru/ljoske) の Talks と Timeline に同じ発表情報を使う。

## 発表を追加する

`pnpm run new:slide` で原稿を作る。タイトルと発表情報は先頭の YAML に書く。

```yaml
title: "セルフホスト PostgreSQL に Hyperdrive する"
talk:
  slug: "260603-workers"
  date: "2026-06-03"
  event: "Cloudflare Workers Tech Talks in Hokkaido #2 - #workers_tech"
  work: hupass
```

- `slug` は原稿のディレクトリ名、`date` は発表日、`event` はイベント名。フッターや OGP、表紙の URL もこの情報から決まる。
- `work` は任意。発表の題材にした作品があるときに ljoske の作品 ID を書くと、Timeline と作品詳細から相互にたどれる。
- **一覧に載せないときだけ** `talk` の下に `listed: false` を追加する。省略時は掲載する。資料本体と表紙は引き続き個別の URL で公開される。アクセス制限には使えない。

`pnpm run test` でメタデータ処理を検査する。`pnpm run build:talks` は Marp を起動せずに掲載分だけを `dist/talks.json` に出力する。原稿を削除したり非掲載に変えたりした場合も、毎回全件を作り直す。旧一覧の [src/index.md](src/index.md) は集計対象に含めない。

## 資料と一覧を公開する

1. `pnpm run cf:deploy` を実行する。通常のビルドで資料本体、表紙、[talks.json](https://slides.su8ru.dev/talks.json) を生成し、同じ Worker で配信する。
2. 公開が成功したら [ljoske の CI](https://github.com/su8ru/ljoske/actions/workflows/ci.yml) で **Run workflow** から `main` を選んで実行する。急がなければ、次の ljoske ビルドでも反映される。

すでに掲載中の資料を一覧から外す場合も、`listed: false` を設定してから同じ順で更新する。

## Talks 公開後に旧一覧を転送する

現在は旧一覧を残している。移行時は次の順で切り替える。

1. ljoske の本番 URL を確定し、そこで `/talks` が開き、資料と表紙にアクセスできることを確認する。
2. このリポジトリのルートに [Workers Static Assets の `_redirects`](https://developers.cloudflare.com/workers/static-assets/redirects/) を作る。以下は独自ドメインへの切り替え後の例。実際の本番 URL に合わせる。

   ```text
   / https://su8ru.dev/talks 302
   /index.html https://su8ru.dev/talks 302
   ```

3. [package.json](package.json) の `build` の末尾に `&& cpx _redirects dist` を加える。毎回 `dist/` を消すので、直接 `dist/_redirects` を編集しても次のビルドには残らない。
4. `pnpm run build` と `pnpm run cf:dev` で、上の2パスだけが 302 になることを確認する。`/talks.json` は一覧、`/260603-workers` は資料、`/260603-workers/index.jpg` は表紙を返すことを確かめてから、通常どおり `pnpm run cf:deploy` で公開する。
5. 転送先が定着したら両方を 301 に変更する。旧一覧に戻す場合は転送ルールとコピー処理を外して再ビルド・公開する。
