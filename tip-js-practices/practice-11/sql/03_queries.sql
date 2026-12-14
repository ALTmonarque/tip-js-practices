-- Каждый запрос завершается ; и содержит явный ORDER BY. Данные не изменяются.

-- Q1: все задачи с названием категории.
SELECT t.id, t.title, t.completed, t.priority, t.category_id, c.name AS category_name
FROM public.tasks t
JOIN public.categories c ON c.id = t.category_id
ORDER BY t.id;

-- Q2: невыполненные задачи высокого приоритета в категории 2.
SELECT t.id, t.title, t.priority, t.category_id
FROM public.tasks t
WHERE NOT t.completed AND t.priority = 'high' AND t.category_id = 2
ORDER BY t.id;

-- Q3: название содержит ПРОВЕР без учёта регистра.
SELECT t.id, t.title
FROM public.tasks t
WHERE t.title ILIKE '%ПРОВЕР%'
ORDER BY t.id;

-- Q4: число задач в каждой категории, включая пустые.
SELECT c.id AS category_id, c.name, count(t.id) AS task_count
FROM public.categories c
LEFT JOIN public.tasks t ON t.category_id = c.id
GROUP BY c.id, c.name
ORDER BY c.id;

-- Q5: выполненные и невыполненные задачи по категориям.
SELECT c.id AS category_id, c.name,
       count(t.id) FILTER (WHERE t.completed) AS done_count,
       count(t.id) FILTER (WHERE NOT t.completed) AS open_count
FROM public.categories c
LEFT JOIN public.tasks t ON t.category_id = c.id
GROUP BY c.id, c.name
ORDER BY c.id;

-- Q6: категории, у которых не менее 4 задач.
SELECT c.id AS category_id, c.name, count(t.id) AS task_count
FROM public.categories c
JOIN public.tasks t ON t.category_id = c.id
GROUP BY c.id, c.name
HAVING count(t.id) >= 4
ORDER BY c.id;

-- Q7: задача id 4 с именами полей API.
SELECT t.id, t.title, t.completed, t.priority, t.category_id AS "categoryId"
FROM public.tasks t
WHERE t.id = 4
ORDER BY t.id;

-- Q8 (КР4, задание 2): все невыполненные задачи высокого приоритета, по порядку создания.
-- Колонки даты создания в схеме нет; id задаётся identity-последовательностью
-- и растёт по мере создания, поэтому ORDER BY id = порядок создания.
SELECT t.id, t.title, t.completed, t.priority, t.category_id
FROM public.tasks t
WHERE NOT t.completed AND t.priority = 'high'
ORDER BY t.id;
