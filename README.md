# tuka.vn — website giới thiệu app TuKA

Site tĩnh (HTML + CSS + JS thuần), deploy GitHub Pages. Chi tiết cấu trúc, quy ước, bản đồ từ khóa: xem [AGENTS.md](AGENTS.md).

## Xem thử trên máy

```powershell
python -m http.server 5510 --directory website
```

Mở http://localhost:5510 (không mở trực tiếp file vì đường dẫn `/assets/...` là tuyệt đối).

## Việc cần làm trước khi đưa lên mạng

1. **Tạo GA4**: analytics.google.com → Admin → Tạo property “TuKA Website” → Data stream *Web* với `https://tuka.vn` → bật *Enhanced measurement* → copy **Measurement ID** (`G-…`). Thay vào mọi trang:

   ```powershell
   Get-ChildItem website -Recurse -Filter *.html | ForEach-Object { (Get-Content $_.FullName -Raw -Encoding UTF8) -replace 'G-XXXXXXXXXX','G-MÃ_CỦA_BẠN' | Set-Content $_.FullName -Encoding UTF8 -NoNewline }
   ```

   Trong GA4 → Admin → Events, đánh dấu `download_click` là **Key event** (chuyển đổi). Custom dimensions nên tạo: `store`, `placement`, `section`, `cta` (event-scoped).
2. **Domain**: nếu không dùng `tuka.vn`, sửa `CNAME` và thay mọi `https://tuka.vn` (canonical, og, schema, sitemap, robots, llms.txt).
3. **Link Store**: điền `STORE_LINKS` trong `assets/js/main.js` (iOS đang để trống). Trước 16/12/2026 các nút hiện “Ra mắt 16/12”.
4. **Email liên hệ**: `hello@tuka.vn` đang là giả định — thay bằng email thật.
5. **Giá**: Gói Tết 29.000đ, Gói năm 99.000đ lấy mức thấp trong tài liệu dự án — chốt lại trước khi public.
6. **Google Search Console**: thêm property domain `tuka.vn` (xác minh DNS) hoặc dán meta `google-site-verification` vào `index.html`, rồi gửi `https://tuka.vn/sitemap.xml`.

## Deploy GitHub Pages

Đưa nội dung thư mục `website/` lên gốc một repo (hoặc dùng GitHub Actions publish thư mục này) → Settings → Pages → branch `main` / root → Custom domain `tuka.vn` → bật *Enforce HTTPS*. DNS: bản ghi `A` tới IP GitHub Pages hoặc `CNAME` `www` → `<user>.github.io`.
