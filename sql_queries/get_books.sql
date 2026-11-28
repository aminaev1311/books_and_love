select b.id, b.title, b.description, b.published, b.photo, b.isbn, a.name as author, g.name as genre
from books b
join authors a
on b.author_id = a.id
join genres g
on g.id = b.genre_id
