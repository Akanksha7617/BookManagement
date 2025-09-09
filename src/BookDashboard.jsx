import React, { useState, useEffect } from 'react';
import { Book, Plus, Loader, AlertTriangle, CheckCircle, X, AlertCircle } from 'lucide-react';
import { bookService } from './Services/apiService';
import Pagination from "./components/Pagination";
import BookCard from "./components/BookCard";
import SearchAndFilters from "./components/SearchAndFilters";
import BookTable from "./components/BookTable";
import { Modal, Form, Input, Select, InputNumber, Button, Spin } from "antd";
import { useForm } from 'react-hook-form';
import { Controller } from 'react-hook-form';
import './App.css';

const { Option } = Select;

// Fixed Position Toast Component
const Toast = ({ message, type, isVisible, onClose }) => {
  useEffect(() => {
    if (isVisible) {
      const timer = setTimeout(() => {
        onClose();
      }, 4000); // Auto-close after 4 seconds

      return () => clearTimeout(timer);
    }
  }, [isVisible, onClose]);

  if (!isVisible) return null;

  const getToastStyles = () => {
    const baseStyles = "flex items-center gap-3 px-6 py-4 rounded-lg shadow-2xl border max-w-sm w-auto transition-all duration-300 transform";
    
    switch (type) {
      case 'success':
        return `${baseStyles} bg-green-50 text-green-800 border-green-200`;
      case 'error':
        return `${baseStyles} bg-red-50 text-red-800 border-red-200`;
      case 'warning':
        return `${baseStyles} bg-yellow-50 text-yellow-800 border-yellow-200`;
      default:
        return `${baseStyles} bg-blue-50 text-blue-800 border-blue-200`;
    }
  };

  const getIcon = () => {
    switch (type) {
      case 'success':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'error':
        return <AlertCircle className="w-5 h-5 text-red-600" />;
      case 'warning':
        return <AlertTriangle className="w-5 h-5 text-yellow-600" />;
      default:
        return <AlertCircle className="w-5 h-5 text-blue-600" />;
    }
  };

  return (
    // Fixed position container that stays in viewport
    <div className="fixed top-4 right-4 z-50 animate-slide-in">
      <div className={getToastStyles()}>
        {getIcon()}
        <span className="flex-1 text-sm font-medium">{message}</span>
        <button
          onClick={onClose}
          className="ml-2 p-1 hover:bg-black/5 rounded-full transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

// Removed unused ToastContainer - using single Toast component instead

const BookDashboard = () => {
  // State management
  const [books, setBooks] = useState([]);
  const [filteredBooks, setFilteredBooks] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBook, setEditingBook] = useState(null);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [bookToDelete, setBookToDelete] = useState(null);
  const [isMobileView, setIsMobileView] = useState(false);
  const [sortField, setSortField] = useState('');
  const [sortDirection, setSortDirection] = useState('asc');

  // Loading states
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);

  // Toast state
  const [toast, setToast] = useState({
    message: '',
    type: 'info',
    isVisible: false
  });

  const booksPerPage = 10;

  // Toast function
  const showToast = (message, type = 'info') => {
    setToast({
      message,
      type,
      isVisible: true
    });
  };

  const hideToast = () => {
    setToast(prev => ({ ...prev, isVisible: false }));
  };

  // Check for mobile view
  useEffect(() => {
    const checkMobileView = () => {
      setIsMobileView(window.innerWidth < 768);
    };

    checkMobileView();
    window.addEventListener('resize', checkMobileView);
    return () => window.removeEventListener('resize', checkMobileView);
  }, []);

  // Load books on component mount
  useEffect(() => {
    loadBooks();
  }, []);

  // Load books from API
  const loadBooks = async () => {
    try {
      setIsLoading(true);
      const booksData = await bookService.getAllBooks();
      setBooks(booksData);
      setFilteredBooks(booksData);
    } catch (error) {
      showToast('Failed to load books. Please try again.', 'error');
      // Fallback to empty array if API fails
      setBooks([]);
      setFilteredBooks([]);
    } finally {
      setIsLoading(false);
    }
  };

  // Filter and sort books
  useEffect(() => {
    let filtered = [...books];

    // Search by title or author only
    if (searchTerm) {
      filtered = filtered.filter(book =>
        book.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        book.author.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filter by genre (dropdown)
    if (selectedGenre) {
      filtered = filtered.filter(book => book.genre === selectedGenre);
    }

    // Filter by status (dropdown)
    if (selectedStatus) {
      filtered = filtered.filter(book => book.status === selectedStatus);
    }

    // Apply sorting if specified
    if (sortField) {
      filtered.sort((a, b) => {
        let aVal = a[sortField];
        let bVal = b[sortField];

        if (typeof aVal === 'string') {
          aVal = aVal.toLowerCase();
          bVal = bVal.toLowerCase();
        }

        return sortDirection === 'asc'
          ? aVal < bVal ? -1 : aVal > bVal ? 1 : 0
          : aVal > bVal ? -1 : aVal < bVal ? 1 : 0;
      });
    }

    setFilteredBooks(filtered);
    setCurrentPage(1);
  }, [books, searchTerm, selectedGenre, selectedStatus, sortField, sortDirection]);

  const handleAddBook = () => {
    setEditingBook(null);
    reset({
      title: '',
      author: '',
      genre: '',
      year: new Date().getFullYear(),
      status: 'Available'
    });
    setIsModalOpen(true);
  };

  const handleEditBook = (book) => {
    setEditingBook(book);
    reset({
      title: book.title,
      author: book.author,
      genre: book.genre,
      year: book.publishedYear || book.year,
      status: book.status
    });
    setIsModalOpen(true);
  };

  // react-hook-form
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    setValue
  } = useForm({
    defaultValues: {
      title: '',
      author: '',
      genre: '',
      year: new Date().getFullYear(),
      status: 'Available'
    }
  });

  const handleDeleteBook = (book) => {
    setBookToDelete(book);
    setIsConfirmModalOpen(true);
  };

  const confirmDelete = async () => {
    try {
      setIsDeleting(true);
      await bookService.deleteBook(bookToDelete.id);
      setBooks(prevBooks => prevBooks.filter(book => book.id !== bookToDelete.id));
      setIsConfirmModalOpen(false);
      setBookToDelete(null);
      showToast('Book deleted successfully!', 'success');
    } catch (error) {
      showToast('Failed to delete book. Please try again.', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const genres = [...new Set(books.map(book => book.genre))].sort();
  const statuses = ['Available', 'Issued'];

  const totalPages = Math.ceil(filteredBooks.length / booksPerPage);
  const startIndex = (currentPage - 1) * booksPerPage;
  const endIndex = Math.min(startIndex + booksPerPage, filteredBooks.length);
  const paginatedBooks = filteredBooks.slice(startIndex, startIndex + booksPerPage);

  // Submit form
  const handleFormSubmit = async (data) => {
    try {
      const bookData = {
        ...data,
        publishedYear: data.year,
      };

      if (editingBook) {
        const updatedBook = await bookService.updateBook(editingBook.id, bookData);
        setBooks(prevBooks =>
          prevBooks.map(book =>
            book.id === editingBook.id ? { ...book, ...updatedBook } : book
          )
        );
        showToast('Book updated successfully!', 'success');
      } else {
        const newBook = await bookService.createBook(bookData);
        setBooks(prevBooks => [...prevBooks, newBook]);
        showToast('Book added successfully!', 'success');
      }
      setIsModalOpen(false);
    } catch (error) {
      showToast(
        editingBook ? 'Failed to update book. Please try again.' : 'Failed to add book. Please try again.',
        'error'
      );
    }
  };

  if (isLoading) {
    return (
      <div className="book-dashboard">
        <div className="dashboard-container">
          <div className="flex items-center justify-center min-h-screen">
            <div className="text-center">
              <Spin size="large" />
              <p className="mt-4 text-gray-600">Loading books...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="book-dashboard">
      {/* Fixed Position Toast Component */}
      <Toast
        message={toast.message}
        type={toast.type}
        isVisible={toast.isVisible}
        onClose={hideToast}
      />

      <div className="dashboard-container">
        {/* Header */}
        <div className="dashboard-header">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Book className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Book Management</h1>
                <p className="text-gray-600 text-sm sm:text-base">Manage your library collection efficiently</p>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleAddBook}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2 shadow-sm"
              >
                <Plus className="w-4 h-4" />
                <span className="hidden sm:inline">Add New Book</span>
                <span className="sm:hidden">Add Book</span>
              </button>
            </div>
          </div>
        </div>

        {/* Enhanced Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
          <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
            <div className="text-2xl font-bold text-gray-900">{books.length}</div>
            <div className="text-sm text-gray-600">Total Books</div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
            <div className="text-2xl font-bold text-green-600">
              {books.filter(book => book.status === 'Available').length}
            </div>
            <div className="text-sm text-gray-600">Available</div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
            <div className="text-2xl font-bold text-orange-600">
              {books.filter(book => book.status === 'Issued').length}
            </div>
            <div className="text-sm text-gray-600">Issued</div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
            <div className="text-2xl font-bold text-blue-600">{genres.length}</div>
            <div className="text-sm text-gray-600">Categories</div>
          </div>
        </div>

        <SearchAndFilters
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          selectedGenre={selectedGenre}
          setSelectedGenre={setSelectedGenre}
          selectedStatus={selectedStatus}
          setSelectedStatus={setSelectedStatus}
          genres={genres}
          statuses={statuses}
        />

        {/* Books Display */}
        <div className="w-full">
          {paginatedBooks.length === 0 ? (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 sm:p-12 text-center text-gray-500">
              <Book className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No books found</h3>
              <p className="text-gray-600 mb-4">
                {filteredBooks.length === 0 && books.length > 0
                  ? "No books match your current search criteria."
                  : "Get started by adding your first book to the library."
                }
              </p>
              <button
                onClick={handleAddBook}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Add Your First Book
              </button>
            </div>
          ) : (
            <>
              <div className="hidden md:block w-full">
                <BookTable
                  books={paginatedBooks}
                  onEdit={handleEditBook}
                  onDelete={handleDeleteBook}
                  onSort={handleSort}
                  sortField={sortField}
                  sortDirection={sortDirection}
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={setCurrentPage}
                />
              </div>

              <div className="md:hidden">
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    {paginatedBooks.map(book => (
                      <BookCard
                        key={book.id}
                        book={book}
                        onEdit={handleEditBook}
                        onDelete={handleDeleteBook}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}

          {/* Pagination for mobile cards view */}
          {totalPages > 1 && (
            <div className="md:hidden bg-white rounded-b-lg shadow-sm border border-t-0 border-gray-200 px-4 sm:px-6 py-4">
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={setCurrentPage}
              />
            </div>
          )}
        </div>
      </div>

      {/* Add/Edit Book Modal */}
      <Modal
        title={editingBook ? "Edit Book" : "Add New Book"}
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        footer={null}
        centered
      >
        <Form
          layout="vertical"
          onFinish={handleSubmit(handleFormSubmit)}
        >
          <Controller
            name="title"
            control={control}
            rules={{
              required: 'Please enter book title',
              minLength: {
                value: 2,
                message: 'Title must be at least 2 characters long'
              },
              maxLength: {
                value: 100,
                message: 'Title must not exceed 100 characters'
              }
            }}
            render={({ field }) => (
              <Form.Item
                label="Title"
                validateStatus={errors.title ? 'error' : ''}
                help={errors.title?.message}
              >
                <Input
                  {...field}
                  placeholder="Enter book title"
                  status={errors.title ? 'error' : ''}
                />
              </Form.Item>
            )}
          />

          <Controller
            name="author"
            control={control}
            rules={{
              required: 'Please enter author name',
              minLength: {
                value: 2,
                message: 'Author name must be at least 2 characters long'
              },
              maxLength: {
                value: 50,
                message: 'Author name must not exceed 50 characters'
              }
            }}
            render={({ field }) => (
              <Form.Item
                label="Author"
                validateStatus={errors.author ? 'error' : ''}
                help={errors.author?.message}
              >
                <Input
                  {...field}
                  placeholder="Enter author name"
                  status={errors.author ? 'error' : ''}
                />
              </Form.Item>
            )}
          />

          <Controller
            name="genre"
            control={control}
            rules={{
              required: 'Please enter genre',
              minLength: {
                value: 2,
                message: 'Genre must be at least 2 characters long'
              },
              maxLength: {
                value: 30,
                message: 'Genre must not exceed 30 characters'
              }
            }}
            render={({ field }) => (
              <Form.Item
                label="Genre"
                validateStatus={errors.genre ? 'error' : ''}
                help={errors.genre?.message}
              >
                <Input
                  {...field}
                  placeholder="Enter genre (e.g., Fiction, History)"
                  status={errors.genre ? 'error' : ''}
                />
              </Form.Item>
            )}
          />

          <Controller
            name="year"
            control={control}
            rules={{
              required: 'Please enter published year',
              min: {
                value: 1800,
                message: 'Year must be after 1800'
              },
              max: {
                value: new Date().getFullYear() + 1,
                message: `Year cannot be more than ${new Date().getFullYear() + 1}`
              }
            }}
            render={({ field }) => (
              <Form.Item
                label="Published Year"
                validateStatus={errors.year ? 'error' : ''}
                help={errors.year?.message}
              >
                <InputNumber
                  {...field}
                  min={1800}
                  max={new Date().getFullYear() + 1}
                  className="w-full"
                  placeholder="Enter year"
                  status={errors.year ? 'error' : ''}
                />
              </Form.Item>
            )}
          />

          <Controller
            name="status"
            control={control}
            rules={{ required: 'Please select status' }}
            render={({ field }) => (
              <Form.Item
                label="Status"
                validateStatus={errors.status ? 'error' : ''}
                help={errors.status?.message}
              >
                <Select
                  {...field}
                  placeholder="Select status"
                  status={errors.status ? 'error' : ''}
                >
                  <Option value="Available">Available</Option>
                  <Option value="Issued">Issued</Option>
                </Select>
              </Form.Item>
            )}
          />

          <div className="flex justify-end gap-2 mt-4">
            <Button onClick={() => setIsModalOpen(false)} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button type="primary" htmlType="submit" loading={isSubmitting}>
              {editingBook ? "Update Book" : "Add Book"}
            </Button>
          </div>
        </Form>
      </Modal>

      {/* Confirm Delete */}
      <Modal
        title={
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-red-600" />
            </div>
            <span className="text-lg font-semibold text-gray-900">Delete Book</span>
          </div>
        }
        open={isConfirmModalOpen}
        onCancel={() => setIsConfirmModalOpen(false)}
        footer={[
          <Button key="cancel" onClick={() => setIsConfirmModalOpen(false)} disabled={isDeleting}>
            Cancel
          </Button>,
          <Button
            key="delete"
            type="primary"
            danger
            loading={isDeleting}
            onClick={confirmDelete}
          >
            Delete
          </Button>
        ]}
        centered
        width={450}
      >
        <div className="py-4">
          <p className="text-gray-600">
            Are you sure you want to delete <strong>"{bookToDelete?.title}"</strong>? This action cannot be undone.
          </p>
        </div>
      </Modal>

      {/* Add custom CSS styles for animations */}
      <style jsx>{`
        @keyframes slide-in {
          from {
            transform: translateX(-50%) translateY(-50%) scale(0.8);
            opacity: 0;
          }
          to {
            transform: translateX(-50%) translateY(-50%) scale(1);
            opacity: 1;
          }
        }

        .animate-slide-in {
          animation: slide-in 0.3s ease-out;
        }

        /* Responsive positioning for mobile */
        @media (max-width: 640px) {
          .fixed.top-1/2.left-1/2 {
            top: 50%;
            left: 50%;
          }
        }
      `}</style>
    </div>
  );
};

export default BookDashboard;