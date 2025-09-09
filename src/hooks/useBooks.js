import { useState, useEffect } from 'react';
import { bookService } from '../apiService';

export const useBooks = () => {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch books from API
  const fetchBooks = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await bookService.getAllBooks();
      setBooks(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Add new book
  const addBook = async (bookData) => {
    try {
      const newBook = await bookService.createBook(bookData);
      setBooks(prevBooks => [newBook, ...prevBooks]);
      return { success: true, book: newBook };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  // Update existing book
  const updateBook = async (id, bookData) => {
    try {
      const updatedBook = await bookService.updateBook(id, bookData);
      setBooks(prevBooks => 
        prevBooks.map(book => book.id === id ? updatedBook : book)
      );
      return { success: true, book: updatedBook };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  // Delete book
  const deleteBook = async (id) => {
    try {
      await bookService.deleteBook(id);
      setBooks(prevBooks => prevBooks.filter(book => book.id !== id));
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };


  useEffect(() => {
    fetchBooks();
  }, []);

  return {
    books,
    loading,
    error,
    fetchBooks,
    addBook,
    updateBook,
    deleteBook,
  };
};