//execute db queries related to authors
import { query } from "../config/db.js";

//get all genres from db
export const getGenres = async () => {
  const { rows: genres } = await query(`select * from genres order by id asc`);

  return genres;
};

//add a genre
export const addGenre = async (genre_name, genre_description) => {
  await query(`insert into genres (name, description) values ($1, $2)`, [genre_name.trim(), genre_description.trim()]);
};

