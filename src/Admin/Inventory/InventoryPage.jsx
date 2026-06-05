import React, { useState, useEffect } from 'react';
import Navbar from '@/components/ui/Navbar';
import InventoryCard from './InventoryCard';
import { AlertTriangle } from 'lucide-react';
import Footer from '@/components/ui/Footer';
import toast from 'react-hot-toast';
import { useFood } from "@/contexts/BackendContext/FoodContext";
import RawMaterials from '../RawMaterials/RawMaterials';
import api from '@/services/axiosInstance';

const initialInventory = [
  { id: 1, name: 'Rice Plate', category: 'Meals', quantity: 2, unit: 'plates', price: 60 },
];

const InventoryPage = () => {
  const { menuItems, loading, error } = useFood();
  const [inventory, setInventory] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [editValue, setEditValue] = useState('');
  const [activeTab, setActiveTab] = useState('menu');

  useEffect(() => {
    window.scrollTo(0, 0);
    if (loading) {
      toast.loading("Loading menu items...");
    }
  }, [loading]);

  useEffect(() => {
    if (menuItems.menu) {
      // Ensure menuItems.menu is an array before setting it
      const menuArray = Array.isArray(menuItems.menu) ? menuItems.menu : [];
      setInventory(menuArray);
      toast.dismiss(); 
    }
  }, [menuItems]);

  const lowStockItems = Array.isArray(inventory) ? inventory.filter(item => item.quantity < 10) : [];

  const updateQuantity = async (id, change) => {
    console.log("Inventory in the frontend is", inventory)
    const itemToUpdate = inventory.find((item) => item.id === id);
    if (!itemToUpdate) return;

    const newQuantity = Math.max(0, itemToUpdate.quantity + change);
    try {
      const response = await api.put(`/menu-items/${id}`, { quantity: newQuantity }, {
        headers: {
          "Content-Type": "application/json",
        },
      });
      
      const data = response.data;
      
      if (response.status === 200) {
        setInventory(
          inventory.map((item) =>
            item.id === id ? { ...item, quantity: newQuantity } : item
          )
        );
        toast.success("Quantity updated successfully!");
      } else {
        throw new Error(data.message || "Failed to update quantity.");
      }
    } catch (error) {
      console.error("Update error:", error);
      toast.error(error.message);
    }
  };

  const startEditing = (id, currentQuantity) => {
    setEditingId(id);
    setEditValue(currentQuantity.toString());
  };

  const handleEdit = async (id) => {
    const newQuantity = parseInt(editValue, 10);
    if (!isNaN(newQuantity) && newQuantity >= 0) {
      try {
        const response = await api.put(`/menu-items/${id}`, { quantity: newQuantity }, {
          headers: {
            "Content-Type": "application/json",
          },
        });
        
        const data = response.data;
        
        if (response.status === 200) {
          setInventory(
            inventory.map((item) =>
              item.id === id ? { ...item, quantity: newQuantity } : item
            )
          );
          toast.success("Quantity updated successfully!");
        } else {
          throw new Error(data.message || "Failed to update quantity.");
        }
      } catch (error) {
        console.error("Save edit error:", error);
        toast.error(error.message);
      }
    } else {
      toast.error("Invalid quantity. Please enter a valid number.");
    }
    setEditingId(null);
    setEditValue("");
  };

  const renderMenuItems = () => (
    <div className="min-h-screen bg-gray-50 p-8">
      {lowStockItems.length > 0 ? (
        <div className="mb-8 bg-red-50 rounded-xl shadow-lg p-6">
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle className="text-red-500" />
            <h2 className="text-2xl font-bold text-red-800">Low Stock Alert</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {lowStockItems.map(item => (
              <InventoryCard
                key={item.id}
                item={item}
                isLowStock={true}
                updateQuantity={updateQuantity}
                startEditing={startEditing}
                handleEdit={handleEdit}
                editingId={editingId}
                editValue={editValue}
                setEditValue={setEditValue}
              />
            ))}
          </div>
        </div>
      ) : (
        <div className="mb-8 bg-green-50 rounded-xl shadow-lg p-6">
          <h2 className="text-2xl font-bold text-green-800">Stock is Full</h2>
          <p>No items are running low on stock.</p>
        </div>
      )}
    </div>
  );

  return (
    <div className="mt-36">
      <Navbar />
      <div className="mt-10 px-4">
        {/* Tab buttons */}
        <div className="flex flex-col sm:flex-row justify-center gap-4 sm:gap-8 mb-8">
          <button
            onClick={() => setActiveTab('menu')}
            className={`inline-block px-6 py-3 rounded-full transition-transform duration-200 transform ${
              activeTab === 'menu'
                ? 'bg-emerald-600 text-white scale-100 shadow-lg'
                : 'bg-white text-emerald-600 hover:bg-emerald-50 hover:scale-90 hover:shadow-md'
            }`}
          >
            Menu Items
          </button>
          <button
            onClick={() => setActiveTab('raw')}
            className={`inline-block px-6 py-3 rounded-full transition-transform duration-300 transform ${
              activeTab === 'raw'
                ? 'bg-emerald-600 text-white scale-100 shadow-lg'
                : 'bg-white text-emerald-600 hover:bg-emerald-50 hover:scale-90 hover:shadow-md'
            }`}
          >
            Raw Materials
          </button>
        </div>
        
        <div className="p-6 bg-emerald-50 rounded-xl shadow-md">
          {activeTab === 'menu' ? renderMenuItems() : <RawMaterials />}
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default InventoryPage;