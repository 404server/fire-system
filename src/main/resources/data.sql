
INSERT INTO station (id, name, address)
SELECT * FROM (VALUES
  (1, 'ПЧ-1', 'ул. Толе би 101'),
  (2, 'ПЧ-2', 'пр. Абая 52'),
  (3, 'ПЧ-3', 'ул. Жибек жолы 30'),
  (4, 'ПЧ-4', 'пр. Райымбека 210'),
  (5, 'ПЧ-5', 'ул. Сатпаева 90'),
  (6, 'ПЧ-6', 'пр. Аль-Фараби 77'),
  (7, 'ПЧ-7', 'ул. Розыбакиева 181'),
  (8, 'ПЧ-8', 'мкр. Аксай-4, 12'),
  (9, 'ПЧ-9', 'ул. Момышулы 15'),
  (10, 'ПЧ-10', 'пр. Суюнбая 400')
) AS v(id, name, address)
WHERE NOT EXISTS (SELECT 1 FROM app_user);

INSERT INTO truck (id, plate_number, model, water_capacity)
SELECT * FROM (VALUES
  (1, '101 AAA 02', 'АЦ-40 КамАЗ-43253', 4000),
  (2, '102 AAA 02', 'АЦ-40 КамАЗ-43253', 4000),
  (3, '103 AAA 02', 'АЦ-6,0 Урал-5557', 6000),
  (4, '104 AAA 02', 'АЦ-3,2 ЗИЛ-433112', 3200),
  (5, '105 AAA 02', 'АЛ-30 КамАЗ (лестница)', 0),
  (6, '106 AAA 02', 'АЦ-40 КамАЗ-43253', 4000),
  (7, '107 AAA 02', 'АЦ-8,0 КамАЗ-65115', 8000),
  (8, '108 AAA 02', 'АЦ-3,2 ГАЗ-33086', 3200),
  (9, '109 AAA 02', 'АЦ-6,0 Урал-5557', 6000),
  (10, '110 AAA 02', 'АЦ-40 КамАЗ-43253', 4000),
  (11, '111 AAA 02', 'АЦ-3,2 ГАЗ-33086 (резерв)', 3200),
  (12, '112 AAA 02', 'АЦ-40 КамАЗ-43253 (резерв)', 4000)
) AS v(id, plate_number, model, water_capacity)
WHERE NOT EXISTS (SELECT 1 FROM app_user);

INSERT INTO brigade (id, name, crew_size, station_id, truck_id)
SELECT * FROM (VALUES
  (1, 'Расчёт 1', 6, 1, 1),
  (2, 'Расчёт 2', 5, 1, 2),
  (3, 'Расчёт 1', 6, 2, 3),
  (4, 'Расчёт 2', 4, 2, 4),
  (5, 'Расчёт 1', 3, 3, 5),
  (6, 'Расчёт 1', 6, 4, 6),
  (7, 'Расчёт 1', 7, 5, 7),
  (8, 'Расчёт 1', 5, 6, 8),
  (9, 'Расчёт 1', 6, 7, 9),
  (10, 'Расчёт 1', 6, 8, 10),
  (11, 'Расчёт 1', 5, 9, NULL),
  (12, 'Расчёт 1', 5, 10, NULL)
) AS v(id, name, crew_size, station_id, truck_id)
WHERE NOT EXISTS (SELECT 1 FROM app_user);

