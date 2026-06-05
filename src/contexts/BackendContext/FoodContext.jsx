import api from '@/services/axiosInstance';
import React, { createContext, useContext, useState, useEffect } from 'react';

const FoodContext = createContext();


export function useFood() {
  return useContext(FoodContext);
}

export function FoodProvider({ children }) {
  const [menuItems, setMenuItems] = useState({
    beverages: [],
    meals: [],
    snacks: [],
    menu:[],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchMenuItems = async () => {
      try {
        const menuResponse = await api.get('/menu-items');
        const menu = menuResponse.data;
        console.log("Menu are ",menu);
        const mealsResponse = await api.get('/menu-items?type=Meals');
        const meals = mealsResponse.data;
        console.log("Meals are ",meals)
        const snacksResponse = await api.get('/menu-items?type=Snacks');
        const snacks = snacksResponse.data;
        console.log("Snacks are ",snacks)
        const beveragesResponse = await api.get('/menu-items?type=Beverages');
        const beverages = beveragesResponse.data;

        setMenuItems({ beverages, meals, snacks,menu});
        setLoading(false);
      } catch (err) {
        console.error('Error fetching menu items:', err);
        setError('Failed to load menu items');
        setLoading(false);
      }
    };

    fetchMenuItems();
  }, []);

  const addMenuItem = async (itemData) => {
    try {
      const response = await api.post('/menu-items',itemData, {
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.status==200) {
        const errorData = response.data;
        throw new Error(errorData.message || 'Failed to add menu item');
      }

      const newItem = response.data;
      setMenuItems((prev) => {
        const updated = { ...prev };
        updated[itemData.category.toLowerCase()] = [...prev[itemData.category.toLowerCase()], newItem];
        return updated;
      });
    } catch (err) {
      console.error('Error adding menu item:', err);
      setError('Failed to add menu item');
    }
  };

  const deleteMenuItem = async (id, category) => {
    try {
      const response = await fetch(`https://nsut-canteenmanagerbackend.onrender.com/${category.toLowerCase()}/${id}`, {
        method: 'DELETE',
      });

      if (response.status==200) {
        setMenuItems((prev) => {
          const updated = { ...prev };
          updated[category.toLowerCase()] = prev[category.toLowerCase()].filter((item) => item.id !== id);
          return updated;
        });
      } else {
        throw new Error('Failed to delete menu item');
      }
    } catch (err) {
      console.error('Error deleting menu item:', err);
      setError('Failed to delete menu item');
    }
  };
  const editMenuItem=async(id,category)=>{
    try{
      const response=await fetch(`https://nsut-canteenmanagerbackend.onrender.com/${category.toLowerCase()}/${id}`,{
        method:'UPDATE',
      })
      if(response.status==200){
        setMenuItems((prev)=>{
          const updated={...prev};
          updated[category.toLowerCase()]=prev[category.toLowerCase()].filter((item)=>item.id!==id);
        })
      }
    }
    catch(error){

    }
  }
  const contextValue = {
    menuItems,
    loading,
    error,
    addMenuItem,
    deleteMenuItem,
  };

  return <FoodContext.Provider value={contextValue}>{children}</FoodContext.Provider>;
}
