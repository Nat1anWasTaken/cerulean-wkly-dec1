---
theme: ./theme
title: Lab 7 Data Curation
colorSchema: light
aspectRatio: 16/9
canvasWidth: 980
exportFilename: lab7-data-curation
transition: view-transition
layout: cover
---

# Weekly Report

<!--
一句話開場：這週做了四件事，但都在回答同一個問題。
-->

---
layout: figure
kicker: Baseline
---

# Baseline：Olmo 1.7 原始配比

::figure::

<MixBars />

::source::

150M · 30B tokens · Paloma macro BPB　|　Dolma 原始資料 + OLMo 1.7 配比，19 個 source

<!--
baseline 就是 Dolma 原本的資料加 OLMo 原本的配比，沒有篩選、沒有調整。

交代 Paloma：看廣度的 benchmark，macro 是 9 個 source 等權平均，BPB 越低越好。

顏色從這頁定下來：web 藍、code 紅、其他灰，RegMix 那段會沿用。
-->

---
layout: figure
kicker: Baseline
clicks: 1
---

# 好得不正常

::figure::

<TrainCurve />

::source::

dolma-v1_7-150m-30b · 紅線 = leaderboard 門檻 1.25

<!--
曲線先畫到門檻，停一下。

連 LR decay 都還沒做，就用不到兩成的訓練量過了門檻。

[click] 曲線畫完，終點 1.04 會變成之後的 baseline 虛線。

由此帶出整場的問題：為什麼這個最樸素的配比這麼強？
-->

---
layout: figure
kicker: Baseline
clicks: 4
---

# Tokens to 1.25

::figure::

<TokensTo125 />

::source::

全部 150M、30B horizon · 空心點 = 32 GPU（batch 組成不同）

<!--
這頁回答「快」而不是「最後多好」：同樣 30B 的 horizon，哪個設定最早過 leaderboard 的門檻。

[click] DataDecide recipe
[click] PreSelect
[click] DCLM classifier
[click] RegMix

預期 fineweb-edu、篩得最兇的 PreSelect 會最晚，跟最終 BPB 的排序一致；如果有哪條最終 BPB 普通但過門檻很早（或反過來），值得停下來講。
-->

---
layout: figure
kicker: C2ST
clicks: 1
---

# C2ST

Dolma 有多像 Paloma？

::figure::

<C2stFlow />

<!--
假設是 Dolma v1.7 的分佈本來就接近 Paloma。

C2ST 的直覺：分類器分不出一段文字來自哪邊，兩個分佈就很接近。

[click] 三個讓結果可信的控制：
- 兩邊都切成 128-token 段落，不能靠長度
- group CV，不能靠認出特定文件
- null control（Paloma 自己切兩半互測）量到 0.49–0.54

右邊這把尺下一頁變成 heatmap 的色階。
-->

---
layout: figure
kicker: C2ST
---

# C2ST 結果

::figure::

<div class="flex items-center justify-center gap-10 w-full">
  <ImageSlot src="/images/c2st-heatmap.png" hint="Notion 上的 C2ST heatmap" height="22rem" class="flex-1" />
  <AucScale height="16rem" />
</div>

<!--
列：Dolma subset、Dolma mixture、FineWeb-Edu、Pile、null control；欄：Paloma source。

講的順序：先看 null control 那列，再看參照組，最後看 Dolma 那列。

數字：null control 0.49–0.54；Dolma mixture 在 web 類（c4_en 0.69、falcon 0.68、dolma-v1_5 0.71、mc4 0.79、c4_100_domains 0.81）明顯比參照組近，FineWeb-Edu 在同幾欄是 0.81–0.91，Pile 多在 0.94–0.98（只有 dolma-v1_5 0.78）。subreddits 和程式語言三者都在 0.96–1.0，分不太出來。

各 subset 裡 cc_en、falcon、c4 最接近 web 類 source（0.54–0.73），reddit 只對 subreddits 近（0.62），starcoder 只對程式語言近（0.91）。

結論一句話講完，再點出伏筆：如果 Dolma 本來就跟 Paloma 很像，任何把 Dolma 往某個方向推的操作都可能讓它離 Paloma 更遠。

順帶提 wikitext_103 和 ptb 已排除（任何語料都 ≥ 0.996，量到的是格式差異）。

限制：AUC 接近 1.0 會飽和；fastText 重跑大約 ±0.01。
-->

---
layout: figure
kicker: DataDecide
clicks: 1
---

# DataDecide

小模型的排名能代表大模型嗎？

::figure::

<SlopeChart />

::source::

DataDecide 公開 checkpoint，轉成我們的格式跑 Paloma · 這些 checkpoint 沒做 Paloma decontamination

<!--
先講為什麼要做這步：PreSelect 和 RegMix 都在小模型上比較資料，再假設結論能推到大模型。

