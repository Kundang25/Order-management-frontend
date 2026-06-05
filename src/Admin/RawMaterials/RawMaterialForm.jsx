import { Input } from "@/components/ui/input";
import api from "@/services/axiosInstance";
import axios from "axios";
import { useEffect, useState } from "react";
import toast from 'react-hot-toast';

const RawMaterialForm = ({ setTrigger }) => {
    const [formData, setFormData] = useState({
        name: "",
        price: "",
        quantity: "",
        unit: "kg"
    });

    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        const handleSubmit = async () => {
            for (const key of Object.keys(formData)) {
                if (formData[key] === "") {
                    toast.error(`Missing Details`);
                    setIsSubmitting(false);
                    return;
                }
            }
            try {
                await api.post("/add-inventory-item", formData);
                setTrigger((prev) => (!prev));
                toast.success("Item added successfully");
            } catch (err) {
                console.error(err.message);
                toast.error("Error adding item, please try later");
            }
            setIsSubmitting(false);
        };
        if (isSubmitting) {
            handleSubmit();
        }
    }, [isSubmitting]);

    const handleChange = (e) => {
        setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    };

    return (
        <div className="p-5 border rounded-lg shadow-lg bg-white w-full max-w-4xl mt-4 mx-auto">
            <h2 className="text-2xl font-bold text-green-500 text-center">Raw Material Form</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 mt-4">
                <Input
                    type="text"
                    name="name"
                    placeholder="Item Name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                />
                <Input
                    type="number"
                    name="quantity"
                    min="0"
                    placeholder="Quantity"
                    onChange={handleChange}
                    value={formData.quantity}
                />
                <select
                    name="unit"
                    value={formData.unit}
                    onChange={handleChange}
                    className="border p-2 rounded-md w-full"
                >
                    <option value="kg">kg</option>
                    <option value="g">g</option>
                    <option value="L">l</option>
                    <option value="ml">ml</option>
                </select>
                <Input
                    type="number"
                    name="price"
                    placeholder="Price"
                    onChange={handleChange}
                    value={formData.price}
                />
            </div>
            <div className="flex justify-center mt-6">
                <button 
                    className="bg-emerald-600 hover:bg-emerald-600 text-white px-4 py-2 rounded-lg font-bold shadow-md w-full sm:w-auto"
                    onClick={() => setIsSubmitting(true)}
                    disabled={isSubmitting}
                >
                    {isSubmitting ? 'Adding...' : 'Add Item'}
                </button>
            </div>
        </div>
    );
};

export default RawMaterialForm;
