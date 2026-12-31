/*
# Tạo các bảng dữ liệu cho website yến sào Yến Minh Nhiên

1. Các bảng mới
- `products`: sản phẩm yến sào (tên, mô tả, giá, giá khuyến mãi, hình ảnh, danh mục người lớn / trẻ em)
- `promotions`: các chương trình khuyến mãi (tiêu đề, mô tả, phần trăm giảm, ngày bắt đầu / kết thúc, hình ảnh)
- `posts`: bài viết giới thiệu / chia sẻ về yến (tiêu đề, nội dung, hình ảnh)
- `chat_messages`: lưu hội thoại của khách với trợ lý AI
2. Chi tiết cột
- `products`: id, name, description, price (numeric), sale_price, image_url, category (adult / child), created_at
- `promotions`: id, title, description, discount_percent, image_url, start_date, end_date, active, created_at
- `posts`: id, title, content, image_url, created_at
- `chat_messages`: id, role (user / assistant), content, created_at
3. Bảo mật (RLS + Grants)
- Bật RLS trên cả 4 bảng.
- Ứng dụng không có đăng nhập (quản trị truy cập trực tiếp từ giao diện), nên mọi policy đều `TO anon, authenticated` và dữ liệu là công khai có chủ ý.
- SELECT cho tất cả mọi người để hiển thị trang bán hàng.
- INSERT / UPDATE / DELETE cho anon + authenticated để chủ shop thêm, sửa, xóa sản phẩm, khuyến mãi, bài viết.
- Chat: mọi người INSERT tin nhắn và SELECT lịch sử hội thoại.
- GRANT tương ứng cho `anon` và `authenticated` trên cả 4 bảng.
4. Ghi chú
- Không dùng bảng người dùng tùy chỉnh, không có cột user_id (ứng dụng một người dùng, không đăng nhập).
- Dữ liệu mẫu (seed) được thêm ngay sau khi tạo bảng để trang có nội dung ban đầu.
*/

CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text NOT NULL DEFAULT '',
  price numeric(12, 0) NOT NULL DEFAULT 0,
  sale_price numeric(12, 0),
  image_url text NOT NULL DEFAULT '',
  category text NOT NULL DEFAULT 'adult' CHECK (category IN ('adult', 'child')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS promotions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  discount_percent integer,
  image_url text NOT NULL DEFAULT '',
  start_date date,
  end_date date,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  content text NOT NULL DEFAULT '',
  image_url text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS chat_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  role text NOT NULL CHECK (role IN ('user', 'assistant')),
  content text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE promotions ENABLE ROW LEVEL SECURITY;
ALTER TABLE posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_messages ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON products, promotions, posts, chat_messages TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON products, promotions, posts TO anon, authenticated;
GRANT INSERT, SELECT ON chat_messages TO anon, authenticated;

DROP POLICY IF EXISTS "Public read products" ON products;
CREATE POLICY "Public read products" ON products FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public insert products" ON products;
CREATE POLICY "Public insert products" ON products FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Public update products" ON products;
CREATE POLICY "Public update products" ON products FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Public delete products" ON products;
CREATE POLICY "Public delete products" ON products FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public read promotions" ON promotions;
CREATE POLICY "Public read promotions" ON promotions FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public insert promotions" ON promotions;
CREATE POLICY "Public insert promotions" ON promotions FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Public update promotions" ON promotions;
CREATE POLICY "Public update promotions" ON promotions FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Public delete promotions" ON promotions;
CREATE POLICY "Public delete promotions" ON promotions FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public read posts" ON posts;
CREATE POLICY "Public read posts" ON posts FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public insert posts" ON posts;
CREATE POLICY "Public insert posts" ON posts FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Public update posts" ON posts;
CREATE POLICY "Public update posts" ON posts FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Public delete posts" ON posts;
CREATE POLICY "Public delete posts" ON posts FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public read chat" ON chat_messages;
CREATE POLICY "Public read chat" ON chat_messages FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public insert chat" ON chat_messages;
CREATE POLICY "Public insert chat" ON chat_messages FOR INSERT TO anon, authenticated WITH CHECK (true);

-- Seed dữ liệu mẫu
INSERT INTO products (name, description, price, sale_price, image_url, category) VALUES
('Yến tinh chế chuẩn 100%', 'Yến tinh chế nguyên chất 100%, hàm lượng dinh dưỡng cao, thích hợp cho người lớn, người sau ốm dậy, bận rộn. Hộp 70ml.', 380000, 340000, '', 'adult'),
('Yến chưng đường phèn', 'Yến chưng đường phèn truyền thống, vị thanh mát, dễ dùng hàng ngày cho cả gia đình. Hộp 70ml.', 350000, NULL, '', 'adult'),
('Yến chưng hạt chia', 'Yến chưng kết hợp hạt chia giàu omega-3, tốt cho tim mạch và hệ tiêu hóa. Hộp 70ml.', 365000, 330000, '', 'adult'),
('Yến chưng đông trùng hạ thảo', 'Bổ dưỡng vượt trội với đông trùng hạ thảo, hỗ trợ sức đề kháng và phục hồi năng lượng. Hộp 70ml.', 480000, NULL, '', 'adult'),
('Yến chưng vị trái cây cho bé', 'Yến chưng vị trái cây tự nhiên, hương vị dễ thương phù hợp với trẻ em trên 1 tuổi. Hộp 70ml.', 250000, 225000, '', 'child'),
('Yến chưng sữa cho bé', 'Yến chưng sữa bầu bổ sung canxi và dưỡng chất, giúp bé ăn ngon, ngủ tốt. Hộp 70ml.', 260000, NULL, '', 'child');

INSERT INTO promotions (title, description, discount_percent, image_url, start_date, end_date, active) VALUES
('Khui công suất - Giảm 10% toàn bộ đơn hàng', 'Áp dụng cho mọi sản phẩm yến tinh chế và yến chưng, dù đơn hàng nhỏ nhất. Nhanh tay kẻo lỡ!', 10, '', '2026-12-01', '2027-01-31', true),
('Mua 5 tặng 1 cho dòng yến trẻ em', 'Khi mua trọn bộ 5 hộp yến chưng vị trái cây hoặc sữa, tặng ngay 1 hộp cùng loại cho bé yêu.', NULL, '', '2026-12-15', '2027-02-15', true),
('Freeship nội thành Quảng Ngãi', 'Miễn phí giao hàng cho đơn từ 500.000đ trong bán kính 10km quanh trung tâm thành phố.', NULL, '', '2026-12-01', '2027-06-30', true);

INSERT INTO posts (title, content, image_url) VALUES
('Cách nhận biết yến sào thật và yến giả', 'Yến thật có mùi tanh nhẹ như mùi lòng trắng trứng, sợi yến không đều nhau và khi chưng nở lên thì giữ nguyên dạng sợi. Yến giả thường có mùi hương liệu nồng, sợi quá đều và khi ngâm nước sẽ nhão nhanh. Hãy always kiểm tra kỹ nguồn gốc trước khi mua!', 'https://images.pexels.com/photos/1435735/pexels-photo-1435735.jpeg'),
('Công dụng tuyệt vời của yến sào với sức khỏe', 'Yến sào chứa 18 loại axit amin thiết yếu cùng hàm lượng protein cao giúp tăng sức đề kháng, tái tạo tế bào, hỗ trợ hệ hô hấp và lưu thông máu. Đặc biệt tốt cho phụ nữ sau sinh, người lớn tuổi và trẻ em còi cọc.', 'https://images.pexels.com/photos/1435735/pexels-photo-1435735.jpeg'),
('Hướng dẫn chưng yến đúng cách để giữ trọn dinh dưỡng', 'Chưng yến bằng chpap cách thủy 20-25 phút, không chưng quá lâu vì sẽ làm mất dưỡng chất. Có thể thêm đường phèn, táo đỏ, hạt sen sau khi yến đã nở. Để yến nguội rồi bảo quản ngăn mát, dùng hết trong 5-7 ngày.', 'https://images.pexels.com/photos/1435735/pexels-photo-1435735.jpeg');