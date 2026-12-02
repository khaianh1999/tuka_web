# tuka.site — website giới thiệu app TuKA

Site tĩnh (HTML + CSS + JS thuần), deploy GitHub Pages. Chi tiết cấu trúc, quy ước, bản đồ từ khóa: xem [AGENTS.md](AGENTS.md).

## Xem thử trên máy

```powershell
python -m http.server 5510 --directory website
```

Mở http://localhost:5510 (không mở trực tiếp file vì đường dẫn `/assets/...` là tuyệt đối).

## Việc cần làm trước khi đưa lên mạng

1. **Tạo GA4**: analytics.google.com → Admin → Tạo property “TuKA Website” → Data stream *Web* với `https://tuka.site` → bật *Enhanced measurement* → copy **Measurement ID** (`G-…`). Thay vào mọi trang:

   ```powershell
   Get-ChildItem . -Recurse -Filter *.html | ForEach-Object { (Get-Content $_.FullName -Raw -Encoding UTF8) -replace 'G-XXXXXXXXXX','G-MÃ_CỦA_BẠN' | Set-Content $_.FullName -Encoding UTF8 -NoNewline }
   ```

   Trong GA4 → Admin → Events, đánh dấu `download_click` là **Key event** (chuyển đổi). Custom dimensions nên tạo: `store`, `placement`, `section`, `cta` (event-scoped).
2. **Domain**: nếu không dùng `tuka.site`, đổi Custom domain trong Settings → Pages và thay mọi `https://tuka.site` (canonical, og, schema, sitemap, robots, llms.txt).
3. **Link Store**: điền `STORE_LINKS` trong `assets/js/main.js` (iOS đang để trống). Trước 16/12/2026 các nút hiện “Ra mắt 16/12”.
4. **Email liên hệ**: `hello@tuka.site` đang là giả định — thay bằng email thật.
5. **Giá**: Gói Tết 29.000đ, Gói năm 99.000đ lấy mức thấp trong tài liệu dự án — chốt lại trước khi public.
6. **Google Search Console**: thêm property domain `tuka.site` (xác minh DNS) hoặc dán meta `google-site-verification` vào `index.html`, rồi gửi `https://tuka.site/sitemap.xml`.

## Deploy GitHub Pages

Repo: `khaianh1999/tuka_web`, Settings → Pages → branch `main` / root. Hiện chạy tại `https://khaianh1999.github.io/tuka_web/` (mọi đường dẫn trong site là tương đối nên chạy được cả dưới thư mục con).

Khi có tên miền `tuka.site`:
1. DNS: 4 bản ghi `A` cho `tuka.site` → `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`; bản ghi `CNAME` `www` → `khaianh1999.github.io`.
2. Settings → Pages → Custom domain `tuka.site` (GitHub tự tạo file `CNAME`) → bật *Enforce HTTPS*.
3. Canonical, og, schema, sitemap, robots, llms.txt đã trỏ sẵn về `https://tuka.site`, không cần sửa.
