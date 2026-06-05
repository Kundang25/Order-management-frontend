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
import OrderSummary from "./OrderSummary";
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
  Loader,
  CheckCircle,
} from "lucide-react";
import { parsePrice } from "@/services/analyticsService";
import Navbar from "@/components/ui/Navbar";
import Footer from "@/components/ui/Footer";
import api from "@/services/axiosInstance.js";

const OrdersManagementTable = () => {
  const [orders, setOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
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
  const [connectionStatus, setConnectionStatus] = useState('connecting');
  const [refreshing, setRefreshing] = useState(false);

  const ordersPerPage = 6;

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      const response = await api.get("getOrdersToBeServed");
      setOrders(response.data.result);
    } catch (error) {
      console.error("Error refreshing orders", error);
    } finally {
      setTimeout(() => setRefreshing(false), 500);
    }
  };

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
        (deliveredItem) => deliveredItem.item_name === item.item_name
      );

      return isAlreadyDelivered
        ? prevDeliveredItems.filter(
            (deliveredItem) => deliveredItem.item_name !== item.item_name
          )
        : [...prevDeliveredItems, item];
    });
  };

  const handleConfirmOrder = () => {
    if (
      !selectedOrderDetails ||
      deliveredItems.length !== undeliveredItems.length ||
      undeliveredItems.length === 0
    ) {
      return;
    }

    setOrders((prevOrders) =>
      prevOrders.map((order) =>
        order.order_id === selectedOrderDetails.order_id
          ? { ...order, order_status: "PAID" }
          : order
      )
    );
    setDeliveredItems([]);
    setOrderDetailsOpen(false);
  };

  const isOrderCompleted = (order) => order.order_status === "COMPLETED";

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

  const applyFilters = () => {
    const filtered = orders.filter((order) => {
      const matchesOrderId = order.order_id.toLowerCase().includes(filters.orderId.toLowerCase());
      const matchesUserId = order.user_id.toLowerCase().includes(filters.userId.toLowerCase());
      
      let matchesStatus = true;
      if (filters.orderStatus !== "all") {
        if (filters.orderStatus === "PENDING/PAID") {
          matchesStatus = order.order_status === "PENDING" || order.order_status === "PAID";
        } else {
          matchesStatus = order.order_status === filters.orderStatus;
        }
      }
      
      return matchesOrderId && matchesUserId && matchesStatus;
    });
    
    console.log("Filtered orders:", filtered.length, "Filter criteria:", filters);
    setFilteredOrders(filtered);
    setCurrentPage(1); 
  };

  const handleFilter = (field, value) => {
    setFilters((prev) => ({ ...prev, [field]: value }));
  };

  const handleFilterForOrders = (field, value) => {
    console.log("Filter applied:", field, value);
    setFilters((prev) => ({ ...prev, [field]: value }));
  };

  useEffect(() => {
    applyFilters();
  }, [filters, orders]);

  // marks order as completed
  const handleCheckboxChange = async (orderId, checked) => {
    const isChecked = checked === true;
    if (isChecked) {
      try {
        const response = await api.post("/orderCompleted", { id: orderId });
        const updatedOrder = response.data.data[0];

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

  // Fetch orders and set up SSE connection
  useEffect(() => {
    let fallbackInterval = null;

    const fetchOrdersToBeServed = async () => {
      try {
        const response = await api.get("getOrdersToBeServed");
        const result = response.data.result || [];
        setOrders(result);
        setCompletedOrders(
          result
            .filter((order) => order.order_status === "COMPLETED")
            .map((order) => order.order_id)
        );
      } catch (error) {
        console.log("Error fetching ordersToBeServed", error);
      }
    };

    fetchOrdersToBeServed();

    const eventSource = new EventSource(
      `${import.meta.env.VITE_API_BASE_URL}/orderUpdates`
    );

    eventSource.onopen = () => {
      setConnectionStatus("connected");
    };

    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (
          (data.event === "initial" || data.event === "update") &&
          data.status === 200
        ) {
          const result = data.result || [];
          setOrders(result);
          setCompletedOrders(
            result
              .filter((order) => order.order_status === "COMPLETED")
              .map((order) => order.order_id)
          );
        }
      } catch (error) {
        console.error("Error processing SSE messages: ", error);
      }
    };

    eventSource.onerror = () => {
      setConnectionStatus("error");
      eventSource.close();

      if (!fallbackInterval) {
        fallbackInterval = setInterval(async () => {
          try {
            const response = await api.get("getOrdersToBeServed");
            const result = response.data.result || [];
            setOrders(result);
            setCompletedOrders(
              result
                .filter((order) => order.order_status === "COMPLETED")
                .map((order) => order.order_id)
            );
          } catch (pollError) {
            console.error("Error in fallback polling: ", pollError);
          }
        }, 5000);
      }
    };

    return () => {
      eventSource.close();
      if (fallbackInterval) {
        clearInterval(fallbackInterval);
      }
    };
  }, []);

  return (
    <>
      <Navbar />
      <Card className="w-full mt-20">
        <CardContent className="p-6">
          <OrderSummary />
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold">Orders Management</h2>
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

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="relative">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search Order ID..."
                value={filters.orderId}
                onChange={(e) => handleFilter("orderId", e.target.value)}
                className="pl-8"
              />
            </div>
            <div className="relative">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search User ID..."
                value={filters.userId}
                onChange={(e) => handleFilter("userId", e.target.value)}
                className="pl-8"
              />
            </div>
            <Select
              value={filters.orderStatus}
              onValueChange={(value) => handleFilterForOrders("orderStatus", value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Order Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="PAID">Paid</SelectItem>
                <SelectItem value="PENDING">Pending</SelectItem>
                <SelectItem value="COMPLETED">Complete</SelectItem>
                <SelectItem value="PENDING/PAID">Incomplete</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Desktop View Table - Hidden on Mobile */}
          <div className="border rounded-lg hidden md:block">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50">
                  <TableHead className="w-12">
                    <Checkbox
                      checked={
                        orders.length > 0 &&
                        orders.every(
                          (order) =>
                            selectedOrders.includes(order.order_id) ||
                            isOrderCompleted(order)
                        )
                      }
                      onCheckedChange={(checked) => {
                        if (checked === true) {
                          setSelectedOrders(
                            orders
                              .filter((order) => !isOrderCompleted(order))
                              .map((order) => order.order_id)
                          );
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
                  <TableRow key={order.order_id} className="hover:bg-gray-50">
                    <TableCell>
                      <Checkbox
                        checked={
                          isOrderCompleted(order) ||
                          selectedOrders.includes(order.order_id)
                        }
                        onCheckedChange={(checked) =>
                          handleCheckboxChange(order.order_id, checked)
                        }
                        disabled={isOrderCompleted(order)}
                      />
                    </TableCell>
                    <TableCell className="font-medium text-blue-600 hover:text-blue-800">
                      {order.order_status === "PENDING" ? (
                        <span
                          onClick={() => handleOrderIdClick(order)}
                          className="cursor-pointer"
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
                          <div key={index} className="text-sm truncate">
                            {item.item_name}{" "}
                            <span className="text-gray-500">
                              × {item.quantity}
                            </span>
                            <Checkbox className="ml-2" />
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
                    <TableCell>{order.user_id}</TableCell>
                    <TableCell className="text-right font-medium">
                      ₹{parsePrice(order.price).toFixed(2)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Mobile View Cards - Shown only on Mobile */}
          <div className="md:hidden space-y-4">
            {currentOrders.map((order) => (
              <div key={order.order_id} className="border rounded-lg bg-white shadow-sm">
                {/* Order Header */}
                <div className="p-4 border-b bg-gray-50 rounded-t-lg">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <Checkbox
                        checked={
                          isOrderCompleted(order) ||
                          selectedOrders.includes(order.order_id)
                        }
                        onCheckedChange={(checked) =>
                          handleCheckboxChange(order.order_id, checked)
                        }
                        disabled={isOrderCompleted(order)}
                      />
                      <span className="font-medium text-blue-600 hover:text-blue-800 cursor-pointer"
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
                        ₹{parsePrice(order.price).toFixed(2)}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <User className="h-3 w-3 text-gray-500" />
                      <span className="text-gray-600">{order.user_id}</span>
                    </div>
                  </div>
                </div>
                
                {/* Order Items List */}
                <div className="p-4">
                  <h4 className="text-sm font-medium mb-2">Ordered Items</h4>
                  <div className="space-y-2">
                    {order.items?.map((item, index) => (
                      <div key={index} className="flex items-center gap-2 p-2 bg-gray-50 rounded">
                        <Checkbox
                          id={`order-${order.order_id}-item-${index}`}
                          className="h-4 w-4"
                        />
                        <label htmlFor={`order-${order.order_id}-item-${index}`} className="flex-1 text-sm">
                          {item.item_name}
                        </label>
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

          <div className="flex justify-between items-center mt-4 py-2">
            <div className="text-sm text-gray-500">
              <span>
                {selectedOrders.length} of {filteredOrders.length} row(s)
                selected
              </span>
              <span className="ml-4">
                Page {currentPage} of {totalPages || 1}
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
        </CardContent>
      </Card>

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
                    className="flex items-center bg-gray-50 p-3 rounded-lg shadow-sm hover:bg-gray-100 transition-colors"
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
                <div className="mt-4 space-y-4 bg-gray-50 p-4 rounded-lg">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div className="flex items-center gap-2">
                      <Tag className="text-gray-500" size={18} />
                      <span className="font-medium text-sm sm:text-base">
                        Order ID:
                      </span>
                      <span className="text-sm sm:text-base">
                        {selectedOrderDetails.order_id}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <User className="text-gray-500" size={18} />
                      <span className="font-medium text-sm sm:text-base">
                        User ID:
                      </span>
                      <span className="text-sm sm:text-base">
                        {selectedOrderDetails.user_id}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="text-gray-500" size={18} />
                      <span className="font-medium text-sm sm:text-base">
                        Order Date:
                      </span>
                      <span className="text-sm sm:text-base">
                        {new Date(selectedOrderDetails.order_date).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <PackageCheck className="text-green-500" size={18} />
                      <span className="font-medium text-sm sm:text-base">
                        Total Price:
                      </span>
                      <span className="text-sm sm:text-base">
                        ₹{parsePrice(selectedOrderDetails.price).toFixed(2)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <PackageCheck className="text-blue-500" size={18} />
                      <span className="font-medium text-sm sm:text-base">
                        Service Charge:
                      </span>
                      <span className="text-sm sm:text-base">
                        ₹{parsePrice(selectedOrderDetails.service_charge).toFixed(2)}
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
                            className={`p-2 rounded text-sm sm:text-base ${
                              isDelivered
                                ? "bg-green-50 text-gray-500 line-through"
                                : "bg-gray-100"
                            }`}
                          >
                            {item.item_name} × {item.quantity}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
          <DialogFooter className="mt-4">
            <Button
              onClick={handleConfirmOrder}
              disabled={
                deliveredItems.length !== undeliveredItems.length ||
                undeliveredItems.length === 0
              }
              className={`w-full ${
                deliveredItems.length === undeliveredItems.length &&
                undeliveredItems.length > 0
                  ? "bg-green-600 hover:bg-green-700"
                  : ""
              }`}
            >
              {deliveredItems.length === undeliveredItems.length &&
              undeliveredItems.length > 0
                ? "Confirm Complete Order"
                : "Mark all items delivered to confirm"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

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
            <Button onClick={() => setDialogOpen(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Footer />
    </>
  );
};

export default OrdersManagementTable;