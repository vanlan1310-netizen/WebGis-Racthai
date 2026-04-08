-- 1. Xóa database cũ nếu đã tồn tại (tránh trùng dữ liệu)
DROP DATABASE IF EXISTS webgis_rac_thai;

-- 2. Tạo database mới
CREATE DATABASE webgis_rac_thai
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE webgis_rac_thai;

-- 3. Tạo bảng
CREATE TABLE collection_points (
  id INT AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(20) NOT NULL UNIQUE,
  name VARCHAR(255) NOT NULL,
  address VARCHAR(500) NOT NULL,
  collect_time VARCHAR(100) NOT NULL,
  lat DECIMAL(10,7) NOT NULL,
  lng DECIMAL(10,7) NOT NULL,
  note VARCHAR(500) NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 4. Thêm dữ liệu mẫu
INSERT INTO collection_points (code, name, address, collect_time, lat, lng, note)
VALUES
('TB01', 'Điểm thu gom TB01', '707 TL43, Tam Bình, Thủ Đức, TP.HCM', '18:00 - 19:00', 10.8722191, 106.7324149, NULL),
('TB02', 'Điểm thu gom TB02', '934 TL43, Bình Chiểu, Thủ Đức, TP.HCM', '19:00 - 20:00', 10.8826762, 106.7296344, NULL),
('TB03', 'Điểm thu gom TB03', '472 TL43, Tam Bình, Thủ Đức, TP.HCM', '17:30 - 18:30', 10.8721553, 106.7330000, NULL);

-- 5. Kiểm tra lại
SELECT * FROM collection_points;