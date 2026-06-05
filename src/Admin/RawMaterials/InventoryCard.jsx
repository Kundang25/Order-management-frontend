import React from 'react';
import { Minus, Plus, Edit2 } from 'lucide-react';

const InventoryCard = ({ 
  item, 
  isLowStock, 
  updateQuantity, 
  startEditing, 
  handleEdit, 
  editingId, 
  editValue, 
  editPrice,
  setEditValue,
  setEditPrice
}) => {
  const isEditing = editingId === item.id;
  
  console.log(editValue, "here");
  
  return (
    <div className={`${
      isLowStock ? 'bg-white border-2 border-red-200 ' : 'bg-white border-[0.5px] border-grey-200'
    } p-4 rounded-lg shadow-lg`}>
      <div className="flex justify-between items-center mb-2">
        <div>
          <h3 className="font-semibold text-lg">{item.item_name}</h3>
          <span className="text-sm text-gray-500"></span>
        </div>
        <span className={`font-bold ${isLowStock ? 'text-red-600' : 'text-emerald-600'}`}>
          {isEditing ? (
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <label className="text-xs text-gray-600">Qty:</label>
                <input
                  type="number"
                  value={editValue}
                  onChange={(e) => setEditValue(e.target.value)}
                  className="w-20 px-2 py-1 border rounded text-sm"
                  min="0"
                  placeholder="Quantity"
                />
              </div>
              <div className="flex items-center gap-2">
                <label className="text-xs text-gray-600">Price:</label>
                <input
                  type="number"
                  value={editPrice}
                  onChange={(e) => setEditPrice(e.target.value)}
                  className="w-20 px-2 py-1 border rounded text-sm"
                  min="0"
                  step="0.01"
                  placeholder="Price"
                />
              </div>
              <button
                onClick={() => handleEdit(item.id)}
                className="text-sm bg-emerald-100 px-2 py-1 rounded hover:bg-emerald-200 w-full"
              >
                Save
              </button>
            </div>
          ) : (
            <div className="text-right">
              <div>{item.quantity} {item.unit}</div>
              <div className="text-xs text-gray-600">₹{item.price_per_unit}/unit</div>
            </div>
          )}
        </span>
      </div>
      <div className="flex justify-between items-center">
        <span className="text-gray-600">₹{item.price_per_unit * item.quantity}</span>
        <div className="flex gap-2">
          <button
            disabled={!isEditing}
            onClick={() => updateQuantity(item.id, -1)} 
            className={`p-1 rounded ${
              isLowStock ? 'bg-red-100 hover:bg-red-200' : 'bg-gray-200 hover:bg-gray-300'
            } transition-colors`}
          >
            <Minus size={16} className={isLowStock ? 'text-red-600' : ''} />
          </button>
          <button 
            disabled={!isEditing}
            onClick={() => updateQuantity(item.id, 1)} 
            className="p-1 rounded bg-emerald-100 hover:bg-emerald-200 transition-colors"
          >
            <Plus size={16} className="text-emerald-600" />
          </button>
          {!isEditing && (
            <button
              onClick={() => startEditing(item.id, item.quantity, item.price_per_unit)}
              className="p-1 rounded bg-blue-100 hover:bg-blue-200 transition-colors"
            >
              <Edit2 size={16} className="text-blue-600" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default InventoryCard;