INSERT INTO fire_call (id, address, caller_phone, description, status, created_at)
SELECT * FROM (VALUES
  (1, 'ул. Абая 10, кв. 25', '+7 777 123 45 67', 'Горит проводка на кухне, сильный дым', 'CLOSED', now() - interval '3 days'),
  (2, 'ТРЦ Mega, парковка', '+7 701 555 11 22', 'Возгорание автомобиля', 'CLOSED', now() - interval '2 days'),
  (3, 'мкр. Аксай-3, д. 7', '+7 705 222 33 44', 'Пожар на балконе 5 этажа', 'CLOSED', now() - interval '2 days'),
  (4, 'ул. Жандосова 58', '+7 747 100 20 30', 'Горит мусор во дворе', 'CLOSED', now() - interval '1 day'),
  (5, 'Склад, ул. Бекмаханова 93', '+7 702 909 80 70', 'Крупный пожар на складе, есть угроза соседним зданиям', 'ON_SCENE', now() - interval '5 hours'),
  (6, 'пр. Достык 180', '+7 777 444 55 66', 'Запах гари в подъезде', 'ON_SCENE', now() - interval '3 hours'),
  (7, 'ул. Розыбакиева 247', '+7 708 321 65 98', 'Задымление в офисе, люди эвакуированы', 'DISPATCHED', now() - interval '2 hours'),
  (8, 'мкр. Самал-2, д. 33', '+7 771 777 00 11', 'Горит трансформаторная будка', 'DISPATCHED', now() - interval '90 minutes'),
  (9, 'ул. Сейфуллина 500', '+7 700 600 50 40', 'Пожар в частном доме', 'DISPATCHED', now() - interval '1 hour'),
  (10, 'пр. Райымбека 348', '+7 776 135 79 24', 'Горит сухая трава вдоль дороги', 'NEW', now() - interval '20 minutes'),
  (11, 'ул. Тимирязева 42', '+7 705 864 20 13', 'Дым из окна квартиры, никто не открывает', 'NEW', now() - interval '10 minutes'),
  (12, 'ул. Шевченко 85', NULL, 'Сработала пожарная сигнализация в школе', 'NEW', now() - interval '2 minutes')
) AS v(id, address, caller_phone, description, status, created_at)
WHERE NOT EXISTS (SELECT 1 FROM app_user);

INSERT INTO call_brigade (call_id, brigade_id)
SELECT * FROM (VALUES
  (1, 1), (2, 6), (3, 10), (3, 5), (4, 3),
  (5, 1), (5, 2), (5, 7),
  (6, 8), (7, 9), (7, 5), (8, 4), (9, 11), (9, 3)
) AS v(call_id, brigade_id)
WHERE NOT EXISTS (SELECT 1 FROM app_user);

INSERT INTO app_user (id, username, password, role)
SELECT * FROM (VALUES
  (1, 'admin', '$2y$10$JpRw9J85luPX4/D5eSS8v.YTP9eN7PaBmlKWOoLj1b/vPwHzkXWze', 'ADMIN'),
  (2, 'chief', '$2y$10$JpRw9J85luPX4/D5eSS8v.YTP9eN7PaBmlKWOoLj1b/vPwHzkXWze', 'ADMIN'),
  (3, 'dispatcher', '$2y$10$JpRw9J85luPX4/D5eSS8v.YTP9eN7PaBmlKWOoLj1b/vPwHzkXWze', 'DISPATCHER'),
  (4, 'aigerim', '$2y$10$JpRw9J85luPX4/D5eSS8v.YTP9eN7PaBmlKWOoLj1b/vPwHzkXWze', 'DISPATCHER'),
  (5, 'nurlan', '$2y$10$JpRw9J85luPX4/D5eSS8v.YTP9eN7PaBmlKWOoLj1b/vPwHzkXWze', 'DISPATCHER'),
  (6, 'dana', '$2y$10$JpRw9J85luPX4/D5eSS8v.YTP9eN7PaBmlKWOoLj1b/vPwHzkXWze', 'DISPATCHER'),
  (7, 'arman', '$2y$10$JpRw9J85luPX4/D5eSS8v.YTP9eN7PaBmlKWOoLj1b/vPwHzkXWze', 'DISPATCHER'),
  (8, 'aliya', '$2y$10$JpRw9J85luPX4/D5eSS8v.YTP9eN7PaBmlKWOoLj1b/vPwHzkXWze', 'DISPATCHER'),
  (9, 'timur', '$2y$10$JpRw9J85luPX4/D5eSS8v.YTP9eN7PaBmlKWOoLj1b/vPwHzkXWze', 'DISPATCHER'),
  (10, 'saule', '$2y$10$JpRw9J85luPX4/D5eSS8v.YTP9eN7PaBmlKWOoLj1b/vPwHzkXWze', 'DISPATCHER')
) AS v(id, username, password, role)
WHERE NOT EXISTS (SELECT 1 FROM app_user);

SELECT setval(pg_get_serial_sequence('station', 'id'), (SELECT MAX(id) FROM station));
SELECT setval(pg_get_serial_sequence('truck', 'id'), (SELECT MAX(id) FROM truck));
SELECT setval(pg_get_serial_sequence('brigade', 'id'), (SELECT MAX(id) FROM brigade));
SELECT setval(pg_get_serial_sequence('fire_call', 'id'), (SELECT MAX(id) FROM fire_call));
SELECT setval(pg_get_serial_sequence('app_user', 'id'), (SELECT MAX(id) FROM app_user));
