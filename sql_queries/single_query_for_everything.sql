select b.id, b.title, b.description, b.published, b.photo, b.isbn,
           a.name as author, g.name as genre,
           br.date_read,
           round(avg(r.rating), 2) as rating,
           count(r.rating)::int as total_ratings
    from books b
    join authors a on a.id = b.author_id
    join genres g on g.id = b.genre_id
    left join books_read br on br.book_id = b.id and br.user_id = 1
    left join ratings r on r.book_id = b.id
    group by b.id, a.name, g.name, br.date_read