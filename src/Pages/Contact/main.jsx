import React, { useState, useEffect } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import Navbar from '@/components/ui/Navbar';
import Footer from '@/components/ui/Footer';
import axios from 'axios';
import api from '@/services/axiosInstance';

const OrdersManagementTable = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    name: "",
    email: "",
    subject: "",
  });
  const [currentPage, setCurrentPage] = useState(1);
  const ordersPerPage = 6;

  // Fetch contact messages from backend
  const fetchContactMessages = async () => {
    setLoading(true);
    try {
      const response = await api.get('/contact-us');
      console.log("Contact-us response in the frontend is ",response)
      setOrders(response.data);
      setError(null);
    } catch (err) {
      console.error('Failed to fetch contact messages:', err);
      setError('Failed to load messages. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Initial data fetch
  useEffect(() => {
    fetchContactMessages();
  }, []);

  const handleRefresh = () => {
    fetchContactMessages();
  };

  const handleFilter = (field, value) => {
    setFilters((prev) => ({ ...prev, [field]: value }));
  };

  const filteredOrders = orders.filter((order) => {
    return (
      order.name?.toLowerCase().includes(filters.name.toLowerCase()) &&
      order.email?.toLowerCase().includes(filters.email.toLowerCase()) &&
      order.subject?.toLowerCase().includes(filters.subject.toLowerCase())
    );
  });

  // Calculate pagination
  const totalPages = Math.ceil(filteredOrders.length / ordersPerPage);
  const indexOfLastOrder = currentPage * ordersPerPage;
  const indexOfFirstOrder = indexOfLastOrder - ordersPerPage;
  const currentOrders = filteredOrders.slice(indexOfFirstOrder, indexOfLastOrder);

  const handleNextPage = () => {
    setCurrentPage((prev) => Math.min(prev + 1, totalPages));
  };

  const handlePreviousPage = () => {
    setCurrentPage((prev) => Math.max(prev - 1, 1));
  };

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Reset to first page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [filters]);

  return (
    <>
      <Navbar />
      <div className="w-full mt-20">
        <div className="p-6">
          {/* Header section */}
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold">Contact Us Messages</h2>
            <Button variant="outline" className="gap-2" onClick={handleRefresh}>
              Refresh
            </Button>
          </div>

          {/* Filters section */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <Input
              placeholder="Search Name..."
              value={filters.name}
              onChange={(e) => handleFilter('name', e.target.value)}
            />
            <Input
              placeholder="Search Email..."
              value={filters.email}
              onChange={(e) => handleFilter('email', e.target.value)}
            />
            <Input
              placeholder="Search Subject..."
              value={filters.subject}
              onChange={(e) => handleFilter('subject', e.target.value)}
            />
          </div>

          {/* Loading and error states */}
          {loading && <p className="text-center py-8">Loading messages...</p>}
          {error && <p className="text-center py-8 text-red-500">{error}</p>}

          {/* Table section */}
          {!loading && !error && (
            <div className="border rounded-lg">
              <Table>
                <TableHeader>
                  <TableRow className="bg-gray-50">
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Subject</TableHead>
                    <TableHead>Message</TableHead>
                    <TableHead>Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {currentOrders.length > 0 ? (
                    currentOrders.map((order) => (
                      <TableRow key={order.id} className="hover:bg-gray-50">
                        <TableCell className="font-medium text-blue-600 hover:text-blue-800 whitespace-nowrap">
                          {order.name}
                        </TableCell>
                        <TableCell className="text-gray-600 whitespace-nowrap">
                          {order.email}
                        </TableCell>
                        <TableCell className="text-gray-600 whitespace-nowrap">
                          {order.subject}
                        </TableCell>
                        <TableCell className="text-gray-600 max-w-[300px] truncate">
                          {order.message}
                        </TableCell>
                        <TableCell className="text-gray-600 whitespace-nowrap">
                          {new Date(order.created_at).toLocaleDateString()}
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-8">
                        No messages found
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          )}

          {/* Pagination section */}
          {!loading && !error && (
            <div className="flex justify-between items-center mt-4 py-2">
              <div className="text-sm text-gray-500">
                <span>
                  Showing {currentOrders.length} of {filteredOrders.length} row(s)
                </span>
                <span className="ml-4">
                  Page {currentPage} of {Math.max(1, totalPages)}
                </span>
              </div>

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handlePreviousPage}
                  disabled={currentPage === 1}
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleNextPage}
                  disabled={currentPage === totalPages || totalPages === 0}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
      <Footer />
    </>
  );
};

export default OrdersManagementTable;