//execute db queries related to books
import { query } from "../config/db.js";

//get all books from db
export const getAllBooks = async () => {
  let result = await query(`select b.id, b.title, b.description, b.published, b.photo, b.isbn, a.name as author, g.name as genre
    from books b
    join authors a
    on b.author_id = a.id
    join genres g
    on g.id = b.genre_id
    order by b.title asc`);

  return result?.rows;
}

//get books read by a specific user
export const getBooksReadByUserId = async (user_id) => {
  let result = await query(`select b.id, b.title, b.description, b.published, b.photo, b.isbn, a.name as author, g.name as genre, br.date_read as date_read
      from books b
      join authors a
      on b.author_id = a.id
      join genres g
      on g.id = b.genre_id
      join books_read br
      on br.book_id = b.id
      where br.user_id = $1
      order by b.title asc`, [user_id]);

  return result?.rows;
}

//get books ratings
export const getBooksRatings = async () => {
  let result = await query(`select b.id, b.title, ROUND(AVG(r.rating),2) AS rating, COUNT(r.rating) AS total_ratings
    from books b
    left join ratings r
    on r.book_id = b.id
    group by b.id
    order by rating nulls last`);

  return result?.rows;
}

//add a book to db
export const addBook = async (title, description, published, ISBN, photo, author_id, genre_id) => {
  await query(`insert into books (title, description, published, ISBN, photo, author_id, genre_id) values ($1, $2, $3, $4, $5, $6, $7)`, [title, description, published, ISBN, photo, +author_id, +genre_id]);
};

//get a book to edit by id
export const getBookToEditById = async (id) => {
  const result = await query(`select b.id, b.title, b.description, b.published, b.photo, b.isbn, a.name as author, a.id as author_id, g.name as genre, g.id as genre_id
  from books b
  join authors a
  on a.id = b.author_id
  join genres g
  on b.genre_id = g.id
  where b.id = $1`, [+id]);

  return result?.rows[0];
};

export const deleteBook = async (id) => {
  await query(`delete from books where id = $1`, [+id]);
};