DataDecide 公開了多個尺度的 checkpoint，轉成我們的格式跑 Paloma 就能驗證。

[click] 上色：線幾乎不交叉。ρ = 0.937。

caveat：他們的 checkpoint 沒做 Paloma decontamination。
-->

---
layout: figure
kicker: DataDecide
---

# Our 150M vs DataDecide 1B

::figure::

<RankPair />

::source::

我們：150M · 30B tokens · Paloma macro BPB

<!--
DataDecide 的結果是他們的模型、他們的 pipeline，所以用我們的 150M、30B tokens 重跑四個 recipe。

6 組裡對了 5 組，唯一的交叉兩邊都只差約 0.0015。

這不是失敗，它告訴我們 proxy 的解析度在哪裡。
-->

---
layout: figure
kicker: DataDecide
clicks: 2
---

# ≥ 0.05 分得出來，0.001 分不出來

::figure::

<Resolution />

::source::

灰帶 = ±2 sd（sd ≈ 0.0013，PreSelect frac1.0 四個 seed）

<!--
fineweb-edu、dclm 離得很遠；dolma 和 dclm25 幾乎疊在一起。

[click] 雜訊帶第一次出現，之後所有比較圖都帶著它。

[click] 兩個證據：
- 舊 baseline 和新 dolma run 用完全相同的 recipe，只改了程式碼就差 0.0005
- dolma 和 dclm25 在 20 次 eval 裡交換領先 10 次

結論：差距在 0.001 級時，兩兩比較沒有意義，要改成對大量 mixture 做回歸，這引出 RegMix。

副產品：per-source 顯示主要拉開差距的是 code（fineweb-edu 在程式語言上 1.70、純 DCLM 1.04），由此推測「Dolma 的 code 與學術，加 DCLM 的 web」可能更好。
-->

---
layout: figure
kicker: PreSelect
---

# PreSelect

篩越多，Paloma 越差

::figure::

<FracChart preset="preselect" />

::source::

150M · 30B tokens · 誤差棒 = 4 seeds ±1 sd · frac0.1 實際保留 10.5–19%

<!--
先一句話交代兩種動資料的方式：PreSelect 在每個 source 內挑文件，RegMix 調整 source 之間的比例，後面會看到兩者結果完全不同。

PreSelect 用 fastText classifier 打分，每個 source 只留 top x%。

結果嚴格單調、遠超雜訊（frac1.0 是 1.0400 ± 0.0013，frac0.5 是 1.0541 ± 0.0008），差 12.8 sd。

caveat：這組的 frac0.1 實際保留了 10.5–19%。
-->

---
layout: figure
kicker: PreSelect
clicks: 2
---

# Classifier 方向錯了嗎？

::figure::

<ModelPools />

<div v-click="2" class="mt-6 text-center">

$$
S = \frac{1}{Z}\,\#\{\, i<j : \operatorname{sign}(b_i-b_j) = \operatorname{sign}(P_i-P_j) \,\}
$$

</div>

<!--
原版的模型池主要差在大小，classifier 學到的是「哪些文件讓大模型進步得比小模型多」，跟 Paloma 無關。

[click] 換成大小相近、資料不同的模型，差異主要來自資料。

[click] S 是「這篇文件對模型的排序跟 Paloma 的排序有多一致」。

設計細節：正負例在每個 source 內部取，否則 classifier 只會學到文件來自哪個 source。
-->

---
layout: figure
kicker: PreSelect
---

# PreSelect

瞄準 Paloma 的 classifier，結果一樣

::figure::

<FracChart preset="paloma" />

::source::

150M · 30B tokens · 新 classifier：0.3 = 1.0649、0.5 = 1.0529、0.7 = 1.0460

<!--
這是 PreSelect 這段最關鍵的一頁。

連刻意朝 Paloma 訓練的 classifier 都贏不了不篩，0.7 仍高於不篩的 1.0406。

問題不在方向，而在「每個 source 內只取 top fraction」本身：丟掉文件就縮小覆蓋面，而 Paloma 看的是廣度。呼應 C2ST 的伏筆。

新 classifier 改變了篩選方向（ptb、c4 變好，reddit、wiki 變差）但互相抵消；它也偏好長文件，可能壓縮了 reddit、wiki 這類短文件。
-->

---
layout: figure
kicker: PreSelect
---

# DCLM classifier

只篩 web 傷害比較小

::figure::

<FracChart preset="dclm" />

::source::

差值相對各自的 frac1.0（DCLM 1.0372、PreSelect 1.0406）· DCLM all 的 frac0.5 中斷，重跑中

<!--
第三種完全不同來源的 classifier，模式一樣。

