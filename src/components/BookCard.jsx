import React from 'react';
import { Edit, Trash2, Calendar, User, Tag } from 'lucide-react';
import '../App.css';

const BookCard = ({ book, onEdit, onDelete }) => {
  return (
    <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start mb-3">
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-gray-900 text-lg mb-1 line-clamp-2">{book.title}</h3>
          <div className="flex items-center gap-1 text-sm text-gray-600 mb-2">
            <User className="w-4 h-4" />
            <span>by {book.author}</span>
          </div>
        </div>
        <div className="flex gap-1 ml-3">
          <button
            onClick={() => onEdit(book)}
            className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
            title="Edit book"
          >
            <Edit className="w-4 h-4" />
          </button>
          <button
            onClick={() => onDelete(book)}
            className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            title="Delete book"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
      
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <Tag className="w-4 h-4" />
          <span>{book.genre}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <Calendar className="w-4 h-4" />
          <span>{book.publishedYear}</span>
        </div>
        <div className="flex justify-between items-center pt-2">
          <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${
            book.status === 'Available'
              ? 'bg-green-100 text-green-800'
              : 'bg-orange-100 text-orange-800'
          }`}>
            {book.status}
          </span>
        </div>
      </div>
    </div>
  );
};

export default BookCard;