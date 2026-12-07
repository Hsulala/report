/* 方案資料（預備）。報價由同事提供後，只改這裡：
   items 為各服務分項金額（NT$，未填為 null），分開列出；total 不填時 = 分項加總。
   每期付款 = 合約總價 / periods；平均每月投入 = 合約總價 / months（兩者分開顯示）。
   零利率分期：一年最多 12 期；兩年及三年最多 24 期（三年服務 36 個月，付款仍為 24 期）。
   articles 為合約總篇數（網站上線後每月一篇）。 */
window.SERVICES=[
 {id:"web",label:"網站製作"},
 {id:"local",label:"地標（Google 商家）"},
 {id:"ig",label:"社群（Instagram）"},
 {id:"seo",label:"SEO 與 AI 搜尋文章"}
];
/* 兩個方案，皆為地標＋社群＋SEO 三項一起做，網站製作已包含於方案價（"含"）。
   單價依 ULY 12/07 提供：地標 48,000／年（每月四則貼文、回覆評論）；社群 60,000／年；
   SEO 一年 180,000（10 篇）、兩年 240,000（20 篇）。兩年的地標與社群為年價乘 2（待確認）。
   list＝單項單購牌價，未決定前留空，不顯示。 */
window.PLANS=[
 {id:"y1",label:"一年方案",months:12,periods:12,articles:10,bonus:[],items:{web:"含",local:48000,ig:60000,seo:180000},list:{}},
 {id:"y2",label:"兩年方案",months:24,periods:24,articles:20,bonus:[],items:{web:"含",local:96000,ig:120000,seo:240000},list:{}}
];
