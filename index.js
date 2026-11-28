import express from "express";
import morgan from "morgan";
import bodyParser from "body-parser";
import { query } from "./config/db.js";
import { getAllBooks, getBooksReadByUserId, getBooksRatings, addBook, getBookToEditById, deleteBook } from "./models/books.model.js";
import { getAuthors, addAuthor } from "./models/authors.model.js";
import { getGenres, addGenre } from "./models/genres.model.js";
import axios from "axios";

const port = 4000;
const app = new express();

app.use(morgan('dev'));
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public'));

let current_user_id = null;
let current_user = null;

const getBooks = async () => {
  let books = await getAllBooks();

  let books_read = await getBooksReadByUserId(current_user_id);

  books.forEach(book => {
    let book_read = books_read.find(b_read => b_read.id == book.id);
    book.date_read = book_read?.date_read;
  });

  console.log('books to display ', books);
  books = [...books_read.sort((a, b) => new Date(b.date_read) - new Date(a.date_read)), ...books.filter(b => b.date_read == undefined)];

  let books_ratings = await getBooksRatings();

  console.log(books_ratings);

  books = books.map(book => {
    let found_book = books_ratings.find(b => b.id == book.id);
    if (found_book) {
      book.rating = found_book.rating;
      book.total_ratings = +found_book.total_ratings;
    } else {
      book.rating = null;
      book.total_ratings = 0;
    }
    return book;
  });

  console.log('books', books);

  books.sort((a, b) => b.rating - a.rating);
  return books;
};

app.get('/', async (req, res) => {
  console.log('current user id', current_user_id);

  res.render('index.ejs', {
    books: await getBooks(),
    user: current_user,
  });
});

app.get('/add_book', async (req, res) => {
  res.render('add_book.ejs', {
    authors: await getAuthors(),
    genres: await getGenres(),
  });
});

app.post('/add_book', async (req, res) => {
  let { title, description, published, ISBN, photo, author_id, genre_id } = req?.body;

  title = title ? title.trim() : null;
  description = description ? description.trim() : null;

  // if (!description) {
  //   description = null;
  // } else {
  //   description = description.trim();
  // }
  if (!published) {
    published = null;
  }
  if (!ISBN) {
    ISBN = null;
  } else {
    ISBN = ISBN.trim();
  }
  if (!photo) {
    photo = null;
  } else {
    photo = photo.trim();
  }
  if (!author_id) {
    author_id = null;
  }
  if (!genre_id) {
    genre_id = null;
  }

  // Insert the book into the database if all required fields are provided
  if (title && author_id && genre_id) {
    await addBook(title, description, published, ISBN, photo, author_id, genre_id);
  } else {
    res.status(400).redirect('/');
  }

  res.redirect('/');
});

app.post('/sort_by_rating', async (req, res) => {
  const { sort_by_rating } = req?.body;

  let books = await getBooks();

  if (sort_by_rating == "descending") {
    books.sort((a, b) => b.rating - a.rating);
  } else if (sort_by_rating == "ascending") {
    books.sort((a, b) => a.rating - b.rating);
  }
  res.render('index.ejs', {
    books,
    user: current_user,
  });
});

app.post('/sort_by_date', async (req, res) => {
  const { sort_by_date } = req?.body;
  console.log(req?.body);

  let books = await getBooks();
  let books_read = await getBooksReadByUserId(current_user_id);

  if (sort_by_date == "new_to_old") {
    books_read.sort((a, b) => new Date(b.date_read) - new Date(a.date_read));
  } else if (sort_by_date == "old_to_new") {
    books_read.sort((a, b) => new Date(a.date_read) - new Date(b.date_read));
  }

  books = [...books_read, ...books.filter(b => b.date_read == undefined)];

  res.render('index.ejs', {
    books,
    user: current_user,
  });

  // renderBooksForUser(req, res, books, current_user);
});

app.post('/search', async (req, res) => {
  let { query, reset } = req?.body;
  let result = null;

  let books = await getBooks();

  if (!reset) {
    if (query.trim()) {
      //if search, render only the filtered books
      result = books.filter(book => book.title.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()));;
    } else {
      //if the query is empty
      result = books;
    }
  }
  if (reset) {
    //if reset, show all the books
    result = books;
  }

  res.render('index.ejs', {
    books: result,
    user: current_user,
  });
});

app.post('/edit_button', async (req, res) => {
  res.render('edit_book.ejs', {
    book: await getBookToEditById(req?.body?.id),
    authors: await getAuthors(),
    genres: await getGenres(),
  });
});

