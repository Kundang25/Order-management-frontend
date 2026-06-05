import React, { useState, useEffect } from "react";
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
import { Checkbox } from "@/components/ui/checkbox";
import OrderSummary from "../OrderList/OrderSummary";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Search,
  RefreshCcw,
  PackageCheck,
  PackageX,
  Calendar,
  Tag,
  User,
  ShoppingCart,
  LogOut,
  Filter,
  Loader,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import Navbar from "@/components/ui/Navbar";
import Footer from "@/components/ui/Footer";
import api from "@/services/axiosInstance.js";

const OrdersManagementTable = () => {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [selectedOrders, setSelectedOrders] = useState([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [filters, setFilters] = useState({
    orderId: "",
    userId: "",
    orderStatus: "all",
  });
  const [completedOrders, setCompletedOrders] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [orderDetailsOpen, setOrderDetailsOpen] = useState(false);
  const [selectedOrderDetails, setSelectedOrderDetails] = useState(null);
  const [undeliveredItems, setUndeliveredItems] = useState([]);
  const [fullOrderItems, setFullOrderItems] = useState([]);
  const [deliveredItems, setDeliveredItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const ordersPerPage = 6;

  const handleOrderIdClick = (order) => {
    if (order.order_status === "PENDING") {
      setSelectedOrderDetails(order);
      setUndeliveredItems([...order.items]);
      setFullOrderItems([...order.items]);
      setOrderDetailsOpen(true);
    }
  };

  const handleItemDelivery = (item) => {
    setDeliveredItems((prevDeliveredItems) => {
      const isAlreadyDelivered = prevDeliveredItems.some(
        (deliveredItem) => deliveredItem.name === item.name
      );

      return isAlreadyDelivered
        ? prevDeliveredItems.filter(
            (deliveredItem) => deliveredItem.name !== item.name
          )
        : [...prevDeliveredItems, item];
    });
  };

  const handleConfirmOrder = () => {
    console.log("Confirm button clicked");
    console.log("Delivered:", deliveredItems.length, "Undelivered:", undeliveredItems.length);
    console.log("Selected Order:", selectedOrderDetails);
    console.log("id", selectedOrderDetails.order_id);

    if (deliveredItems.length !== undeliveredItems.length) {
      setOrders((prevOrders) =>
        prevOrders.map((order) =>
          order.order_id === selectedOrderDetails.order_id
            ? { ...order, order_status: "PAID" }
            : order
        )
      );
      setDeliveredItems([]);
      setOrderDetailsOpen(false);
    }
  };

  const getOrderStatusColor = (status) => {
    switch (status) {
      case "PAID":
        return "text-green-600 bg-green-100 px-3 py-1 rounded-full font-medium";
      case "PENDING":
        return "text-yellow-600 bg-yellow-100 px-3 py-1 rounded-full font-medium";
      case "COMPLETED":
        return "text-blue-600 bg-blue-100 px-3 py-1 rounded-full font-medium";
      default:
        return "";
    }
  };

  const handleFilter = (field, value) => {
    setFilters((prev) => ({ ...prev, [field]: value }));
  };

  const handleLogout = () => {
    // You might want to clear any auth tokens or user data here
    localStorage.removeItem("authToken");
    navigate("/login");
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      const response = await api.get("getOrdersToBeServed");
      setOrders(response.data.result);
      setTimeout(() => setRefreshing(false), 800); // Add a slight delay to show the refresh animation
    } catch (error) {
      console.error("Error refreshing orders", error);
      setRefreshing(false);
    }
  };

  // marks order as completed
  const handleCheckboxChange = async (orderId, checked) => {
    if (checked) {
      try {
        const response = await api.post("/orderCompleted", { id: orderId });

        const updatedOrder = response.data.data[0];
        console.log("Updated order", updatedOrder);
        setOrders((prevOrders) =>
          prevOrders.map((order) =>
            order.order_id === updatedOrder.order_id
              ? { ...order, order_status: updatedOrder.order_status }
              : order
          )
        );

        setCompletedOrders((prev) => [...prev, orderId]);
        setSelectedOrders((prev) => [...prev, orderId]);
        setDialogOpen(true);
      } catch (error) {
        console.error("Error updating order completion", error);
      }
    } else {
      setSelectedOrders((prev) => prev.filter((id) => id !== orderId));
      setDialogOpen(false);
    }
  };

  // filters Orders
  const filteredOrders = orders.filter((order) => {
    return (
      order.order_id.toLowerCase().includes(filters.orderId.toLowerCase()) &&
      order.user_id.toLowerCase().includes(filters.userId.toLowerCase()) &&
      (filters.orderStatus === "all" ||
        order.order_status === filters.orderStatus)
    );
  });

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

  // useEffect for applying filters
  useEffect(() => {
    setCurrentPage(1);
  }, [filters]);

  const [connectionStatus, setConnectionStatus] = useState("connecting");
  useEffect(() => {
    const fetchOrdersToBeServed = async () => {
      setLoading(true);
      try {
        const response = await api.get("getOrdersToBeServed");
        console.log("Response from backend is", response.data.result);
        setOrders(response.data.result);
      } catch (error) {
        console.log("Error fetching ordersToBeServed", error);
      } finally {
        setLoading(false);
      }
    };
    fetchOrdersToBeServed();
    let eventSource = new EventSource(`${import.meta.env.VITE_API_BASE_URL}/orderUpdates`);
    console.log("Eventsource in the frontend is ", eventSource);
    eventSource.onopen = () => {
      console.log("SSE connection established ");
      setConnectionStatus("connected");
    };
    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if ((data.event === "initial" || data.event === "update") && data.status === 200) {
          console.log(`${data.event} order data received: `, data.result);
          setOrders(data.result);
          if (data.event === "update") {
            console.log("New orders received at", new Date().toLocaleTimeString());
          }
        }
      } catch (error) {
        console.error("error processing sse messages: ", error);
      }
    };
    eventSource.onerror = (error) => {
      console.error("SSE connection error: ", error);
      setConnectionStatus("error");
      eventSource.close();

      const fallbackInterval = setInterval(async () => {
        try {
          console.log("Fallback polling activated");
          const response = await api.get("getOrdersToBeServed");
          setOrders(response.data.result);
        } catch (error) {
          console.error("Error in fallback polling: ", error);
        }
      }, 5000);
      return () => clearInterval(fallbackInterval);
    };
    return () => {
      console.log("Closing SSE Connection");
      eventSource.close();
    };
  }, []);

  return (
    <>
      <div className="sticky top-0 z-10 bg-white shadow-md">
        <div className="container mx-auto px-4 py-3 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <ShoppingCart className="h-6 w-6 text-blue-600" />
            <h1 className="text-xl font-bold">Orders Dashboard</h1>
          </div>
          <Button 
            variant="destructive" 
            onClick={handleLogout} 
            className="flex items-center gap-2"
          >
            <LogOut className="h-4 w-4" />
            <span>Logout</span>
          </Button>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6">
        <Card className="w-full mt-4 shadow-lg border-0">
          <CardContent className="p-6">
            <OrderSummary />
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 mt-6 gap-4">
              <h2 className="text-2xl font-bold flex items-center gap-2">
                <PackageCheck className="h-6 w-6 text-blue-600" />
                Orders Management
                {connectionStatus === "connected" && (
                  <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">Live</span>
                )}
                {connectionStatus === "error" && (
                  <span className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded-full">Offline</span>
                )}
              </h2>
              <Button 
                variant="outline" 
                className="gap-2" 
                onClick={handleRefresh}
                disabled={refreshing}
              >
                {refreshing ? (
                  <Loader className="h-4 w-4 animate-spin" />
                ) : (
                  <RefreshCcw className="h-4 w-4" />
                )}
                Refresh
              </Button>
            </div>

            <div className="bg-gray-50 p-4 rounded-lg mb-6">
              <div className="flex items-center gap-2 mb-4">
                <Filter className="h-4 w-4 text-blue-600" />
                <h3 className="font-medium">Filter Orders</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="relative">
                  <Search className="absolute left-2 top-2.5 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Search Order ID..."
                    value={filters.orderId}
                    onChange={(e) => handleFilter("orderId", e.target.value)}
                    className="pl-8 bg-white"
                  />
                </div>
                <div className="relative">
                  <User className="absolute left-2 top-2.5 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Search User ID..."
                    value={filters.userId}
                    onChange={(e) => handleFilter("userId", e.target.value)}
                    className="pl-8 bg-white"
                  />
                </div>
                <Select
                  value={filters.orderStatus}
                  onValueChange={(value) => handleFilter("orderStatus", value)}
                >
                  <SelectTrigger className="bg-white">
                    <SelectValue placeholder="Order Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Statuses</SelectItem>
                    <SelectItem value="PAID">Paid</SelectItem>
                    <SelectItem value="PENDING">Pending</SelectItem>
                    <SelectItem value="COMPLETED">Completed</SelectItem>
                    <SelectItem value="PENDING/PAID">Uncompleted</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {loading ? (
              <div className="flex justify-center items-center h-64">
                <div className="flex flex-col items-center gap-2">
                  <Loader className="h-8 w-8 animate-spin text-blue-600" />
                  <p className="text-gray-500">Loading orders...</p>
                </div>
              </div>
            ) : filteredOrders.length === 0 ? (
              <div className="border rounded-lg p-8 text-center bg-gray-50">
                <PackageX className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-700 mb-2">No Orders Found</h3>
                <p className="text-gray-500 mb-4">
                  There are no orders matching your current filters.
                </p>
                <Button
                  variant="outline"
                  onClick={() => setFilters({ orderId: "", userId: "", orderStatus: "all" })}
                >
                  Clear Filters
                </Button>
              </div>
            ) : (
              <>
                {/* Desktop View Table - Hidden on Mobile */}
                <div className="border rounded-lg hidden md:block overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-gray-50">
                        <TableHead className="w-12">
                          <Checkbox
                            checked={
                              selectedOrders.length === orders.length && orders.length > 0
                            }
                            onCheckedChange={(checked) => {
                              if (checked) {
                                setSelectedOrders(orders.map((order) => order.order_id));
                              } else {
                                setSelectedOrders([]);
                              }
                            }}
                          />
                        </TableHead>
                        <TableHead>Order ID</TableHead>
                        <TableHead className="min-w-[200px]">Ordered Items</TableHead>
                        <TableHead>Order Date</TableHead>
                        <TableHead>Order Status</TableHead>
                        <TableHead>User ID</TableHead>
                        <TableHead className="text-right">Price</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {currentOrders.map((order) => (
                        <TableRow
                          key={order.order_id}
                          className={`hover:bg-gray-50 ${
                            selectedOrders.includes(order.order_id)
                              ? "bg-blue-50"
                              : ""
                          }`}
                        >
                          <TableCell>
                            <Checkbox
                              checked={selectedOrders.includes(order.order_id)}
                              onCheckedChange={(checked) =>
                                handleCheckboxChange(order.order_id, checked)
                              }
                              disabled={completedOrders.includes(order.order_id)}
                            />
                          </TableCell>
                          <TableCell className="font-medium text-blue-600 hover:text-blue-800">
                            {order.order_status === "PENDING" ? (
                              <span
                                onClick={() => handleOrderIdClick(order)}
                                className="cursor-pointer hover:underline"
                              >
                                {order.order_no}
                              </span>
                            ) : (
                              <span>{order.order_no}</span>
                            )}
                          </TableCell>
                          <TableCell className="max-w-[300px]">
                            <div className="space-y-1">
                              {order.items?.map((item, index) => (
                                <div
                                  key={index}
                                  className="text-sm flex items-center justify-between bg-gray-50 p-1 rounded"
                                >
                                  <span className="truncate max-w-[200px]">
                                    {item.item_name}
                                  </span>
                                  <div className="flex items-center gap-2">
                                    <span className="text-gray-500">
                                      × {item.quantity}
                                    </span>
                                    <Checkbox size="sm" className="h-3 w-3" />
                                  </div>
                                </div>
                              ))}
                            </div>
                          </TableCell>
                          <TableCell className="text-gray-600">
                            {new Date(order.order_date).toLocaleString()}
                          </TableCell>
                          <TableCell>
                            <span className={getOrderStatusColor(order.order_status)}>
                              {order.order_status}
                            </span>
                          </TableCell>
                          <TableCell className="font-mono">{order.user_id}</TableCell>
                          <TableCell className="text-right font-medium">
                            ₹{parseFloat(order.price/100).toFixed(2)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>

                {/* Mobile View Cards - Shown only on Mobile */}
                <div className="md:hidden space-y-4">
                  {currentOrders.map((order) => (
                    <div
                      key={order.order_id}
                      className={`border rounded-lg bg-white shadow-sm ${
                        selectedOrders.includes(order.order_id)
                          ? "border-blue-300 ring-1 ring-blue-200"
                          : ""
                      }`}
                    >
                      {/* Order Header */}
                      <div className="p-4 border-b bg-gray-50 rounded-t-lg">
                        <div className="flex justify-between items-center">
                          <div className="flex items-center gap-2">
                            <Checkbox
                              checked={selectedOrders.includes(order.order_id)}
                              onCheckedChange={(checked) =>
                                handleCheckboxChange(order.order_id, checked)
                              }
                              disabled={completedOrders.includes(order.order_id)}
                            />
                            <span
                              className="font-medium text-blue-600 hover:text-blue-800 cursor-pointer"
                              onClick={() => {
                                if (order.order_status === "PENDING") {
                                  handleOrderIdClick(order);
                                }
                              }}
                            >
                              {order.order_no}
                            </span>
                          </div>
                          <span className={getOrderStatusColor(order.order_status)}>
                            {order.order_status}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-2 mt-2 text-sm">
                          <div className="flex items-center gap-1">
                            <Calendar className="h-3 w-3 text-gray-500" />
                            <span className="text-gray-600">
                              {new Date(order.order_date).toLocaleString()}
                            </span>
                          </div>
                          <div className="flex items-center gap-1 justify-end">
                            <span className="font-medium">
                              ₹{parseFloat(order.price/100).toFixed(2)}
                            </span>
                          </div>
                          <div className="flex items-center gap-1">
                            <User className="h-3 w-3 text-gray-500" />
                            <span className="text-gray-600 font-mono">
                              {order.user_id}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Order Items List */}
                      <div className="p-4">
                        <h4 className="text-sm font-medium mb-2 flex items-center gap-1">
                          <ShoppingCart className="h-3 w-3 text-gray-500" />
                          Ordered Items
                        </h4>
                        <div className="space-y-2">
                          {order.items?.map((item, index) => (
                            <div
                              key={index}
                              className="flex items-center justify-between p-2 bg-gray-50 rounded"
                            >
                              <div className="flex items-center gap-2">
                                <Checkbox
                                  id={`order-${order.order_id}-item-${index}`}
                                  className="h-4 w-4"
                                />
                                <label
                                  htmlFor={`order-${order.order_id}-item-${index}`}
                                  className="flex-1 text-sm"
                                >
                                  {item.item_name}
                                </label>
                              </div>
                              <span className="text-gray-500 text-sm">
                                × {item.quantity}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}

            <div className="flex flex-col sm:flex-row justify-between items-center mt-6 py-2 gap-3">
              <div className="text-sm text-gray-500 flex flex-col sm:flex-row sm:items-center gap-2">
                <span className="bg-gray-100 px-2 py-1 rounded">
                  {selectedOrders.length} of {filteredOrders.length} row(s) selected
                </span>
                <span className="bg-gray-100 px-2 py-1 rounded">
                  Page {currentPage} of {totalPages || 1}
                </span>
              </div>

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handlePreviousPage}
                  disabled={currentPage === 1}
                  className="border-gray-300"
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleNextPage}
                  disabled={currentPage === totalPages || totalPages === 0}
                  className="border-gray-300"
                >
                  Next
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Order Details Dialog */}
      <Dialog open={orderDetailsOpen} onOpenChange={setOrderDetailsOpen}>
        <DialogContent className="w-full max-w-5xl max-h-[90vh] flex flex-col p-4 sm:p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 overflow-auto">
            <div className="md:border-r md:pr-6">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2 text-lg sm:text-xl">
                  <PackageX className="text-red-500" />
                  Undelivered Items
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-3 mt-4 max-h-[500px] overflow-y-auto">
                {undeliveredItems.map((item, index) => (
                  <div
                    key={index}
                    className={`flex items-center p-3 rounded-lg shadow-sm hover:bg-gray-100 transition-colors ${
                      deliveredItems.some(
                        (deliveredItem) => deliveredItem.item_name === item.item_name
                      )
                        ? "bg-green-50 border border-green-200"
                        : "bg-gray-50"
                    }`}
                  >
                    <Checkbox
                      id={`item-${index}`}
                      className="mr-3"
                      checked={deliveredItems.some(
                        (deliveredItem) => deliveredItem.item_name === item.item_name
                      )}
                      onCheckedChange={() => handleItemDelivery(item)}
                    />
                    <label
                      htmlFor={`item-${index}`}
                      className="flex-grow cursor-pointer text-sm sm:text-base"
                    >
                      {item.item_name}
                    </label>
                    <span className="text-gray-500 font-semibold text-sm sm:text-base">
                      × {item.quantity}
                    </span>
                  </div>
                ))}
              </div>
            </div>
            <div className="md:pl-6">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2 text-lg sm:text-xl">
                  <ShoppingCart className="text-blue-500" />
                  Order Details
                </DialogTitle>
              </DialogHeader>
              {selectedOrderDetails && (
                <div className="mt-4 space-y-4 bg-gray-50 p-4 rounded-lg shadow-inner">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="flex items-center gap-2 bg-white p-2 rounded">
                      <Tag className="text-blue-500" size={18} />
                      <span className="font-medium text-sm sm:text-base">Order ID:</span>
                      <span className="text-sm sm:text-base font-mono">
                        {selectedOrderDetails.order_id}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 bg-white p-2 rounded">
                      <User className="text-blue-500" size={18} />
                      <span className="font-medium text-sm sm:text-base">User ID:</span>
                      <span className="text-sm sm:text-base font-mono">
                        {selectedOrderDetails.user_id}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 bg-white p-2 rounded">
                      <Calendar className="text-blue-500" size={18} />
                      <span className="font-medium text-sm sm:text-base">Order Date:</span>
                      <span className="text-sm sm:text-base">
                        {new Date(selectedOrderDetails.order_date).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 bg-white p-2 rounded">
                      <PackageCheck className="text-green-500" size={18} />
                      <span className="font-medium text-sm sm:text-base">Total Price:</span>
                      <span className="text-sm sm:text-base">
                        ₹{parseFloat(selectedOrderDetails.price/100).toFixed(2)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 bg-white p-2 rounded">
                      <PackageCheck className="text-blue-500" size={18} />
                      <span className="font-medium text-sm sm:text-base">
                        Service Charge:
                      </span>
                      <span className="text-sm sm:text-base">
                        ₹{parseFloat(selectedOrderDetails.service_charge/100).toFixed(2)}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4">
                    <h3 className="font-semibold mb-2 flex items-center gap-2 text-sm sm:text-base">
                      <ShoppingCart className="text-gray-500" size={18} />
                      All Items
                    </h3>
                    <div className="space-y-2 max-h-[300px] overflow-y-auto">
                      {fullOrderItems.map((item, index) => {
                        const isDelivered = deliveredItems.some(
                          (deliveredItem) => deliveredItem.item_name === item.item_name
                        );
                        return (
                          <div
                            key={index}
                            className={`p-3 rounded-md flex justify-between items-center text-sm sm:text-base ${
                              isDelivered
                                ? "bg-green-50 text-gray-600 border border-green-200"
                                : "bg-gray-100"
                            }`}
                          >
                            <span className={isDelivered ? "line-through" : ""}>
                              {item.item_name}
                            </span>
                            <span className="font-medium">× {item.quantity}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                    <div className="flex items-center justify-between">
                      <span className="font-medium">Items delivered:</span>
                      <span className="text-blue-600 font-bold">
                        {deliveredItems.length} / {undeliveredItems.length}
                      </span>
                    </div>
                    <div className="mt-2 bg-white rounded-full h-2">
                      <div
                        className="bg-blue-600 h-2 rounded-full"
                        style={{
                          width: `${(deliveredItems.length / undeliveredItems.length) * 100}%`,
                        }}
                      ></div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
          <DialogFooter className="mt-4">
            <Button
              onClick={handleConfirmOrder}
              className={`w-full ${
                deliveredItems.length === undeliveredItems.length
                  ? "bg-green-600 hover:bg-green-700"
                  : ""
              }`}
            >
             {deliveredItems.length === undeliveredItems.length
                ? "Confirm Complete Order"
                : "Confirm Partial Delivery"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Confirmation Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md p-6">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-lg font-semibold">
              <PackageCheck className="text-green-500" size={20} />
              Order Completed
            </DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <p className="text-gray-700 mb-3">
              The order has been marked as completed successfully.
            </p>
            <div className="bg-green-50 border border-green-200 rounded-lg p-3 flex items-center gap-3">
              <div className="bg-green-100 p-2 rounded-full">
                <CheckCircle className="text-green-600 h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-medium">Order status updated</p>
                <p className="text-xs text-gray-500">
                  {new Date().toLocaleString()}
                </p>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button onClick={() => setDialogOpen(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Status Bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t shadow-lg py-2 px-4">
        <div className="container mx-auto flex justify-between items-center">
          <div className="flex items-center gap-2 text-sm">
            <div className={`h-2 w-2 rounded-full ${connectionStatus === "connected" ? "bg-green-500" : "bg-red-500"}`}></div>
            <span>{connectionStatus === "connected" ? "Connected" : "Offline"}</span>
          </div>
          <div className="text-sm text-gray-500">
            Last updated: {new Date().toLocaleTimeString()}
          </div>
          <div className="text-sm">
            <span className="font-medium">{filteredOrders.length}</span> orders found
          </div>
        </div>
      </div>
      
      <Footer />
    </>
  );
};

// Need to import this component at the top if not already there
const CheckCircle = ({ className, size = 24 }) => {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      width={size} 
      height={size} 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round"
      className={className}
    >
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
      <polyline points="22 4 12 14.01 9 11.01"></polyline>
    </svg>
  );
};

export default OrdersManagementTable;