只篩 web（約 70% tokens 的 Common Crawl 類）傷害比較小，符合「篩選範圍越小、覆蓋面損失越小」。

畫差值是因為 DCLM 這組的 frac1.0（1.0372）跟 PreSelect 那組（1.0406）不是同一個 run。

frac0.5 的 all 版本資料不夠中斷，正在重跑。
-->

---
layout: figure
kicker: PreSelect
clicks: 1
---

# Downstream

那它在優化什麼？

::figure::

<ForestPlot />

::source::

PreSelect frac0.5 vs 不篩 · 4 seeds · diff / sd · accuracy 已翻號，統一「往左 = 變好」· 灰帶 = ±2 sd

<!--
先只看 Paloma：+12.8 sd，變差。

[click] 放上所有 benchmark。

PreSelect 原論文評的是下游 benchmark，不是 Paloma。4 個 seed 驗證：BPB 類穩定變好，accuracy 類在 2 sd 內（150M 在選擇題上接近亂猜，BPB 比較敏感）。DCLM 方向一致。

結論：不是不可靠，而是 trade-off，用 Paloma 的廣度換 benchmark 風格任務的表現。
-->

---
layout: figure
kicker: RegMix
clicks: 3
---

# RegMix

::figure::

<RegMixSteps />

<!--
接住 DataDecide 的結論：兩兩比較會被雜訊淹沒，就訓練幾百個 proxy，讓回歸模型從整體趨勢找最佳配比。

[click] 單一 proxy 不準沒關係（雜訊帶）……
[click] ……幾百個一起看就看得出地形。
[click] 最後在地形上搜尋最低點。
-->

---
layout: figure
kicker: RegMix
---

# Dirichlet

<RegMixSteps compact :current="[0]" />

::figure::

<div class="grid grid-cols-[1fr_auto] items-center gap-10 w-full">
<div class="text-xl">

$$
w \sim \operatorname{Dirichlet}(\alpha \cdot p)
$$

$$
p \propto (\text{OLMo 1.7 mix})^{0.5}
$$

</div>
<DirichletSimplex />
</div>

::source::

513 proxies · 150M · 1B tokens · α 取自 0.1–5.0 的 15 個 log 等距值 · 三角形只畫 3 個 source 示意

<!--
配比是加總為 1 的向量，Dirichlet 就是在這種空間上抽樣的分佈。

prior 開 0.5 次方把大 source 壓低、小 source 拉高；α 從 0.1–5.0 的 15 個 log 等距值中抽，同時探索接近 prior 和很極端的配比。

右邊只畫 3 個 source 示意：α 大的點聚在 prior（★）附近，α 小的點被推到邊角。

跟論文的差別：論文用 1M 參數的 proxy，我們直接用 150M。
-->

---
layout: figure
kicker: RegMix
clicks: 2
---

# 9 regressors

<RegMixSteps compact :current="[2]" />

::figure::

<Regressors>

$$
\widehat{\text{macro}}(w) = \frac{1}{9}\sum_{s=1}^{9} f_s(w)
$$

</Regressors>

<!--
不直接預測 macro，而是每個 Paloma source 各一個 regressor 再平均，跟真實 macro 算法一致。

CV 用 out-of-fold 預測，每個 mixture 都由沒看過它的模型預測。

[click] Ridge
[click] LightGBM

Ridge 輸是因為抓不到非線性：某個 source 從 0% 加到 5% 跟從 40% 加到 45% 效果不一樣。
-->

---
layout: figure
kicker: RegMix
clicks: 1
---

# ρ 0.971

但頂端只有 0.35–0.64

<RegMixSteps compact :current="[2]" />

::figure::

<PredScatter />

::source::

513 proxies · out-of-fold 預測 · 灰帶 = seed 雜訊

<!--
模型能分大致好壞。

[click] 但前 25 名的真實值只在 1.191–1.201 之間，跟 seed 雜訊一樣大，連真實值都排不穩。

所以不能信任單一第一名，這決定了下一頁的做法。
-->

---
layout: figure
kicker: RegMix
clicks: 1
---

# 100 萬 → top 100 → fit

<RegMixSteps compact :current="[3]" />

::figure::

<MixSearch />

<!--
取前 100 名平均是為了降低單一候選的預測雜訊。

[click] 兩個問題和對策：
- winner's curse：前 100 名的預測 1.171–1.180，比任何真實 proxy 的 1.1910 都低
- code 盲點：245 個 proxy 的 starcoder 接近 0，fit 只給 1.3%，所以做了 fit-code5 把 starcoder 固定在 5%

top20 是不用回歸、直接平均真實最好 20 個 proxy 的對照組。
-->

---
layout: figure
kicker: RegMix
clicks: 3
---

# −0.0094

1B tokens 驗證

::figure::

<DotCompare />

::source::

