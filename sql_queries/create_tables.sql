create table genres (
	id serial primary key,
	name text not null unique,
	description text,
	created_at timestamp default now()
);
create table users (
	id serial primary key,
	name text,
	email text unique,
	password text,
	created_at timestamp default now()
);
create table authors (
	id serial primary key,
	name text not null,
	photo text,
	created_at timestamp default now()
);
create table books (
	id serial primary key,
	title text not null,
	description text ,
	published date, 
	photo text,
	ISBN text unique,
	author_id integer not null references authors(id),
	genre_id integer  not null references genres(id),
	created_at timestamp default now()
);
create table books_read (
	id serial primary key,
	date_read date not null,
	book_id integer references books(id) on delete cascade not null,
	user_id integer references users(id) on delete cascade not null,
	constraint user_reads_book_once unique (book_id, user_id)
);
create table feedbacks (
	id serial primary key,
	feedback text not null,
	book_id integer references books(id) on delete cascade not null,
	user_id integer references users(id) on delete cascade not null,
	constraint user_gives_book_feedback_once unique(book_id, user_id),
	created_at timestamp default now()
);
create table ratings (
	id serial primary key,
	rating integer not null check (rating between 1 and 5),
	book_id integer references books(id) on delete cascade not null,
	user_id integer references users(id) on delete cascade not null,
	constraint user_rates_book_once unique (book_id, user_id),
	created_at timestamp default now()
);

create index on books (author_id);
create index on books (genre_id);
create index on feedbacks (user_id);
create index on ratings (user_id);
create index on books_read (user_id);

















