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
/* 三個方案（比照同事的做法）：單一地標、地標＋社群、地標＋社群＋SEO。
   單價依 ULY 提供：地標 36,000／年（內容擴充、貼文發布、評論回覆）；社群 60,000／年（每週發布貼文）；
   SEO 兩年 180,000（15 篇，12/1 起改用此價；原報 240,000／20 篇太高）。含 SEO 的方案以兩年計，地標與社群兩年各乘 2。
   items 沒有列出的服務＝該方案不含。網站製作三案皆含，金額未定（null），總價顯示「＋網站」。
   各案價格已是最低價，不設組合優惠；bonus 為加贈項目（可留空），用來給客人「賺到」的感覺。 */
window.PLANS=[
 {id:"a",label:"地標方案",months:12,periods:12,articles:null,bonus:[],items:{web:null,local:36000},list:{}},
 {id:"b",label:"地標＋社群方案",months:12,periods:12,articles:null,bonus:[],items:{web:null,local:36000,ig:60000},list:{ig:70000}},
 {id:"c",label:"地標＋社群＋SEO 方案",months:24,periods:24,articles:15,bonus:[],items:{web:null,local:72000,ig:120000,seo:180000},list:{ig:140000,seo:200000}}
];
/* list＝單項單購牌價（只填比方案價高的項目）。方案頁會顯示「單購合計」「方案價」「省下」。
   目前牌價為草稿示範：社群 70,000／年、SEO 200,000／兩年（地標維持 36,000，不加價）。ULY 決定後改這裡即可。 */
