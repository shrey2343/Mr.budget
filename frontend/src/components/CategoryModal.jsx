import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { X, Tag, Palette, Type } from 'lucide-react';
import { categoriesAPI } from '../utils/api';
import toast from 'react-hot-toast';

const colorOptions = [
  '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD',
  '#98D8C8', '#F7DC6F', '#82E0AA', '#85C1E9', '#F8C471', '#BB8FCE',
  '#FF9FF3', '#54A0FF', '#5F27CD', '#00D2D3', '#FF9F43', '#10AC84',
  '#EE5A24', '#0984E3', '#6C5CE7', '#A29BFE', '#FD79A8', '#FDCB6E'
];

const iconOptions = [
  '🍽️', '🚗', '🛍️', '🎬', '💡', '🏥', '📚', '✈️', '💰', '💼',
  '📈', '💵', '🏠', '🍕', '☕', '🎮', '💊', '🎵', '📱', '💻',
  '🎨', '⚽', '🎯', '🔧', '📦', '🎪', '🌮', '🍔', '🥤', '🍰'
];

export const CategoryModal = ({ isOpen, onClose, category = null, onSuccess }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
    setValue,
    watch
  } = useForm({
    defaultValues: {
      name: '',
      icon: '💰',
      color: '#3B82F6',
      type: 'expense'
    }
  });

  const categoryType = watch('type');

  useEffect(() => {
    if (isOpen) {
      if (category) {
        // Editing existing category
        setValue('name', category.name);
        setValue('icon', category.icon);
        setValue('color', category.color);
        setValue('type', category.type);
      } else {
        // Creating new category
        reset();
      }
    }
  }, [isOpen, category, setValue, reset]);

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    try {
      if (category) {
        // Update existing category
        await categoriesAPI.updateCategory(category._id, data);
        toast.success('Category updated successfully!');
      } else {
        // Create new category
        await categoriesAPI.createCategory(data);
        toast.success('Category created successfully!');
      }

      onSuccess?.();
      onClose();
    } catch (error) {
      console.error('Category submission error:', error);
      toast.error(error.response?.data?.message || 'Failed to save category');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900">
              {category ? 'Edit Category' : 'Add New Category'}
            </h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Category Name *
              </label>
              <div className="relative">
                <Type className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  {...register('name', { 
                    required: 'Category name is required',
                    maxLength: { value: 30, message: 'Name must be less than 30 characters' }
                  })}
                  type="text"
                  className="input pl-10"
                  placeholder="Enter category name"
                />
              </div>
              {errors.name && (
                <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
              )}
            </div>

            {/* Type */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Type *
              </label>
              <div className="flex space-x-4">
                <label className="flex items-center">
                  <input
                    {...register('type')}
                    type="radio"
                    value="expense"
                    className="mr-2"
                  />
                  <span className="text-sm text-gray-700">Expense</span>
                </label>
                <label className="flex items-center">
                  <input
                    {...register('type')}
                    type="radio"
                    value="income"
                    className="mr-2"
                  />
                  <span className="text-sm text-gray-700">Income</span>
                </label>
              </div>
            </div>

            {/* Icon */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Icon
              </label>
              <div className="grid grid-cols-10 gap-2 max-h-32 overflow-y-auto border border-gray-200 rounded-lg p-3">
                {iconOptions.map((icon) => (
                  <button
                    key={icon}
                    type="button"
                    onClick={() => setValue('icon', icon)}
                    className={`w-8 h-8 flex items-center justify-center rounded text-lg hover:bg-gray-100 ${
                      watch('icon') === icon ? 'bg-primary-100 border-2 border-primary-500' : ''
                    }`}
                  >
                    {icon}
                  </button>
                ))}
              </div>
            </div>

            {/* Color */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Color
              </label>
              <div className="grid grid-cols-8 gap-2">
                {colorOptions.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setValue('color', color)}
                    className={`w-8 h-8 rounded-full border-2 ${
                      watch('color') === color ? 'border-gray-800' : 'border-gray-300'
                    }`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>

            {/* Preview */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Preview
              </label>
              <div className="flex items-center space-x-3 p-3 border border-gray-200 rounded-lg bg-gray-50">
                <div 
                  className="w-10 h-10 rounded-lg flex items-center justify-center text-white text-lg"
                  style={{ backgroundColor: watch('color') }}
                >
                  {watch('icon')}
                </div>
                <div>
                  <p className="font-medium text-gray-900">{watch('name') || 'Category Name'}</p>
                  <p className="text-sm text-gray-500 capitalize">{watch('type')}</p>
                </div>
              </div>
            </div>

            {/* Buttons */}
            <div className="flex space-x-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="btn btn-outline flex-1"
                disabled={isSubmitting}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary flex-1"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <div className="flex items-center justify-center">
                    <div className="loading-spinner mr-2"></div>
                    {category ? 'Updating...' : 'Creating...'}
                  </div>
                ) : (
                  category ? 'Update Category' : 'Create Category'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
