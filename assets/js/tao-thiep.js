/**
 * TuKA — Tạo thiệp chúc mừng online theo dịp lễ (trang /tao-thiep.html). Cần thiep-core.js.
 * Thêm mẫu: thêm một dòng vào TEMPLATES (nền 4:5 ở assets/images/mau/, .webp hoặc .svg 1080×1350).
 * Thêm dịp: thêm vào OCCASIONS và một nút trong .occ-bar của trang.
 */
(function () {
  'use strict';
  var T = window.TukaCard;
  if (!T) return;
  var $ = T.$, $$ = T.$$, W = T.W, H = T.H;
  // Gốc site suy từ đường dẫn script (chạy được ở / và /en/)
  var SC = $('script[src*="assets/js/"]');
  var IMG = (SC ? SC.getAttribute('src').split('assets/js/')[0] : '') + 'assets/images/';
  var EN = document.documentElement.lang === 'en';

  // ====== Dịp lễ: chữ mặc định + gợi ý nhanh ======
  var OCCASIONS = {
    tet: {
      title: 'Chúc Mừng Năm Mới', wish: 'An khang thịnh vượng', tag: 'Xuân Đinh Mùi 2027', cd: true,
      titles: ['Chúc Mừng Năm Mới', 'Năm Mới Phát Tài', 'An Khang Thịnh Vượng', 'Vạn Sự Như Ý', 'Xuân Đinh Mùi'],
      wishes: ['An khang thịnh vượng', 'Sức khỏe dồi dào, vạn sự như ý', 'Tiền vô như nước', 'Một năm bình an, nhà mình luôn ấm áp', 'Con chúc bố mẹ luôn mạnh khỏe, vui vẻ'],
      tos: ['Bố Mẹ yêu quý', 'Ông Bà kính yêu', 'Thầy Cô', 'Gia đình mình']
    },
    noel: {
      title: 'Merry Christmas', wish: 'Giáng sinh an lành', tag: 'Noel 2026',
      titles: ['Merry Christmas', 'Giáng Sinh An Lành', 'Mừng Chúa Giáng Sinh', 'Happy Holidays'],
      wishes: ['Giáng sinh an lành', 'Chúc bạn một mùa Noel ấm áp bên người thương', 'Bình an và hạnh phúc ngập tràn', 'Mong mọi điều tốt đẹp nhất đến với bạn'],
      tos: ['Bạn thân', 'Người thương', 'Gia đình mình', 'Đồng nghiệp']
    },
    valentine: {
      title: 'Happy Valentine', wish: 'Cảm ơn vì đã luôn ở bên cạnh', tag: 'Valentine 14.02',
      titles: ['Happy Valentine', 'Yêu Thương Trọn Vẹn', 'Mãi Bên Nhau', 'I Love You'],
      wishes: ['Cảm ơn vì đã luôn ở bên cạnh', 'Bên nhau thêm thật nhiều mùa yêu nữa nhé', 'Mỗi ngày bên nhau đều là Valentine', 'Thương nhiều, thương mãi'],
      tos: ['Người thương', 'Em yêu', 'Anh yêu', 'Vợ yêu', 'Chồng yêu']
    },
    p83: {
      title: 'Mừng Ngày 8/3', wish: 'Luôn xinh đẹp, hạnh phúc và tràn đầy năng lượng', tag: 'Quốc tế Phụ nữ 8.3',
      titles: ['Mừng Ngày 8/3', 'Happy Women’s Day', 'Gửi Mẹ Yêu', 'Chúc Mừng Phái Đẹp'],
      wishes: ['Luôn xinh đẹp, hạnh phúc và tràn đầy năng lượng', 'Cảm ơn mẹ vì tất cả yêu thương', 'Chúc chị em luôn rạng rỡ như những đóa hoa', 'Một ngày thật nhiều hoa và niềm vui'],
      tos: ['Mẹ yêu', 'Vợ yêu', 'Chị em đồng nghiệp', 'Cô giáo kính yêu']
    },
    p2010: {
      title: 'Mừng Ngày 20/10', wish: 'Chúc luôn xinh đẹp, hạnh phúc và thành công', tag: 'Phụ nữ Việt Nam 20.10',
      titles: ['Mừng Ngày 20/10', 'Gửi Người Phụ Nữ Tuyệt Vời', 'Gửi Mẹ Yêu', 'Chúc Mừng Phái Đẹp'],
      wishes: ['Chúc luôn xinh đẹp, hạnh phúc và thành công', 'Cảm ơn mẹ đã luôn là chỗ dựa của cả nhà', 'Mãi tươi trẻ, mãi rạng ngời', 'Một ngày ngập tràn hoa và yêu thương'],
      tos: ['Mẹ yêu', 'Vợ yêu', 'Bà nội kính yêu', 'Chị em đồng nghiệp']
    },
    p2011: {
      title: 'Tri Ân Thầy Cô', wish: 'Chúc thầy cô luôn mạnh khỏe, hạnh phúc và tràn đầy nhiệt huyết', tag: 'Ngày Nhà giáo Việt Nam 20.11',
      titles: ['Tri Ân Thầy Cô', 'Mừng Ngày 20/11', 'Kính Chúc Thầy Cô', 'Cảm Ơn Thầy Cô'],
      wishes: ['Chúc thầy cô luôn mạnh khỏe, hạnh phúc và tràn đầy nhiệt huyết', 'Cảm ơn thầy cô đã dìu dắt chúng em', 'Kính chúc thầy cô vạn sự như ý', 'Mãi nhớ những bài giảng ân cần của thầy cô'],
      tos: ['Thầy kính yêu', 'Cô kính yêu', 'Thầy Cô chủ nhiệm', 'Cô giáo mầm non']
    },
    sinhnhat: {
      title: 'Happy Birthday', wish: 'Tuổi mới thật nhiều niềm vui và sức khỏe', tag: 'Sinh nhật vui vẻ',
      titles: ['Happy Birthday', 'Chúc Mừng Sinh Nhật', 'Tuổi Mới Rực Rỡ', 'Sinh Nhật Vui Vẻ'],
      wishes: ['Tuổi mới thật nhiều niềm vui và sức khỏe', 'Chúc mọi điều ước đều thành sự thật', 'Luôn cười thật tươi và thật hạnh phúc nhé', 'Một tuổi mới bình an, thành công'],
      tos: ['Bạn thân', 'Mẹ yêu', 'Bố yêu', 'Con yêu', 'Người thương']
    },
    totnghiep: {
      title: 'Chúc Mừng Tốt Nghiệp', wish: 'Hành trang mới, ước mơ mới, thành công mới', tag: 'Lễ tốt nghiệp',
      titles: ['Chúc Mừng Tốt Nghiệp', 'Congratulations', 'Tân Cử Nhân', 'Hành Trình Mới'],
      wishes: ['Hành trang mới, ước mơ mới, thành công mới', 'Tự hào về bạn hôm nay và mãi sau', 'Chúc bạn vững bước trên con đường đã chọn', 'Những năm tháng tuyệt vời sẽ mãi trong tim'],
      tos: ['Bạn thân', 'Con yêu', 'Em gái', 'Anh trai']
    },
    trungthu: {
      title: 'Trung Thu Vui Vẻ', wish: 'Trăng tròn, nhà đủ đầy, cả nhà sum vầy', tag: 'Rằm tháng Tám',
      titles: ['Trung Thu Vui Vẻ', 'Trung Thu Đoàn Viên', 'Rằm Tháng Tám', 'Vui Tết Trung Thu'],
      wishes: ['Trăng tròn, nhà đủ đầy, cả nhà sum vầy', 'Chúc bé một mùa trăng thật nhiều niềm vui', 'Trung thu ấm áp bên gia đình', 'Trăng sáng, lòng vui, vạn sự như ý'],
      tos: ['Gia đình mình', 'Bé yêu', 'Ông Bà kính yêu', 'Bạn thân']
    },
    khaigiang: {
      title: 'Chào Năm Học Mới', wish: 'Chăm ngoan, học giỏi, thật nhiều niềm vui', tag: 'Năm học mới',
      titles: ['Chào Năm Học Mới', 'Ngày Khai Trường', 'Back To School', 'Năm Học Mới Vui Vẻ'],
      wishes: ['Chăm ngoan, học giỏi, thật nhiều niềm vui', 'Chúc con một năm học thật nhiều điều mới', 'Bạn bè mới, ước mơ mới', 'Chúc thầy cô một năm học thành công'],
      tos: ['Con yêu', 'Bé yêu', 'Thầy Cô', 'Cả lớp']
    }
  };

  // Bản tiếng Anh (trang /en/greeting-card-maker.html)
  var OCCASIONS_EN = {
    tet: {
      title: 'Happy Lunar New Year', wish: 'Wishing you peace and prosperity', tag: 'Year of the Goat 2027',
      titles: ['Happy Lunar New Year', 'Happy Tết', 'Chúc Mừng Năm Mới', 'Peace & Prosperity', 'Year of the Goat'],
      wishes: ['Wishing you peace and prosperity', 'Good health and every wish come true', 'May fortune flow your way', 'A peaceful year and a warm home', 'Love and good health to you, Mom and Dad']
    },
    noel: {
      title: 'Merry Christmas', wish: 'Peace and joy this Christmas', tag: 'Christmas 2026',
      titles: ['Merry Christmas', 'Happy Holidays', 'Season’s Greetings', 'Giáng Sinh An Lành'],
      wishes: ['Peace and joy this Christmas', 'A warm Christmas with the people you love', 'Wishing you a season full of happiness', 'All the best for the year ahead']
    },
    valentine: {
      title: 'Happy Valentine', wish: 'Thank you for always being there', tag: 'Valentine’s Day 14.02',
      titles: ['Happy Valentine', 'Be My Valentine', 'Forever Together', 'I Love You'],
      wishes: ['Thank you for always being there', 'Here’s to many more seasons of love', 'Every day with you feels like Valentine’s', 'Love you more each day']
    },
    p83: {
      title: 'Happy Women’s Day', wish: 'Stay beautiful, happy and full of energy', tag: 'Women’s Day 8.3',
      titles: ['Happy Women’s Day', 'To My Dear Mom', 'For Amazing Women', 'Mừng Ngày 8/3'],
      wishes: ['Stay beautiful, happy and full of energy', 'Thank you, Mom, for all your love', 'May you always bloom like flowers', 'A day full of flowers and joy']
    },
    p2010: {
      title: 'Happy 20/10', wish: 'Wishing you beauty, happiness and success', tag: 'Vietnamese Women’s Day 20.10',
      titles: ['Happy 20/10', 'To a Wonderful Woman', 'To My Dear Mom', 'Mừng Ngày 20/10'],
      wishes: ['Wishing you beauty, happiness and success', 'Thank you, Mom, for holding our family together', 'Forever young, forever radiant', 'A day full of flowers and love']
    },
    p2011: {
      title: 'Thank You, Teacher', wish: 'Wishing you good health, happiness and endless passion', tag: 'Vietnamese Teachers’ Day 20.11',
      titles: ['Thank You, Teacher', 'Happy Teachers’ Day', 'With Gratitude', 'Tri Ân Thầy Cô'],
      wishes: ['Wishing you good health, happiness and endless passion', 'Thank you for guiding us', 'May every wish of yours come true', 'We’ll always remember your lessons']
    },
    sinhnhat: {
      title: 'Happy Birthday', wish: 'Lots of joy and good health in the year ahead', tag: 'Happy Birthday',
      titles: ['Happy Birthday', 'Make a Wish', 'Cheers to You', 'Chúc Mừng Sinh Nhật'],
      wishes: ['Lots of joy and good health in the year ahead', 'May all your wishes come true', 'Keep smiling and stay happy', 'A peaceful, successful new year of life']
    },
    totnghiep: {
      title: 'Congratulations', wish: 'New dreams, new journeys, new success', tag: 'Class of 2027',
      titles: ['Congratulations', 'Happy Graduation', 'Proud of You', 'A New Journey'],
      wishes: ['New dreams, new journeys, new success', 'So proud of you today and always', 'Go confidently on the path you chose', 'These wonderful years will stay in our hearts']
    },
    trungthu: {
      title: 'Happy Mid-Autumn', wish: 'A full moon and a full home, together', tag: 'Mid-Autumn Festival',
      titles: ['Happy Mid-Autumn', 'Mid-Autumn Reunion', 'Full Moon Wishes', 'Trung Thu Vui Vẻ'],
      wishes: ['A full moon and a full home, together', 'A joyful moon festival, little one', 'A warm Mid-Autumn with family', 'Bright moon, happy heart']
    },
    khaigiang: {
      title: 'Back To School', wish: 'Study well, play well, have lots of fun', tag: 'New school year',
      titles: ['Back To School', 'First Day of School', 'Hello New School Year', 'Chào Năm Học Mới'],
      wishes: ['Study well, play well, have lots of fun', 'A school year full of new discoveries', 'New friends, new dreams', 'Wishing teachers a great school year']
    }
  };
  var TOS_EN = {
    tet: ['Mom and Dad', 'Grandma and Grandpa', 'My teacher', 'Our family'],
    noel: ['My best friend', 'My love', 'Our family', 'My colleagues'],
    valentine: ['My love', 'My darling', 'My wife', 'My husband'],
    p83: ['Mom', 'My wife', 'My colleagues', 'My teacher'],
    p2010: ['Mom', 'My wife', 'Grandma', 'My colleagues'],
    p2011: ['My teacher', 'Our homeroom teacher', 'My kindergarten teacher', 'Dear teachers'],
    sinhnhat: ['My best friend', 'Mom', 'Dad', 'My sweetheart', 'My love'],
    totnghiep: ['My best friend', 'My son', 'My daughter', 'My brother'],
    trungthu: ['Our family', 'My little one', 'Grandma and Grandpa', 'My best friend'],
    khaigiang: ['My son', 'My daughter', 'Dear teachers', 'Our class']
  };
  if (EN) Object.keys(OCCASIONS_EN).forEach(function (k) {
    var o = OCCASIONS_EN[k]; o.tos = TOS_EN[k]; o.cd = OCCASIONS[k].cd; OCCASIONS[k] = o;
  });
  var NAMES_EN = {
    'do-son': 'Vermilion', 'sv-do-hoa-van': 'Golden clouds', 'tet-mai-vang': 'Yellow apricot', 'sv-mai-dao': 'Apricot & peach', 'dao-hong': 'Peach blossom',
    'tet-li-xi': 'Red envelope', 'phao-hoa': 'Fireworks', 'sv-tet-phao-xuan': 'Spring firecrackers', 'sv-tet-den-long': 'Spring lanterns', 'sv-tet-ngoc-bich': 'Jade',
    'sv-tet-trong-dong': 'Bronze drum', 'den-long': 'Night lanterns', 'tet-giay-do': 'Red calligraphy',
    'sv-noel-do': 'Christmas red', 'gs-cay-thong': 'Christmas tree', 'gs-tuyet': 'Snowflakes', 'sv-noel-thong-xanh': 'Evergreen', 'sv-noel-tuyet-dem': 'Snowy night',
    'sv-noel-ruy-bang': 'Red ribbon', 'sv-noel-chuong-vang': 'Golden bells',
    'sv-trai-tim': 'Hearts', 'val-hoa-hong': 'Roses', 'val-trai-tim': 'Red hearts',
    'sv-tulip': 'Pastel tulips', 'p83-tulip': 'Tulips', 'p83-no-hong': 'Pink bow', 'p2010-hoa-hong': 'Red roses', 'p2010-lavender': 'Lavender', 'sv-hong-kem': 'Cream roses',
    'sv-sach-hoa': 'Books & flowers', 'ng-hoa-cuc': 'Daisies', 'ng-bang-den': 'Chalkboard',
    'sv-bong-bay': 'Balloons', 'sn-banh-kem': 'Birthday cake', 'sn-confetti': 'Confetti',
    'sv-nguyet-que': 'Laurel', 'tn-mu-tot-nghiep': 'Graduation cap', 'tn-phuong-do': 'Flame tree',
    'sv-trang-thu': 'Autumn moon', 'tt-trang-ram': 'Full moon', 'tt-den-ong-sao': 'Star lantern',
    'kg-bong-bay': 'Blue balloons', 'kg-but-chi': 'Pencils', 'sv-sao-dem': 'Starry night', 'sv-kem-vang': 'Cream & gold'
  };

  // Bảng màu chữ: dark (nền tối, mặc định) và các bảng cho nền sáng
  var PAL = {
    dark: { title: '#fff3d6', wish: '#f2c45a', small: 'rgba(255,243,214,.92)', pill: 'rgba(25,6,6,.55)', pillText: '#fff3d6', wm: 'rgba(255,248,231,.85)', shadow: true },
    red: { title: '#8e0e22', wish: '#b0122f', small: '#6d1020', pill: 'rgba(142,14,34,.9)', pillText: '#fff3d6', wm: 'rgba(110,16,32,.85)' },
    pink: { title: '#a3123d', wish: '#d23c63', small: '#7e2b42', pill: '#c2185b', pillText: '#fff', wm: 'rgba(140,30,60,.85)' },
    violet: { title: '#5a3ea6', wish: '#d6457a', small: '#4a4170', pill: '#7c5cd6', pillText: '#fff', wm: 'rgba(80,60,140,.85)' },
    brown: { title: '#6b3f1f', wish: '#a2471f', small: '#5a4632', pill: '#8a5a2b', pillText: '#fff8ec', wm: 'rgba(100,70,40,.85)' },
    gold: { title: '#7a5a1e', wish: '#a23a2a', small: '#5e4a2a', pill: '#8b6a26', pillText: '#fff8ec', wm: 'rgba(110,80,30,.85)' },
    green: { title: '#fff3d6', wish: '#f6d77a', small: 'rgba(255,243,214,.9)', pill: 'rgba(10,30,20,.55)', pillText: '#fff3d6', wm: 'rgba(255,248,231,.85)', shadow: true }
  };

  // occ: các dịp dùng mẫu này ('*' = mọi dịp). glow: phủ quầng sáng giữa (nền sáng có họa tiết chạy qua giữa)
  var TEMPLATES = [
    { id: 'do-son', name: 'Đỏ son', occ: ['tet'] },
    { id: 'sv-do-hoa-van', name: 'Mây vàng', occ: ['tet'], svg: true },
    { id: 'tet-mai-vang', name: 'Mai vàng', occ: ['tet'] },
    { id: 'sv-mai-dao', name: 'Mai đào', occ: ['tet'], svg: true, pal: 'red' },
    { id: 'dao-hong', name: 'Đào hồng', occ: ['tet'], pal: 'red', glow: true },
    { id: 'tet-li-xi', name: 'Lì xì đỏ', occ: ['tet'] },
    { id: 'phao-hoa', name: 'Pháo hoa', occ: ['tet'] },
    { id: 'sv-tet-phao-xuan', name: 'Pháo xuân', occ: ['tet'], svg: true, pal: 'red' },
    { id: 'sv-tet-den-long', name: 'Đèn lồng xuân', occ: ['tet'], svg: true },
    { id: 'sv-tet-ngoc-bich', name: 'Ngọc bích', occ: ['tet'], svg: true, pal: 'green' },
    { id: 'sv-tet-trong-dong', name: 'Trống đồng', occ: ['tet'], svg: true },
    { id: 'den-long', name: 'Đèn lồng đêm', occ: ['tet'], vip: true, thumb: 'thiep/den-long.webp' },
    { id: 'tet-giay-do', name: 'Giấy đỏ thư pháp', occ: ['tet'], vip: true, thumb: 'thiep/tet-giay-do.webp' },

    { id: 'sv-noel-do', name: 'Noel đỏ', occ: ['noel'], svg: true },
    { id: 'gs-cay-thong', name: 'Cây thông', occ: ['noel'] },
    { id: 'gs-tuyet', name: 'Bông tuyết', occ: ['noel'] },
    { id: 'sv-noel-thong-xanh', name: 'Thông xanh', occ: ['noel'], svg: true, pal: 'green' },
    { id: 'sv-noel-tuyet-dem', name: 'Đêm tuyết', occ: ['noel'], svg: true },
    { id: 'sv-noel-ruy-bang', name: 'Ruy băng đỏ', occ: ['noel'], svg: true, pal: 'red' },
    { id: 'sv-noel-chuong-vang', name: 'Chuông vàng', occ: ['noel'], svg: true },

    { id: 'sv-trai-tim', name: 'Trái tim', occ: ['valentine'], svg: true, pal: 'pink' },
    { id: 'val-hoa-hong', name: 'Hoa hồng', occ: ['valentine'] },
    { id: 'val-trai-tim', name: 'Tim đỏ', occ: ['valentine'] },

    { id: 'sv-tulip', name: 'Tulip pastel', occ: ['p83', 'p2010'], svg: true, pal: 'pink' },
    { id: 'p83-tulip', name: 'Tulip', occ: ['p83'] },
    { id: 'p83-no-hong', name: 'Nơ hồng', occ: ['p83'] },
    { id: 'p2010-hoa-hong', name: 'Hồng đỏ', occ: ['p2010'] },
    { id: 'p2010-lavender', name: 'Oải hương', occ: ['p2010'] },
    { id: 'sv-hong-kem', name: 'Hồng kem', occ: ['p83', 'p2010', 'valentine', 'sinhnhat'], svg: true, pal: 'pink' },

    { id: 'sv-sach-hoa', name: 'Sách và hoa', occ: ['p2011', 'khaigiang'], svg: true, pal: 'brown' },
    { id: 'ng-hoa-cuc', name: 'Hoa cúc', occ: ['p2011'], pal: 'green' },
    { id: 'ng-bang-den', name: 'Bảng đen', occ: ['p2011'], pal: 'green' },

    { id: 'sv-bong-bay', name: 'Bóng bay', occ: ['sinhnhat', 'khaigiang'], svg: true, pal: 'violet' },
    { id: 'sn-banh-kem', name: 'Bánh kem', occ: ['sinhnhat'] },
    { id: 'sn-confetti', name: 'Confetti', occ: ['sinhnhat'] },

    { id: 'sv-nguyet-que', name: 'Nguyệt quế', occ: ['totnghiep'], svg: true, pal: 'gold' },
    { id: 'tn-mu-tot-nghiep', name: 'Mũ cử nhân', occ: ['totnghiep'] },
    { id: 'tn-phuong-do', name: 'Phượng đỏ', occ: ['totnghiep'] },

    { id: 'sv-trang-thu', name: 'Trăng thu', occ: ['trungthu'], svg: true },
    { id: 'tt-trang-ram', name: 'Trăng rằm', occ: ['trungthu'] },
    { id: 'tt-den-ong-sao', name: 'Đèn ông sao', occ: ['trungthu'] },

    { id: 'kg-bong-bay', name: 'Bóng bay xanh', occ: ['khaigiang'] },
    { id: 'kg-but-chi', name: 'Bút chì', occ: ['khaigiang'] },

    { id: 'sv-sao-dem', name: 'Sao đêm', occ: ['noel', 'sinhnhat', 'totnghiep', 'tet'], svg: true },
    { id: 'sv-kem-vang', name: 'Kem viền vàng', occ: ['*'], svg: true, pal: 'red' }
  ];

  if (EN) TEMPLATES.forEach(function (t) { if (NAMES_EN[t.id]) t.name = NAMES_EN[t.id]; });

  var canvas = $('#card'), form = $('#maker-form');
  if (!canvas || !form || !canvas.getContext) return;
  var ctx = canvas.getContext('2d');
  var f = {
    title: $('#f-title'), wish: $('#f-wish'), cdOn: $('#f-cd-on'), cdL: $('#f-cd-l'), cdR: $('#f-cd-r'),
    to: $('#f-to'), from: $('#f-from'), tag: $('#f-tag')
  };
  var state = { occ: 'tet', tpl: 'do-son', font: 'Dancing Script' };

  function findTpl(id) { for (var i = 0; i < TEMPLATES.length; i++) if (TEMPLATES[i].id === id) return TEMPLATES[i]; return null; }
  function tplsFor(occ) { return TEMPLATES.filter(function (t) { return t.occ.indexOf(occ) > -1 || t.occ[0] === '*'; }); }
  function bgSrc(t) { return IMG + 'mau/' + t.id + (t.svg ? '.svg' : '.webp'); }
  function pal(t) { return PAL[t.pal || 'dark']; }

  // ====== Lưới mẫu ======
  var grid = $('#tpl-grid');
  function buildGrid() {
    grid.innerHTML = '';
    tplsFor(state.occ).forEach(function (t) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'tpl' + (t.vip ? ' is-vip' : '');
      b.setAttribute('data-tpl', t.id);
      b.setAttribute('aria-pressed', t.id === state.tpl ? 'true' : 'false');
      b.setAttribute('aria-label', (EN ? (t.vip ? 'VIP template in the app: ' : 'Template ') : (t.vip ? 'Mẫu VIP trong app: ' : 'Mẫu ')) + t.name);
      b.innerHTML = '<img src="' + (t.thumb ? IMG + t.thumb : bgSrc(t)) + '" alt="" width="120" height="150"' + (t.vip ? ' loading="lazy"' : '') + ' decoding="async">' +
        '<span>' + t.name + '</span>' + (t.vip ? '<i class="tag vip">VIP</i>' : '');
      grid.appendChild(b);
    });
  }
  grid.addEventListener('click', function (e) {
    var b = e.target.closest('.tpl');
    if (!b) return;
    var t = findTpl(b.getAttribute('data-tpl'));
    if (t.vip) {
      T.track('card_vip_click', { template: t.id });
      sheet.open(EN
        ? { mode: 'vip', kicker: 'VIP template', title: '“' + t.name + '” is in the app', hint: 'This and many more premium card templates are in the TuKA app, free to download.', img: IMG + t.thumb, later: 'Pick a free template', template: t.id, kind: 'greeting' }
        : { mode: 'vip', kicker: 'Mẫu VIP', title: 'Mẫu “' + t.name + '” có trong app', hint: 'Mẫu này và nhiều mẫu thiệp cao cấp khác có trong app TuKA, miễn phí tải về.', img: IMG + t.thumb, later: 'Chọn mẫu miễn phí', template: t.id, kind: 'greeting' });
      return;
    }
    selectTpl(t.id, true);
  });

  function selectTpl(id, byUser) {
    var t = findTpl(id);
    if (!t || t.vip) return;
    state.tpl = id;
    $$('.tpl', grid).forEach(function (el) { el.setAttribute('aria-pressed', el.getAttribute('data-tpl') === id ? 'true' : 'false'); });
    if (byUser) T.track('card_template', { template: id, occasion: state.occ });
    onChange();
  }

  // ====== Dịp lễ ======
  var occBar = $('.occ-bar');
  function selectOcc(key, byUser) {
    var prev = OCCASIONS[state.occ], next = OCCASIONS[key];
    if (!next) return;
    if (byUser && key !== state.occ) {
      ['title', 'wish', 'tag'].forEach(function (k) { if (!f[k].value.trim() || f[k].value === prev[k]) f[k].value = next[k]; });
      if (prev.tos.indexOf(f.to.value) > -1) f.to.value = '';
    }
    state.occ = key;
    $$('button[data-occ]', occBar).forEach(function (b) { b.setAttribute('aria-checked', b.getAttribute('data-occ') === key ? 'true' : 'false'); });
    var on = $('button[aria-checked="true"]', occBar);
    if (on) occBar.scrollLeft = on.offsetLeft - (occBar.clientWidth - on.offsetWidth) / 2 - occBar.offsetLeft;
    T.fillChips($('.chips[data-for="f-title"]'), next.titles);
    T.fillChips($('.chips[data-for="f-wish"]'), next.wishes);
    T.fillChips($('.chips[data-for="f-to"]'), next.tos);
    // Câu đối chỉ có ở thiệp Tết
    $('#t-cd').hidden = !next.cd;
    if (!next.cd && $('#t-cd').getAttribute('aria-selected') === 'true') tabs.show($('#t-loi'));
    var list = tplsFor(key);
    if (!list.some(function (t) { return t.id === state.tpl && !t.vip; })) state.tpl = list[0].id;
    buildGrid();
    if (byUser) { T.track('card_occasion', { occasion: key }); selectTpl(state.tpl, false); }
  }
  occBar.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-occ]');
    if (b) selectOcc(b.getAttribute('data-occ'), true);
  });

  // ====== Ô nhập ======
  var tabs = T.setupTabs(form);
  T.setupChips(form);
  $('#cd-list').addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    f.cdL.value = b.getAttribute('data-l');
    f.cdR.value = b.getAttribute('data-r');
    f.cdOn.checked = true;
    onChange();
  });
  $$('input[name="font"]', form).forEach(function (r) {
    r.addEventListener('change', function () { if (r.checked) { state.font = r.value; onChange(); } });
  });
  form.addEventListener('input', onChange);
  form.addEventListener('change', function (e) { if (e.target === f.cdOn) onChange(); });

  var store = T.draft(EN ? 'tuka_card_en_v1' : 'tuka_card_v2'), saveT;
  function onChange() {
    form.classList.toggle('cd-off', !f.cdOn.checked);
    T.syncChips(form);
    $$('#cd-list button').forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-l') === f.cdL.value && b.getAttribute('data-r') === f.cdR.value ? 'true' : 'false');
    });
    render();
    clearTimeout(saveT);
    saveT = setTimeout(function () {
      var d = { occ: state.occ, tpl: state.tpl, font: state.font };
      Object.keys(f).forEach(function (k) { d[k] = f[k].type === 'checkbox' ? f[k].checked : f[k].value; });
      store.save(d);
    }, 400);
  }

  // ====== Vẽ ======
  function drawScroll(x, y, w, h, text) {
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 8;
    var g = ctx.createLinearGradient(x, y, x + w, y);
    g.addColorStop(0, '#9e0f26'); g.addColorStop(.5, '#b8142e'); g.addColorStop(1, '#8a0d21');
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h);
    ctx.restore();
    ctx.strokeStyle = '#e8b931'; ctx.lineWidth = 3;
    T.roundRect(ctx, x + 12, y + 14, w - 24, h - 28, 8); ctx.stroke();
    var rod = ctx.createLinearGradient(0, 0, 0, 16);
    rod.addColorStop(0, '#f6d77a'); rod.addColorStop(1, '#a8781c');
    [y - 10, y + h - 6].forEach(function (ry) {
      ctx.save(); ctx.translate(0, ry); ctx.fillStyle = rod;
      T.roundRect(ctx, x - 14, 0, w + 28, 16, 8); ctx.fill(); ctx.restore();
    });
    var words = text.split(/\s+/).filter(Boolean);
    if (!words.length) return;
    var innerW = w - 44, innerH = h - 70, size = Math.min(70, innerH / (words.length * 1.16));
    ctx.font = T.fontSpec('Pattaya', size);
    var widest = Math.max.apply(null, words.map(function (wd) { return ctx.measureText(wd).width; }));
    if (widest > innerW) { size = size * innerW / widest; ctx.font = T.fontSpec('Pattaya', size); }
    var lh = size * 1.16, top = y + h / 2 - (words.length * lh) / 2 + lh / 2;
    ctx.fillStyle = '#f7cf62'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    words.forEach(function (wd, i) { ctx.fillText(wd, x + w / 2, top + i * lh); });
  }

  function values() {
    var to = f.to.value.trim(), from = f.from.value.trim();
    if (to && !/^(gửi|kính gửi|dear|to)\s/i.test(to)) to = (EN ? 'To ' : 'Gửi ') + to;
    return {
      title: f.title.value.trim(), wish: f.wish.value.trim(), to: to, from: from ? '— ' + from + ' —' : '',
      tag: f.tag.value.trim(), cdOn: OCCASIONS[state.occ].cd && f.cdOn.checked, cdL: f.cdL.value.trim(), cdR: f.cdR.value.trim()
    };
  }

  var pending = false, drawSeq = 0;
  function render() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(function () { pending = false; draw(); });
  }
  function draw() {
    var seq = ++drawSeq, v = values(), t = findTpl(state.tpl);
    var fonts = [
      [T.fontSpec(state.font, 100), v.title || 'A'],
      [T.fontSpec('Charm', 60), (v.wish + v.to + v.from) || 'A'],
      [T.fontSpec('Pattaya', 60), (v.cdL + v.cdR) || 'A'],
      [T.fontSpec('Quicksand', 34), (v.tag + 'tuka.vn').toUpperCase()]
    ];
    Promise.all([T.loadImage(bgSrc(t)), T.ensureFonts(fonts)]).then(function (r) {
      if (seq !== drawSeq) return;
      paint(r[0], t, v);
      canvas.parentNode.classList.add('ready');
    });
  }

  function paint(bg, t, v) {
    var p = pal(t);
    ctx.clearRect(0, 0, W, H);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    if (bg) ctx.drawImage(bg, 0, 0, W, H); else { ctx.fillStyle = '#7f0c1f'; ctx.fillRect(0, 0, W, H); }

    if (t.glow) {
      var glow = ctx.createRadialGradient(W / 2, 640, 40, W / 2, 640, 520);
      glow.addColorStop(0, 'rgba(255,250,244,.82)'); glow.addColorStop(.6, 'rgba(255,250,244,.55)'); glow.addColorStop(1, 'rgba(255,250,244,0)');
      ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);
    }

    var cd = v.cdOn && (v.cdL || v.cdR);
    if (cd) {
      var sw = 196, sy = 380, sh = 600;
      if (v.cdL) drawScroll(26, sy, sw, sh, v.cdL);
      if (v.cdR) drawScroll(W - 26 - sw, sy, sw, sh, v.cdR);
    }
    var maxW = cd ? 560 : (t.svg ? 800 : 860);

    // Khối chữ giữa thiệp: Gửi … / Tiêu đề / Lời chúc / Ký tên
    var parts = [], a;
    if (v.to) { a = T.fit(ctx, v.to, 'Charm', maxW, 1, 48, 30); parts.push({ fam: 'Charm', a: a, lh: 1.25, color: p.small, gap: 26 }); }
    if (v.title) { a = T.fit(ctx, v.title, state.font, maxW, 2, cd ? 118 : 132, 54); parts.push({ fam: state.font, a: a, lh: 1.14, color: p.title, gap: 30, big: true }); }
    if (v.wish) { a = T.fit(ctx, v.wish, 'Charm', maxW, 3, 62, 34); parts.push({ fam: 'Charm', a: a, lh: 1.3, color: p.wish, gap: 30 }); }
    if (v.from) { a = T.fit(ctx, v.from, 'Charm', maxW, 1, 46, 28); parts.push({ fam: 'Charm', a: a, lh: 1.25, color: p.small, gap: 0 }); }

    var total = 0;
    parts.forEach(function (q, i) { total += q.a.lines.length * q.a.size * q.lh + (i < parts.length - 1 ? q.gap : 0); });
    var y = Math.max(170, 640 - total / 2);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    parts.forEach(function (q) {
      ctx.font = T.fontSpec(q.fam, q.a.size);
      ctx.fillStyle = q.color;
      ctx.save();
      if (p.shadow) { ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = q.big ? 26 : 16; ctx.shadowOffsetY = 3; }
      q.a.lines.forEach(function (l) { var lh = q.a.size * q.lh; ctx.fillText(l, W / 2, y + lh / 2); y += lh; });
      ctx.restore();
      y += q.gap;
    });

    if (v.tag) {
      var txt = v.tag.toUpperCase();
      ctx.font = T.fontSpec('Quicksand', 34);
      var tw = T.spacedWidth(ctx, txt, 6), pw = tw + 96, ph = 78;
      ctx.fillStyle = p.pill;
      T.roundRect(ctx, (W - pw) / 2, 1200 - ph / 2, pw, ph, ph / 2); ctx.fill();
      ctx.fillStyle = p.pillText;
      T.spacedText(ctx, txt, W / 2, 1201, 6);
    }

    ctx.textAlign = 'right';
    // Thiệp 1080px hiển thị ~2,4 lần nhỏ hơn: +5px trên canvas ≈ +2px trên màn hình
    ctx.font = T.fontSpec('Quicksand', 31);
    ctx.fillStyle = p.wm;
    ctx.save();
    if (p.shadow) { ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 6; ctx.shadowOffsetY = 1; }
    ctx.fillText('tuka.vn', W - 30, H - 30);
    ctx.restore();
  }

  // ====== Lưu / gửi + hộp gợi ý ======
  var sheet = T.setupSheet($('#app-sheet'));
  var COPY = EN ? {
    saved: ['Card saved', 'Your card is ready!', 'The image has been downloaded. If you can’t find it, press and hold the image to save it.'],
    hold: ['Almost done', 'Press and hold to save', 'Press and hold the card image, then choose “Save image”.'],
    shared: ['Card sent', 'They’re going to love it!', 'Send to someone else? Change the recipient’s name and tap Send again.']
  } : {
    saved: ['Đã lưu thiệp', 'Thiệp của bạn đã sẵn sàng!', 'Ảnh đã được tải về máy. Nếu chưa thấy, nhấn giữ vào ảnh để lưu.'],
    hold: ['Sắp xong rồi', 'Nhấn giữ ảnh để lưu', 'Nhấn giữ vào ảnh thiệp rồi chọn “Lưu ảnh” để lưu vào máy.'],
    shared: ['Đã gửi thiệp', 'Người nhận sẽ thích lắm!', 'Gửi thêm cho người khác? Đổi tên người nhận rồi bấm Gửi lần nữa.']
  };
  T.setupExport({
    canvas: canvas, save: $('#btn-save'), share: $('#btn-share'), kind: 'greeting',
    template: function () { return state.tpl; },
    fileName: function () { return 'thiep-' + state.occ + '-' + state.tpl + '-tuka.jpg'; },
    shareTitle: EN ? 'Greeting card' : 'Thiệp chúc mừng', shareText: EN ? 'Card made at tuka.vn' : 'Thiệp tạo tại tuka.vn',
    done: function (mode, url) {
      var c = COPY[mode];
      sheet.open({ mode: mode, kicker: c[0], title: c[1], hint: c[2], img: url, template: state.tpl, kind: 'greeting' });
    }
  });
  T.setupLayout($('#tao-thiep'), $('.maker-preview'));

  // ====== Khởi động ======
  var d = store.load();
  if (d) {
    Object.keys(f).forEach(function (k) { if (k in d) { if (f[k].type === 'checkbox') f[k].checked = !!d[k]; else f[k].value = d[k]; } });
    if (d.font) state.font = d.font;
    if (OCCASIONS[d.occ]) state.occ = d.occ;
    if (findTpl(d.tpl) && !findTpl(d.tpl).vip) state.tpl = d.tpl;
  }
  $$('input[name="font"]', form).forEach(function (r) { r.checked = r.value === state.font; });
  selectOcc(state.occ, false);
  // ?dip=valentine hoặc ?mau=sv-tulip từ trang khác
  var qOcc = (location.search.match(/[?&]dip=([\w-]+)/) || [])[1];
  var qTpl = (location.search.match(/[?&]mau=([\w-]+)/) || [])[1];
  var qt = qTpl && findTpl(qTpl);
  if (!qOcc && qt && qt.occ[0] !== '*' && qt.occ.indexOf(state.occ) < 0) qOcc = qt.occ[0];
  if (qOcc && OCCASIONS[qOcc]) selectOcc(qOcc, true);
  if (qt && !qt.vip && tplsFor(state.occ).indexOf(qt) > -1) selectTpl(qTpl, true);
  else selectTpl(state.tpl, false);
})();
