-- A small published deck of original messages for local Supabase environments.
insert into public.loc_fortunes (slug, name, verse, action, published) values
  ('hoa-khai', 'Hoa khai kiến phúc', 'Hoa xuân nở rộ bên thềm / Tâm an, trí sáng, ấm êm tháng ngày.', 'Hỏi thăm một người bạn lâu ngày chưa gặp.', true),
  ('ben-moi', 'Thuyền qua bến mới', 'Gió đưa con nước qua cầu / Lòng bền tay lái, đường sâu hóa gần.', 'Chia một việc lớn thành ba việc nhỏ và làm bước đầu.', true),
  ('den-hien', 'Đèn sáng bên hiên', 'Một đèn soi ấm hiên nhà / Một lời tử tế đi xa dặm dài.', 'Dành một lời cảm ơn cụ thể cho người đã giúp bạn.', true),
  ('mai-vang', 'Mai vàng báo xuân', 'Cành mai hé nụ vàng tươi / Việc hôm nay nhỏ, niềm vui dần đầy.', 'Dành mười phút cho một thói quen bạn muốn giữ.', true),
  ('sen-nang', 'Sen đợi nắng lên', 'Nước êm ôm lấy cánh hồng / Từ từ một sớm sen bồng nắng lên.', 'Dành một khoảng nghỉ cho mình hôm nay.', true),
  ('bep-hong', 'Bếp hồng sum họp', 'Nếp thơm qua một đêm dài / Bếp hồng đợi bước chân ai trở về.', 'Hẹn một bữa cơm với người bạn muốn gặp.', true)
on conflict (slug) do nothing;