150M · 1B tokens · 32 GPU（olmo 對照組也在同樣設定下重跑）· 灰帶 = 雜訊 ≈ 0.004

<!--
虛線和雜訊帶是 olmo。

[click] fit
[click] fit-code5，落在帶外
[click] top20

實際排名跟預測一致：fit-code5 < fit < top20 ≈ olmo。fit-code5 比 olmo 好 0.0094，兩個 seed 都在同一邊。

32 GPU 會改變 batch 組成，所以 olmo 對照組也在同樣設定下重跑。
-->

---
layout: figure
kicker: RegMix
clicks: 2
---

# 30B: −0.0028

收益變小，代價看得見

::figure::

<SourceDiverging />

::source::

fit-code5 − olmo，per Paloma source · 150M · 30B tokens · wall time：fit-code5 48:48、olmo 40:50

<!--
先看變好的：subreddits、ptb、wikitext。

[click] 代價：programming languages +0.030、dolma-v1_5 +0.006。

[click] macro −0.0028。

到 30B 差距縮到 0.0028，單一 seed、大約 2 個 sd（參考 PreSelect 30B 的 sd ≈ 0.0013），方向應該對但要補 seed。

per-source 模式跟 DataDecide 那段的推測吻合：web、討論區類變好，代價是 code。
-->

---
layout: figure
kicker: Hyperparameter tuning
clicks: 1
---

# 契機

::figure::

<div class="grid grid-cols-[2fr_3fr] items-center gap-10 w-full">
  <BatchCompare />
  <ImageSlot src="/images/leaderboard.png" hint="別組 leaderboard 截圖" height="20rem" />
</div>

<!--
禮拜一看到另一組的成績，第一反應是「4B tokens？」

[click] 點進 run 才發現 batch size 只有我們的八分之一，意識到 baseline 的超參數根本沒調過。
-->

---
layout: figure
kicker: Hyperparameter tuning
clicks: 5
---

# Sweep

::figure::

<SweepSteps />

::source::

150M · 5B tokens · 每階段固定上一階段的最佳值

<!--
全組合掃太貴，所以分階段，每階段固定上一階段的最佳值。

Stage 0 先量雜訊：三個 seed 全距只有 0.0006，後面所有差距都很好判讀。

[click] batch × LR
[click] schedule
[click] optimizer
[click] WSD
[click] confirm
-->

---
layout: figure
kicker: Hyperparameter tuning
clicks: 2
---

# Batch × LR

<SweepSteps compact :current="[1]" />

::figure::

<BatchLrHeatmap />

::source::

150M · 5B tokens · Paloma val BPB · 顏色越深越好

<!--
紅框是原 baseline（4M、0.02、1.1146）。

[click] baseline 剛好在最差的那一列。

[click] batch 從 4M 降到 524k 就降了約 0.03，已經超過這週任何資料實驗的效果。

524k 那列 LR 在 0.01–0.04 之間幾乎是平的（差 0.0016），所以取中間的 0.02。0.0025、0.005 是後來往 grid 邊緣補跑的，都比較差。
-->

---
layout: figure
kicker: Hyperparameter tuning
---

# −0.043

1.1146 → 1.0715

<SweepSteps compact :current="[1, 2, 3, 5]" />

::figure::

<Waterfall />

::source::

150M · 5B tokens · Paloma val BPB

<!--
每階段的增益都是真的而且能疊加，confirm run 證實合併後比任何單一階段都好。

LR ×2 和 ×0.5 的 confirm run 都比較差（1.0769、1.0822），新 schedule 下 0.02 還是對的。

終點這條等一下會拿去跟資料實驗並排。
-->

---
layout: figure
kicker: Hyperparameter tuning
clicks: 1
---

# WSD 分支

1B leaderboard：2.83B tokens 過 1.00

<SweepSteps compact :current="[4]" />

::figure::

<WsdBranches />

<!--
WSD 分支等同從頭訓練（差 0.00005、0.0010），之後可以只訓練一條 trunk、分支出多個 horizon。

[click] 1B leaderboard 在 2.83B tokens 就過了 1.00，較長的 run 都取消了；還有一個 2.5B 的 run 在跑，看能不能更少 tokens 達標。

呼應開頭那張「好得不正常」的門檻圖。
-->

---
layout: figure
kicker: 收尾
clicks: 1
---

# Effect sizes

::figure::

<EffectSizes />

::source::

token 數不同，這張圖只看量級 · 灰帶 = ±2 sd

<!--
回答開場的問題。

- source 內篩選是用 Paloma 的廣度換 benchmark 表現
- 調整 source 之間的配比有小幅但真實的收益

[click] 超參數的效果比所有資料手段都大好幾倍。

這些數字的 token 數不同，所以這張圖是看量級，不是精確比較。
-->
