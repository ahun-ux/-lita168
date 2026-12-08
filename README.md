# 利他行動 168 審查會

課堂角色扮演練習：學生擔任國發會「地方創生利他行動 168」專案的審查委員，替 8 件虛構提案評分並分配獎勵金。

- 單一靜態頁面 `index.html`，不需要建置。
- 送出功能使用 Netlify Forms（表單名稱 `review`），結果在 Netlify 後台 **Forms → review** 查看，可匯出 CSV。

## 老師後台（/teacher）

在網站網址後面加上 `/teacher.html`，輸入密碼即可查看全班彙整、每位委員的分數與意見，並可下載 CSV、刪除重複資料。

需要在 Netlify 的 Environment variables 設定：

| 名稱 | 內容 |
| --- | --- |
| `TEACHER_PASSWORD` | 自訂的後台密碼 |
| `NETLIFY_API_TOKEN` | Netlify 個人存取權杖（User settings → Applications → Personal access tokens） |

設定後請重新部署一次。
