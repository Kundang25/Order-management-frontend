import React, { useEffect, useState } from "react";
import axios from "axios";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Trash2, PlusCircle, Settings, AlertCircle,PackageOpen } from "lucide-react";
import { getAuth } from "firebase/auth";
import Navbar from "@/components/ui/Navbar";
import Footer from "@/components/ui/Footer";
import api from "@/services/axiosInstance";

const EmptyState = () => (
  <div className="text-center py-12 px-4">
    <div className="flex justify-center mb-4">
      <div className="bg-emerald-50 p-3 rounded-full">
        <PackageOpen className="w-12 h-12 text-emerald-500" />
      </div>
    </div>
    <h3 className="text-lg font-medium text-gray-900 mb-2">No Combo Offers Available</h3>
    <p className="text-gray-500 mb-6 max-w-md mx-auto">
      Create your first combo offer by selecting items from the form above. 
      Combo offers can help increase sales and reduce inventory.
    </p>
    <div className="flex justify-center gap-2">
      <div className="inline-flex items-center gap-2 text-sm text-emerald-600 bg-emerald-50 px-4 py-2 rounded-lg">
        <span>💡</span>
        <span>Tip: Pair high-demand items with lower-demand ones</span>
      </div>
    </div>
  </div>
);

const Combos = () => {
  const [top10, setTop10] = useState([]);
  const [bottom10, setBottom10] = useState([]);
  const [selectedRecent, setSelectedRecent] = useState(null);
  const [selectedLate, setSelectedLate] = useState(null);
  const [combos, setCombos] = useState([]);
  const [message, setMessage] = useState({ text: "", type: "" });
  const [isLoading, setIsLoading] = useState(false);
  const [comboName, setComboName] = useState("");
  const [discountPercentage, setDiscountPercentage] = useState("1");
  const auth = getAuth();

  const fetchTop10 = async () => {
    try {
      const currentUser = auth.currentUser;
      if (!currentUser) {
        throw new Error("No authenticated user");
      }
      const token = await currentUser.getIdToken();
      const response = await api.get("/top", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setTop10(response.data.result);
    } catch (error) {
      console.error("Error fetching top 10", error);
    }
  };

  const fetchBottom10 = async () => {
    try {
      const currentUser = auth.currentUser;
      if (!currentUser) {
        throw new Error("No authenticated user");
      }
      const token = await currentUser.getIdToken();
      const response = await api.get("/bottom", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setBottom10(response.data.result);
    } catch (error) {
      console.error("Error fetching bottom 10", error);
    }
  };

  const fetchCombos = async () => {
    try {
      const response = await api.get("/getCombos");
      console.log("Response in the grontend is",response)
      console.log("FetchCombos repsonse in frontend is ",response.data.result);
      setCombos(response.data.result);
    }catch (error) {
      console.error("Error fetching combos:", error);
    }
  };

  const handleAddCombo = async () => {
    if (!selectedRecent || !selectedLate || !comboName || !discountPercentage) {
      setMessage({ 
        text: "Please fill in all fields", 
        type: "error" 
      });
      setTimeout(() => setMessage({ text: "", type: "" }), 3000);
      return;
    }
    const discount=parseFloat(discountPercentage/100);
    if (isNaN(discount) || discount <= 0 || discount >= 100) {
      setMessage({ 
        text: "Please enter a valid discount percentage between 0 and 100", 
        type: "error" 
      });
      setTimeout(() => setMessage({ text: "", type: "" }), 3000);
      return;
    }
    try {
      setIsLoading(true);
      const discountedPrice = (parseFloat(selectedRecent.selling_price) + parseFloat(selectedLate.selling_price)) *(1-discount);
      const totalPrice = (parseFloat(selectedRecent.selling_price) + parseFloat(selectedLate.selling_price));
      const comboData = {
        name:comboName,
        item1Id: selectedRecent.id,
        item2Id: selectedLate.id,
        discountedPrice: parseFloat(discountedPrice.toFixed(2)),
        totalPrice:parseFloat(totalPrice.toFixed(2))
      };
      console.log("ComboData is",comboData);
      await api.post("/combos", comboData);
      await fetchCombos();
      setSelectedRecent(null);
      setSelectedLate(null);
      setMessage({ 
        text: "Combo created successfully!", 
        type: "success" 
      });
      setTimeout(() => setMessage({ text: "", type: "" }), 3000);
    } catch (error) {
      console.error("Error creating combo:", error);
      setMessage({ 
        text: error.response?.data?.message || "Error creating combo", 
        type: "error" 
      });
      setTimeout(() => setMessage({ text: "", type: "" }), 3000);} 
      finally {
      setIsLoading(false);
    }
  };
  const handleDeleteCombo = async (comboId) => {
    try {
      console.log("Combo id in frontend is ",comboId);
      await api.delete(`/delete-combos/${comboId}`);
      setSelectedRecent(null)
      setSelectedLate(null)
      setCombos([])
      window.location.reload();
      await fetchCombos();
    } catch (error) {
      console.error("Error creating combo:", error);
      setMessage({ 
        text: error.response?.data?.message || "Error creating combo", 
        type: "error" 
      });
      setTimeout(() => setMessage({ text: "", type: "" }), 3000);
    }
  };

  useEffect(() => {
    fetchTop10();
    fetchBottom10();
    fetchCombos();
  }, []);

  return (
          <div className="p-4 bg-gray-50 min-h-screen">
            <Navbar/>
      <div className="mt-20 mx-auto w-full">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Combo Management</h1>
            <p className="text-sm text-gray-600">Create and manage special combo offers</p>
          </div>
          <div className="flex items-center gap-2">
            <Settings className="text-emerald-600" size={20} />
            <span className="text-sm font-medium text-emerald-600">Manager Console</span>
          </div>
        </div>

        
        {message.text && (
          <div className={`flex items-center gap-2 p-3 mb-4 rounded ${
            message.type === 'success' 
              ? 'bg-emerald-50 border-l-4 border-emerald-400 text-emerald-700'
              : 'bg-amber-50 border-l-4 border-amber-400 text-amber-700'
          }`}>
            <AlertCircle size={20} />
            <span>{message.text}</span>
          </div>
        )}

        
<Card className="mb-6 border-emerald-200">
          <CardContent className="p-4">
            <h2 className="text-lg font-semibold text-gray-700 mb-4">Create New Combo</h2>
            <div className="grid grid-cols-1 gap-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  type="text"
                  placeholder="Enter combo name"
                  value={comboName}
                  onChange={(e) => setComboName(e.target.value)}
                  className="w-full"
                />
                <Input
                  type="number"
                  placeholder="Discount percentage"
                  value={discountPercentage}
                  onChange={(e) => setDiscountPercentage(e.target.value)}
                  className="w-full"
                  min="0"
                  max="99"
                  step="0.1"
                />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Select
                  value={selectedRecent?.id.toString()}
                  onValueChange={(id) =>
                    setSelectedRecent(top10.find((item) => item.id.toString() === id) || null)
                  }
                >
                  <SelectTrigger className="w-full bg-white border-gray-200">
                    <SelectValue placeholder="Select First Item (High Demand)" />
                  </SelectTrigger>
                  <SelectContent>
                    {Array.isArray(top10) &&
                      top10.map((item) => (
                        <SelectItem key={item.id} value={item.id.toString()}>
                          <div className="flex items-center gap-2">
                            <img src={item.image_url} alt={item.name} className="w-6 h-6 rounded" />
                            <div className="flex-1">
                              <div className="font-medium">{item.name}</div>
                              <div className="text-xs text-emerald-600">Current Price: ₹{item.selling_price}</div>
                            </div>
                          </div>
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>

                <Select
                  value={selectedLate?.id.toString()}
                  onValueChange={(id) =>
                    setSelectedLate(bottom10.find((item) => item.id.toString() === id) || null)
                  }
                >
                  <SelectTrigger className="w-full bg-white border-gray-200">
                    <SelectValue placeholder="Select Second Item (Low Demand)" />
                  </SelectTrigger>
                  <SelectContent>
                    {Array.isArray(bottom10) &&
                      bottom10.map((item) => (
                        <SelectItem key={item.id} value={item.id.toString()}>
                          <div className="flex items-center gap-2">
                            <img src={item.image_url} alt={item.name} className="w-6 h-6 rounded" />
                            <div className="flex-1">
                              <div className="font-medium">{item.name}</div>
                              <div className="text-xs text-emerald-600">Current Price: ₹{item.selling_price}</div>
                            </div>
                          </div>
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>

              {selectedRecent && selectedLate && (
                <div className="bg-emerald-50 p-4 rounded-lg">
                  <h3 className="text-sm font-medium text-emerald-800 mb-2">Combo Preview</h3>
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-sm text-gray-600">Original Price: ₹{(parseFloat(selectedRecent.selling_price) + parseFloat(selectedLate.selling_price)).toFixed(2)}</p>
                      <p className="text-sm text-emerald-600 font-medium">
                        Discounted Price: ₹{((parseFloat(selectedRecent.selling_price) + parseFloat(selectedLate.selling_price)) * (1 - parseFloat(discountPercentage) / 100)).toFixed(2)}
                      </p>
                    </div>
                    <Button
                      className="bg-emerald-600 hover:bg-emerald-700 text-white"
                      onClick={handleAddCombo}
                      disabled={isLoading}
                    >
                      <PlusCircle className="mr-2" size={18} />
                      {isLoading ? "Creating..." : "Add Combo Offer"}
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-700">Active Combo Offers</h2>
            <div className="text-sm text-gray-500">
              {combos.length > 0 ? `${combos.length} offers available` : 'No offers yet'}
            </div>
          </div>

          {combos.length === 0 ? (
            <EmptyState />
          ) : (
            <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
              {combos.map((combo) => (
  <Card key={combo.id} className="border border-gray-200 bg-white">
    <CardContent className="p-4">
      <div className="flex justify-between items-start mb-3">
        <h3 className="font-medium text-gray-800">{combo.combo_name}</h3>
        <button
          onClick={() => handleDeleteCombo(combo.combo_id)}
          className="text-gray-400 hover:text-red-500 transition-colors"
        >
          <Trash2 size={18} />
        </button>
      </div>

      <div className="flex gap-4 mb-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <img src={combo.item1_image} alt={combo.item1_name} className="w-8 h-8 rounded" />
            <div>
              <p className="text-sm font-medium">{combo.item1_name}</p>
              <p className="text-xs text-gray-500">₹{combo.item1_price}</p>
            </div>
          </div>
        </div>

        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <img src={combo.item2_image} alt={combo.item2_name} className="w-8 h-8 rounded" />
            <div>
              <p className="text-sm font-medium">{combo.item2_name}</p>
              <p className="text-xs text-gray-500">₹{combo.item2_price}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="text-sm text-emerald-600 font-semibold">
        Discounted Price: ₹{combo.discounted_price}
      </div>
    </CardContent>
  </Card>
))}

            </div>
          )}
        </div>
      </div>
      <Footer/>
    </div>
  );
};
export default Combos;