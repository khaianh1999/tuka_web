# tuka.vn — Hướng dẫn cho AI Agent

Website tĩnh giới thiệu app **TuKA** (video kỷ niệm & thiệp chúc mừng theo dịp lễ Việt). Không build step, không backend, không framework — deploy qua **GitHub Pages** với domain `tuka.vn` (khai báo Custom domain trong Settings → Pages, GitHub tự tạo `CNAME`). Cấu trúc theo mẫu dự án `kemstore`.

## Cấu trúc

```
website/
├── index.html               # Trang chủ (HTML tĩnh, nội dung render sẵn để SEO)
├── blog/
│   ├── index.html           # Danh sách bài (CollectionPage + ItemList)
│   └── {slug}.html          # Mỗi bài một file, dùng chung CSS
├── tao-thiep.html           # Công cụ tạo thiệp online (canvas, chạy hoàn toàn trên trình duyệt)
├── chinh-sach-bao-mat.html  # Chính sách bảo mật (dùng cho Google Play / App Store)
├── 404.html                 # noindex, bắn event page_not_found
├── assets/
│   ├── css/style.css        # CSS dùng chung toàn site (token màu ở :root)
│   ├── js/main.js           # Link Store, đếm ngược Tết, menu, sự kiện GA4
│   ├── js/tao-thiep.js      # Trình tạo thiệp: TEMPLATES, vẽ canvas 1080×1350, lưu/chia sẻ, hộp gợi ý tải app
│   └── images/              # og-image, cover blog (1200×675), mau/*.webp (nền mẫu thiệp), icon
├── sitemap.xml · robots.txt · site.webmanifest · favicon.svg · llms.txt
```

Đường dẫn tài nguyên là **tuyệt đối từ gốc** (`/assets/...`) → phải xem qua server (`python -m http.server 5510 --directory website`), không mở `file://`.

## Cấu hình nằm ở đâu

| Cần đổi | Sửa ở |
|---|---|
| GA4 Measurement ID | Thay `G-XXXXXXXXXX` trong mọi `*.html` (lệnh trong README) |
| Link Google Play / App Store | `STORE_LINKS` đầu `assets/js/main.js` |
| Ngày Tết, ngày ra mắt | `TET`, `LAUNCH` trong `assets/js/main.js` |
| Domain | Custom domain trên GitHub Pages + mọi `https://tuka.vn` (canonical, og, schema, sitemap, robots) |
| Màu, font | `:root` trong `assets/css/style.css` |

## Design system

Theo tài liệu dự án mục 6 (theme Tết): đỏ son `--son #C8102E`, vàng kim `--gold #E8B931` / `--gold-soft #F2C45A`, nền đêm `--night #120807`, nền giấy `--paper #FFF6E5`, chữ `--ink #1F1A17`. Font: **Quicksand** cho toàn site (chữ thân 500, tiêu đề 700; điểm nhấn `<em>` chỉ đổi màu, không nghiêng). Dancing Script / Charm / Pattaya chỉ dùng cho xem trước thiệp. Độ phân giải video ghi là **Full HD**. Không đặt chữ nhỏ màu vàng trên nền sáng.

Section sáng thêm class `on-light` (em màu đỏ), section tối thêm class `dark`. Phần tử muốn hiện dần khi cuộn: class `reveal`.

## Google Analytics 4 — sự kiện tùy chỉnh (main.js)

| Event | Tham số | Khi nào |
|---|---|---|
| `download_click` | `store` (android/ios), `placement`, `available`, `device_os` | Bấm nút Store (`[data-store]`) |
| `cta_click` | `cta`, `link_url` | Bấm phần tử có `data-cta="..."` |
| `section_view` | `section` | Section trang chủ hiện ≥40% |
| `faq_open` | `question` | Mở một câu hỏi FAQ |
| `article_read` | `percent` (25/50/75/100), `article` | Đọc bài blog |
| `page_not_found` | `page_path`, `referrer` | Vào trang 404 |
| `card_template` | `template` | Chọn mẫu ở trang tạo thiệp |
| `card_save` | `template`, `method` (download/preview) | Bấm "Lưu ảnh thiệp" (preview = trình duyệt trong app Zalo/FB, chỉ hiện ảnh để nhấn giữ) |
| `card_share` | `template` | Gửi thiệp qua Web Share thành công |
| `card_vip_click` | `template` | Chạm mẫu VIP (chỉ có trong app) |
| `card_sheet_view` | `mode` (saved/hold/shared/vip), `template` | Hộp gợi ý tải app hiện ra |

`content_group` được set trong `gtag('config')`: `blog`, `legal`, `404`, `tool` (trang tạo thiệp) (trang chủ để mặc định). Khi thêm nút mới: nút tải app dùng `data-store` + `data-placement`, CTA khác dùng `data-cta`.

