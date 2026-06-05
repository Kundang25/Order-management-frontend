import React, { useState, useEffect } from 'react';
import Navbar from '@/components/ui/Navbar';
import InventoryCard from './InventoryCard';
import { AlertTriangle } from 'lucide-react';
import Footer from '@/components/ui/Footer';
import toast from 'react-hot-toast';
import { Input } from "@/components/ui/input";
import { useFood } from "@/contexts/BackendContext/FoodContext";
import Fuse from "fuse.js"
import axios from 'axios';
import { m } from 'framer-motion';
import RawMaterialForm from './RawMaterialForm';
import api from '@/services/axiosInstance';

const InventoryPage = () => {
  const [query, setQuery] = useState("");
  const [inventory, setInventory] = useState([]);
  const [results, setResults] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [editValue, setEditValue] = useState('');
  const [editPrice, setEditPrice] = useState('');
  const [valueFallback, setValueFallback] = useState('');
  const [priceFallback, setPriceFallback] = useState('');
  const [trigger, setTrigger] = useState(false);
  
  console.log(inventory)
  
  const fuse = new Fuse(inventory, {
    keys: ["item_name"], 
    includeScore: true,
    threshold: 0.3
  });
  
  const handleSearch = (event) => {
    const input = event.target.value;
    setQuery(input);
    const matches = input ? fuse.search(input).map(result => result.item) : inventory;
    setResults(matches);
  };
  
  useEffect(() => {
    setResults(inventory)
  }, [inventory])
  
  useEffect(() => {
    async function fetchInventory() {
      try {
        const response = await api.get("/inventory-items");
        const data = response.data
        // console.log("Response for the fetch inventory part is",response);
        setInventory(data)
        setResults(data)
      }
      catch (err) {
        toast.error(
          "Something went wrong in the fetch inventory part, please try reloading a page"
        )
      }
    }
    fetchInventory();
  }, [trigger]);

  const lowStockItems = inventory.filter(item => item.quantity < 10);

  const updateQuantity = async (id, change) => {
    const itemToUpdate = inventory.find((item) => item.id === id); 
    if (!itemToUpdate) return;

    const newQuantity = Math.max(0, itemToUpdate.quantity + change); 
    setInventory(
      inventory.map((item) => {
        return (item.id === id ? { ...item, quantity: newQuantity } : item) 
      })
    );
    setEditValue(newQuantity.toString()); 
  };

  const startEditing = (id, currentQuantity, currentPrice) => {
    console.log("id passed as", id);
    if (editingId) {
      setInventory(
        inventory.map((item) =>
          item.id === editingId ? { 
            ...item, 
            quantity: parseInt(valueFallback),
            price_per_unit: parseFloat(priceFallback)
          } : item
        )
      );
    }
    setEditingId(id);
    setEditValue(currentQuantity.toString());
    setEditPrice(currentPrice.toString());
    setValueFallback(currentQuantity.toString());
    setPriceFallback(currentPrice.toString());
  };
  
  const handleEdit = async (id) => {
    const newQuantity = parseInt(editValue, 10);
    const newPrice = parseFloat(editPrice);
    console.log("Item id in the frontend is", id);
    console.log("New quantity:", newQuantity, "New price:", newPrice);
    
    if (!isNaN(newQuantity) && newQuantity >= 0 && !isNaN(newPrice) && newPrice >= 0) {
      try {
        const response = await api.put(`/update-inventory/${id}`, { 
          quantity: newQuantity,
          price_per_unit: newPrice
        }, {
          headers: {
            "Content-Type": "application/json",
          },
        });
        
        console.log("Update inventory response in the frontend is ", response);
        const data = response.data;
        console.log("Save edit response:", data);

        if (response.status >= 200 && response.status < 300) {
          setInventory(
            inventory.map((item) =>
              item.id === id ? { 
                ...item, 
                quantity: newQuantity,
                price_per_unit: newPrice
              } : item
            )
          );
          toast.success("Quantity and price updated successfully!");
        } else {
          throw new Error(data.message || "Failed to update quantity and price.");
        }
      } catch (error) {
        setInventory(
          inventory.map((item) =>
            item.id === id ? { 
              ...item, 
              quantity: parseInt(valueFallback),
              price_per_unit: parseFloat(priceFallback)
            } : item
          )
        );
        console.error("Save edit error:", error);
        toast.error(error.response?.data?.message || error.message || "Failed to update quantity and price");
      }
    } else {
      toast.error("Invalid quantity or price. Please enter valid numbers.");
    }
    setEditingId(null);
    setEditValue("");
    setEditPrice("");
    setValueFallback("");
    setPriceFallback("");
  };

  return (
    <div>
      <div style={{ display: "flex", width: "100%", flexWrap: "wrap" }}>
        <div className="w-full flex justify-center px-4 mt-[25px]">
          <Input
            type="text"
            placeholder="Search items..."
            value={query}
            onChange={handleSearch}
            className="w-full"
          />
        </div>

        <div style={{ display: "flex", flex: "2", alignItems: "center", justifyContent: "center" }}>
          <RawMaterialForm setTrigger={setTrigger} />
        </div>
      </div>
      <div className="min-h-screen bg-gray-50 p-8 mt-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {results.map(item => (
            <InventoryCard
              key={item.id} 
              item={item}
              isLowStock={item.quantity < 10} 
              updateQuantity={updateQuantity}
              startEditing={startEditing}
              handleEdit={handleEdit}
              editingId={editingId}
              editValue={editValue}
              editPrice={editPrice}
              setEditValue={setEditValue}
              setEditPrice={setEditPrice}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default InventoryPage;