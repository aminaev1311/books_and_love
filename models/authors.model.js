//execute db queries related to authors
import { query } from "../config/db.js";

//get all authors from db
export const getAuthors = async () => {
  const { rows: authors } = await query(`select * from authors order by id asc`);

  return authors;
};

//add an author
export const addAuthor = async (author_name, author_info, olid) => {
  await query(`insert into authors (name, author_info, olid) values ($1, $2, $3)`, [author_name.trim(), author_info, olid]);
};

