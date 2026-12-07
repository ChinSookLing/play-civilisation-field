# GeoGarden · 六、七跑者選時器

**v1.0.0 · 2026 年 12 月 7 日 · Chin Sook Ling**

依據《Time Forge: Certifiable Time Selection for Six and Seven Lonely Runners》預印本 v1.0。稿件已定稿，完成專案內的 AI 審讀與重跑核對，供人工專家審閱。

*GeoGarden demonstrates integer-checkable time selection for six and seven runners, counting the reference runner.*

## 你可以驗算什麼

想像 $N$ 位跑者從同一點出發，沿周長為 1 的圓形跑道等速移動。把其中一位當作參考跑者，從其餘跑者的速度扣除他的速度，就得到 $N-1$ 個相對速度。這裡用 $N=6$ 或 $7$，接受 $N-1$ 個非零整數相對速度，允許正負號及重複值。

預印本的兩套選時器為這些輸入找出有理時刻 $t=a/D$。在該時刻，每位跑者與參考跑者的圓周距離都至少為 $1/N$。六、七跑者的存在性分別由 Bohman、Holzman、Kleitman（2001）和 Barajas、Serra（2008）建立。本項目的成果是可執行的選時方法，以及可用整數逐項核對的輸出。

## 三步驗算

1. 對每個原始相對速度 $u_i$，計算 $r_i=(a\,u_i)\bmod D$，取 $0\le r_i<D$。負速度也取這個範圍內的餘數。
2. 取 $b_i=\min(r_i,D-r_i)$。該跑者的圓周距離是 $b_i/D$，全組最小間距是 $\min_i b_i/D$。
3. 若每項都滿足 $N b_i\ge D$，這個時刻就**安全**。若每項都滿足 $N b_i>D$，才是**嚴格安全**。

以 $N=7$、相對速度 $1,2,3,4,5,6$ 為例，代入 $t=1/7$，得到 $b=(1,2,3,3,2,1)$。最小間距正好是 $1/7$，通過安全門檻。換成 $t=1/8$，最小間距是 $1/8$，這個時刻未通過。

## 示範資料

`PT008-GeoGarden-Demo-Cases.json` 收錄 10 個可獨立驗算的例子。5 筆嚴格安全，3 筆剛好達標，2 筆為未通過的對照。示範時刻以小分母搜尋選出，供讀者測試驗算規則。預印本的選時器可為同一輸入回傳另一個合格時刻。

本頁範圍為六、七跑者的整數相對速度。任意 $N$ 的終端公式（TF-N）仍開放。
