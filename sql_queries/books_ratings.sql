select b.id, b.title, ROUND(AVG(r.rating),2) AS average_rating, COUNT(r.rating) AS total_ratings
from books b
left join ratings r
on r.book_id = b.id
group by b.id
order by average_rating nulls last