## Bản đồ từ khóa (mỗi URL một cụm chính, không giẫm chân nhau)

| URL | Từ khóa chính | Phụ |
|---|---|---|
| `/` | app làm video Tết | làm video Tết từ ảnh, thiệp chúc Tết, video kỷ niệm, TuKA |
| `/blog/cach-lam-video-tet-tu-anh.html` | cách làm video Tết | làm video từ ảnh trên điện thoại, ghép ảnh thành video có nhạc |
| `/tao-thiep.html` | tạo thiệp chúc Tết online | làm thiệp Tết online miễn phí, thiệp Tết có câu đối |
| `/blog/mau-thiep-chuc-tet-2027.html` | thiệp chúc Tết 2027 | mẫu thiệp Tết đẹp, cách tự làm thiệp Tết |
| `/blog/cau-doi-tet-hay-y-nghia.html` | câu đối Tết hay | câu đối Tết 2027, câu đối 7 chữ |
| `/blog/loi-chuc-tet-2027-hay-y-nghia.html` | lời chúc Tết 2027 | chúc Tết bố mẹ, đồng nghiệp, người yêu |
| `/blog/video-tong-ket-nam-gia-dinh.html` | video tổng kết năm | recap năm, video tất niên công ty |
| `/blog/tet-2027-vao-ngay-nao.html` | Tết 2027 vào ngày nào | đếm ngược Tết, giao thừa 2027 |

Bài mới phải chọn cụm từ khóa **chưa có** trong bảng, rồi thêm một dòng vào bảng.

## Trang tạo thiệp online

- Web chỉ tạo **thiệp** (ảnh). **Video** luôn dẫn về app; mọi nút lưu/gửi thiệp đều mở hộp gợi ý tải app (`#app-sheet`).
- Thêm mẫu: đặt nền 4:5 vào `assets/images/mau/{id}.webp`, thêm một dòng vào `TEMPLATES` trong `tao-thiep.js` (`light: true` nếu nền sáng; `vip: true` + `thumb` nếu chỉ có trong app). Dịp mới thì thêm vào `OCCASIONS`.
- Câu đối gợi ý phải là dân gian hoặc tự viết (lấy từ bài câu đối). Không chép lời bài hát.
- Link thẳng tới một mẫu: `tao-thiep.html?mau={id}`.

## Viết bài blog mới — checklist

User chỉ cần nói: *"Viết blog chủ đề: …"*.

1. Tạo `blog/{slug}.html` — slug không dấu, nối `-`. **Copy nguyên** `blog/cach-lam-video-tet-tu-anh.html` làm khung, giữ class.
2. `<head>`: GA (`content_group: 'blog'`), `title` ≤ ~65 ký tự kết thúc `| TuKA`, `description` 140–160 ký tự, canonical + og + twitter **tuyệt đối** `https://tuka.vn/...`, `article:published_time` / `modified_time`.
3. JSON-LD `@graph`: `BreadcrumbList` (Trang chủ → Cẩm nang → bài) + `BlogPosting` + `FAQPage` (**4 câu**, khớp từng chữ với `<details>` hiển thị; câu cuối về TuKA / tải app).
4. Thân bài: đoạn mở có `<strong>` từ khóa chính · `.toc` · ≥6 `h2` có `id` · ≥1 `.tip` "Mẹo TuKA:" · `.app-box` (nút Store, `data-placement="blog_mid"`) · phần "Lỗi thường gặp" · `#faq` · "Kết luận" + CTA · `.related` 3 bài. ≥2 internal link trong nội dung.
5. Cover `assets/images/blog/{slug}.jpg` 1200×675 (tối ưu < 150 KB).
6. Thêm thẻ bài vào `blog/index.html` (cả `ItemList` schema), footer các trang nếu là bài trụ cột, `sitemap.xml` (`lastmod`), `llms.txt`.
7. Tiếng Việt đủ dấu, tự nhiên; không nhồi từ khóa; không bịa số liệu, đánh giá, lời trích; không chép lời bài hát; câu đối phải là dân gian hoặc tự viết.

Sửa bài cũ: cập nhật "Cập nhật: dd/mm/yyyy", `article:modified_time`, `dateModified`, `lastmod` trong sitemap. **Không đổi slug** khi đã được index.

## Quy tắc

- Không thêm build tool, framework, Tailwind CDN (giữ Core Web Vitals tốt). Không thêm `<style>` inline vào bài — sửa `style.css`.
- Ảnh luôn có `width`/`height`, `alt` tiếng Việt; ảnh dưới màn hình đầu dùng `loading="lazy"`; ảnh hero dùng `preload` + `fetchpriority="high"`.
- Mỗi trang đúng **một** `h1`.
- Không đưa nội dung quan trọng vào JS (Google phải đọc được HTML thô).
- Không tạo commit trừ khi user yêu cầu.
