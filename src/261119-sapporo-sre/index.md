---
marp: true
paginate: true
theme: su8ru

title: '時間割アプリの繁忙期！新学期のアクセス集中を乗り切った話'
author: 'すばる / su8ru'
talk:
  slug: '261119-sapporo-sre'
  date: '2026-11-19'
  event: 'Sapporo.sre #1 - #sapporo_sre'
  work: hupass
---

<style>
section .db-flow { display: grid; grid-template-columns: auto 1fr auto 1fr auto; align-items: center; gap: .3rem; margin: 1.1rem 0 .6rem; text-align: center; }
section .db-flow .endpoint { font-size: 1.15rem; font-weight: 700; }
section .db-flow .route { display: grid; font-size: .75rem; }
section .db-flow .arrow { color: var(--su8ru-main); font-size: 1.8rem; line-height: 1; }
section.chart p { margin: .4rem 0; }
section .reading { font-size: 2rem; font-weight: 700; font-variant-numeric: tabular-nums; margin: .5rem 0; }
section .reading b { color: var(--su8ru-main); }
section.lookup { display: flex; flex-direction: column; align-items: flex-start; justify-content: flex-start; padding-top: 160px; }
section .specimen { width: 80%; padding: .3em 0; border-bottom: 2px solid #8ea4b4; font-size: 1.7rem; font-weight: 700; margin-bottom: .6rem; }
section .specimen::before, section .query-grid span::before { content: '⚲'; display: inline-block; transform: rotate(-43deg); color: var(--su8ru-main); margin-right: .55em; }
section .query-grid { display: grid; grid-template-columns: repeat(4,1fr); gap: .65rem 1rem; margin-top: .65rem; }
section .query-grid span { border-bottom: 1px solid #a9b8c4; padding: .18rem 0; font-size: .82rem; }
section .intro { display: flex; align-items: center; gap: 1.1rem; }
section .intro .identity { width: 25%; font-size: .9rem; font-weight: 700; }
section .intro .identity img { width: 100%; }
section .intro .timetable { width: 72%; }
section.search-page { display: flex; flex-direction: column; justify-content: flex-start; padding-top: 106px; }
section .capture { width: 920px; display: block; }
section .labels { margin-top: .55rem; }
section table { font-size: 1.08rem; margin-top: .8rem; }
section table tr, section table th, section table td { border: 0; background: transparent; }
section table tr:nth-child(2n) { background: transparent; }
section table thead th { border-bottom: 1.5px solid #91a3b0; }
</style>

# 時間割アプリの繁忙期！<br />新学期のアクセス集中を乗り切った話

<style scoped>
  .profile-icon {
    width: 90px;
    float: left;
    margin-right: 16px;
    mix-blend-mode: multiply;
  }

</style>

<img src="https://images.su8ru.dev/ichika.png" class="profile-icon" width="90px" height="90px" />

### すばる / su8ru

<br />

{{ talk.label }}

{{ urls.short }}

---

<!--
header: {{ title }} | su8ru
-->

<style scoped>
  .profile-icon {
    width: 400px;
    position: absolute;
    right: 70px;
    top: 40px;
    mix-blend-mode: multiply;
  }

  .profile-icon2 {
    width: 200px;
    position: absolute;
    right: 20px;
    top: 330px;
  }

</style>

<img src="https://images.su8ru.dev/ichika.png" class="profile-icon" />

# 自己紹介

## すばる / su8ru

- 北海道大学工学部情エレ 4 年
  - 春から社会人！（になれるのか…？）
- 北大IT研究会 ex-部長
- 北大生向け時間割アプリ Hupass ← TODAY
- （メインは）ウェブフロントエンドエンジニア
- Twitter: [@su8ru\__n_](https://twitter.com/su8ru_n) , GitHub: [@su8ru](https://github.com/su8ru)

---

![bg 65%](./images/hupass-top.png)

---

# サービス規模はこんな感じ

<div class="col3">
  <div>
    <p>ログイン MAU</p>
    <p class="reading"><b>約4,000人</b></p>
  </div>
  <div>
    <p>GA4 MAU</p>
    <p class="reading"><b>約15,000人</b></p>
  </div>
  <div>
    <p>参考）北大の一学年</p>
    <p class="reading"><b>約2,500人</b></p>
  </div>
</div>

---

2026年10月1日

# 新学期の初日に、Hupass をリニューアル

---

![bg right:42% 95%](./images/timetable.jpg)

# ミッション

受けたい授業を探して、時間割を作れる。

授業前に、時間割で次の教室を確認できる。

---

<!-- _class: chart -->

# 公開当日のリクエスト数

![w:1050](./images/traffic.svg)

---

<!-- _class: chart -->

# 2限開始の10:30から、10分間で授業検索955回

![w:1050](./images/search-morning.svg)

<small style="font-size: .7em; font-weight: 400; color: #526776">10月1日 9:00〜12:00の授業検索 8,621回（10分ごと）</small>

---

![bg 85%](./images/workers.jpg)

---

![bg 85%](./images/workers-arch.png)

---

# 授業検索も時間割も、同じ PostgreSQL

<div class="db-flow">
<span class="endpoint">大学のシラバス</span>
<span class="route">事前に取り込み<span class="arrow">→</span></span>
<strong class="endpoint">PostgreSQL</strong>
<span class="route">Workers 上の API<span class="arrow">↔</span></span>
<span class="endpoint">ユーザー</span>
</div>

リニューアルで引き継いだのは、学生が時間割に入れた授業 **のべ約15万件**

授業検索が混み合うときにも、自分の時間割は開けてほしい。

---

<img class="capture" src="./images/course-search.jpg">

## 授業名に「物理」、先生の名前に「山田」がはいっている授業がほしい

---

<!-- _class: lookup -->

<div class="specimen">量子力学</div>

46,243授業のうち **119件** が一致

---

<!-- _class: lookup -->

<div class="specimen">量子力学</div>

<p class="reading">16.19 ms → <b>1.75 ms</b></p>

検索用 INDEX なしの LIKE → pg_bigm を使った検索

---

<!-- _class: lookup -->

<div class="specimen">学</div>

---

<!-- _class: lookup -->

<div class="specimen">学</div>

<p class="reading">19.24 ms → <b>18.94 ms</b></p>

検索用 INDEX なしの LIKE → pg_bigm を使った検索

---

# ほぼ全部の授業が「◯◯学」

<p class="reading"><b>42,800件</b> / 46,243件</p>

---

# 「量子力学」は UNION でいきたい

授業名などで見つけた授業 ID と、教員名から引いた授業 ID を UNION でまとめる

| 検索語   | ヒット数 | 条件を OR でつなぐ | 授業 ID を UNION |
| :------- | -------: | -----------------: | ---------------: |
| 量子力学 |    119件 |           14.67 ms |      **1.56 ms** |

---

# でも、「学」まで UNION にすると……

| 検索語   | ヒット数 | 条件を OR でつなぐ | 授業 ID を UNION |
| :------- | -------: | -----------------: | ---------------: |
| 量子力学 |    119件 |           14.67 ms |      **1.56 ms** |
| 学       | 42,800件 |       **16.06 ms** |         41.55 ms |

これだけヒットすると、授業 ID の重複を除いて結合するのも重い

→ **基本は UNION、1文字の検索語があるときだけ OR にする**

---

<!-- _class: lookup -->

<div class="specimen">物理 基礎</div>

<div class="col3">
  <div>
    <p>物理</p>
    <p class="reading"><b>1,905 件</b></p>
  </div>
  <div>
    <p>基礎</p>
    <p class="reading"><b>12,906 件</b></p>
  </div>
</div>

→ 両方に一致するのは459件

---

<!-- _class: chart -->

# 「物理 基礎」は 21.63 ms → 17.05 ms

![w:980](./images/search.svg)

<small>検索時間（ms）</small>

---

さて、ここまで測ったのは、時間割を作るときの授業検索です。

# 授業前に、時間割を開くほうは……

---

10月1日 4:00、公開直後の本番ログ

# 時間割詳細 API の p95 は 775 ms

自分の時間割をひとつ開くのに、何をそんなに読んでるんだろう？

---

# 時間割に入っている授業を取得する SQL

ある時間割の8件を取り出すのに、約15万件を全件走査していた。

---

# ほしいのは、この時間割に入っている授業だけ

- 時間割 ID から授業を引けるように、**(timetable_id, course_id)** に INDEX を追加
- 時間割を取って、また DB に授業を取りに行く。この2回を **1回の SQL** に

---

# 今日、同じ API の本番ログをもう一度見てみた

| 観測時点                 | 中央値 |        p95 |
| :----------------------- | -----: | ---------: |
| 10月1日 4:00（公開直後） | 124 ms |     775 ms |
| 11月19日 17:44           |  92 ms | **306 ms** |

---

<!-- _class: chart -->

# リニューアル後の1週間

10月1〜7日の Worker 呼び出し数（Cloudflare Analytics 推計）

<p class="reading">Web <b>29.3万件</b>　 API <b>200.8万件</b></p>

---

# この繁忙期、Workers 代はいくら？

<p class="reading">月 <b>6.26ドル</b>（試算）</p>

---

# まとめ

新学期のピークにも、時間割を作れる。授業前に次の教室を確認できる。

- 公開前は、アクセスが集中する授業検索に備えた
- 公開後は、本番ログを見て時間割を開くときの遅さにも対処した

**新学期の最初の1週間、Hupass を止めずに乗り切れた**

## ご清聴ありがとうございました！
