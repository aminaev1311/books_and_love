select b.id, b.title, b.description, b.published, b.photo, b.isbn, a.name as author, g.name as genre
from books b
join authors a
on a.id = b.author_id
join genres g
on b.genre_id = g.id
where b.id = 8