app.post('/edit_book', async (req, res) => {
  console.log('req.body:', req?.body);
  let { id, title, description, published, isbn, photo, author_id, genre_id } = req?.body;

  id = +id;
  title = title ? title.trim() : null;
  description = description ? description.trim() : null;
  published = published ? published?.trim() : null;
  isbn = isbn ? isbn?.trim() : null;
  photo = photo ? photo?.trim() : null;
  author_id = +author_id;
  genre_id = +genre_id;

  // if (!title) {
  //   title = null;
  // }
  // if (!description) {
  //   description = null;
  // }
  // if (!published) {
  //   published = null;
  // }
  // if (!isbn) {
  //   isbn = null;
  // }
  // if (!photo) {
  //   photo = null;
  // }
  // if (!author_id) {
  //   author_id = null;
  // }
  // if (!genre_id) {
  //   genre_id = null;
  // }

  console.log('sent to db', { id, title, description, published, isbn, photo, author_id, genre_id });

  if (title && author_id && genre_id) {
    await query(`update books
      set title = $1, description = $2, published = $3, isbn = $4, photo = $5, author_id = $6, genre_id = $7
      where id = $8`, [title, description, published !== 'null' || published === '' ? published : null, isbn !== 'null' || isbn === '' ? isbn : null, photo !== 'null' || photo === '' ? photo : null, author_id, genre_id, id]);
  }

  res.redirect('/');
});

app.post('/delete', async (req, res) => {
  await deleteBook(+req?.body?.id);
  res.redirect('/');
});

app.get('/genres', async (req, res) => {
  res.render('genres.ejs', {
    genres: await getGenres(),
  });
});

app.post('/add_genre', async (req, res) => {
  const { genre, description } = req?.body;

  if (genre.trim() != 0) {
    await addGenre(req?.body?.genre, req?.body?.description);
  }
  res.redirect('/genres');
});

app.get('/authors', async (req, res) => {
  res.render('authors.ejs', {
    authors: await getAuthors(),
  });
});

app.post('/add_author', async (req, res) => {
  const { author, olid } = req?.body;
  let author_info = null;

  if (olid) {
    try {
      let result = await axios.get(`https://openlibrary.org/authors/${olid}.json`);
      author_info = result.data.bio.value;
    } catch (e) {
      console.error(e);
    }
  }

  if (author.trim() != 0) {
    await addAuthor(author, author_info, olid);
  }
  res.redirect('/authors');
});

app.get('/users', async (req, res) => {
  const result = await query('select * from users order by name asc');

  res.render('users.ejs', {
    users: result?.rows,
  });
});

app.post('/add_user', async (req, res) => {
  console.log(req?.body);
  const { user, email, password } = req?.body;

  if (user.trim() != 0) {
    await query(`insert into users (name, email, password) values ($1, $2, $3)`, [user.trim().toLocaleLowerCase(), email.trim().toLocaleLowerCase(), password.trim().toLocaleLowerCase()]);
  }

  res.redirect('/users');
});

app.get('/login', (req, res) => {
  res.render('login.ejs');
});

app.post('/login', async (req, res) => {

  const { email, password } = req?.body;

  let result = await query(`select * from users where email = $1`, [email]);

  let user = result.rows[0];
  let user_password = user.password.trim();
  current_user_id = user.id;
  current_user = user;

  console.log('user from db', user);
  console.log('current_user_id', current_user_id);

  if (password == user_password) {
    res.redirect('/');
  } else {
    res.redirect('/login');
  }
});

app.post('/add_rating_feedback_button', async (req, res) => {
  let book = { title: req?.body?.title, author: req?.body?.author, id: req?.body?.id };

  res.render('add_rating_feedback.ejs', {
    book,
  });
});

app.post('/add_rating_feedback', async (req, res) => {
  console.log(req?.body);

  let { book_id, rating, feedback, date_read } = req?.body;

  book_id = +book_id;
  rating = +rating;
  feedback = feedback?.trim();

  console.log('current_user_id', current_user_id);
  console.log([book_id, current_user_id, feedback]);
  console.log([book_id, current_user_id, rating]);

  if (!feedback) {
    //feedback is empty - insert only rating and date_read
    feedback = null;
    try {
      await query(`insert into books_read (date_read, book_id, user_id) values ($1, $2, $3)`, [date_read, book_id, current_user_id]);

      await query(`insert into ratings (book_id, user_id, rating) values ($1, $2, $3)`, [book_id, current_user_id, rating]);
    } catch (e) {
      res.send(e);
      console.error(e);
    }
  } else {
    //feedback is not empty - insert rating and feedback and date_read
    try {
      await query(`insert into books_read (date_read, book_id, user_id) values ($1, $2, $3)`, [date_read, book_id, current_user_id]);

      await query(`insert into ratings (book_id, user_id, rating) values ($1, $2, $3)`, [book_id, current_user_id, rating]);
      await query(`insert into feedbacks (book_id, user_id, feedback) values ($1, $2, $3)`, [book_id, current_user_id, feedback]);
    } catch (e) {
      res.send(e);
      console.error(e);
    }
  }

  res.redirect('/');
});

app.get('/test', (req, res) => {
  res.render('test.ejs');
});

app.listen(port, () => {
  console.log(`Server stared. To log in http://localhost:${port}/login`);
});