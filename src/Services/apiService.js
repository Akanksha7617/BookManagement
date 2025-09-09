// bookService.js - Cleaned version with only used APIs
const API_BASE_URL = 'https://dummyjson.com';

export const bookService = {
  // Get all books - USED in loadBooks()
  async getAllBooks() {
    try {
      const response = await fetch(`${API_BASE_URL}/products`);
      if (!response.ok) throw new Error('Failed to fetch books');
      const data = await response.json();
      
      // Transform products to book format using API data only
      return data.products.map((product) => {
        return {
          id: product.id,
          title: product.title,
          author: product.brand || 'Unknown Author',
          genre: product.category || 'General',
          publishedYear: product.meta?.createdAt ? new Date(product.meta.createdAt).getFullYear() : 
                        product.id ? 1990 + (product.id % 34) : 2000,
          year: product.meta?.createdAt ? new Date(product.meta.createdAt).getFullYear() : 
                product.id ? 1990 + (product.id % 34) : 2000,
          status: product.availabilityStatus === 'In Stock' ? 'Available' : 'Issued',
        };
      });
    } catch (error) {
      console.error('Error fetching books:', error);
      return [];
    }
  },

  // Create new book - USED in handleFormSubmit()
  async createBook(bookData) {
    try {
      const response = await fetch(`${API_BASE_URL}/products/add`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: bookData.title,
          brand: bookData.author,
          category: bookData.genre,
          description: `A ${bookData.genre} book by ${bookData.author}`,
          price: Math.floor(Math.random() * 50) + 10,
          availabilityStatus: bookData.status === 'Available' ? 'In Stock' : 'Out of Stock'
        }),
      });
      
      if (!response.ok) throw new Error('Failed to create book');
      const newProduct = await response.json();
      
      return {
        id: newProduct.id,
        title: bookData.title,
        author: bookData.author,
        genre: bookData.genre,
        publishedYear: bookData.year || bookData.publishedYear,
        year: bookData.year || bookData.publishedYear,
        status: bookData.status || 'Available',
      };
    } catch (error) {
      console.error('Error creating book:', error);
      return {
        id: Date.now(),
        title: bookData.title,
        author: bookData.author,
        genre: bookData.genre,
        publishedYear: bookData.year || bookData.publishedYear,
        year: bookData.year || bookData.publishedYear,
        status: bookData.status || 'Available',
      };
    }
  },

  // Update book - USED in handleFormSubmit()
  async updateBook(id, bookData) {
    try {
      const response = await fetch(`${API_BASE_URL}/products/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: bookData.title,
          brand: bookData.author,
          category: bookData.genre,
          availabilityStatus: bookData.status === 'Available' ? 'In Stock' : 'Out of Stock'
        }),
      });
      
      if (!response.ok) throw new Error('Failed to update book');
      return { 
        id: parseInt(id), 
        title: bookData.title,
        author: bookData.author,
        genre: bookData.genre,
        publishedYear: bookData.year || bookData.publishedYear,
        year: bookData.year || bookData.publishedYear,
        status: bookData.status
      };
    } catch (error) {
      console.error('Error updating book:', error);
      return { 
        id: parseInt(id), 
        title: bookData.title,
        author: bookData.author,
        genre: bookData.genre,
        publishedYear: bookData.year || bookData.publishedYear,
        year: bookData.year || bookData.publishedYear,
        status: bookData.status
      };
    }
  },

  // Delete book - USED in confirmDelete()
  async deleteBook(id) {
    try {
      const response = await fetch(`${API_BASE_URL}/products/${id}`, {
        method: 'DELETE',
      });
      
      if (!response.ok) throw new Error('Failed to delete book');
      return { message: 'Book deleted successfully', id };
    } catch (error) {
      console.error('Error deleting book:', error);
      return { message: 'Book deleted successfully', id };
    }
  }
};

export default bookService;