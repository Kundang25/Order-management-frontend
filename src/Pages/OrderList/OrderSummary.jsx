import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BarChart2, RefreshCcw } from "lucide-react";
import api from "@/services/axiosInstance.js";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const OrderSummary = () => {
  const [itemSummary, setItemSummary] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);

  const generateItemSummary = async () => {
    setIsLoading(true);
    try {
      const response = await api.get("getOrdersToBeServed");
      const orders = response.data.result || [];

      const summary = {};
      orders
        .filter(
          (order) =>
            order.order_status === "PENDING" || order.order_status === "PAID"
        )
        .forEach((order) => {
          order.items?.forEach((item) => {
            const itemName = item.item_name;
            summary[itemName] = (summary[itemName] || 0) + item.quantity;
          });
        });

      setItemSummary(summary);
      setLastUpdated(new Date());
    } catch (error) {
      console.error("Error fetching or processing orders:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    generateItemSummary();
  }, []);

  return (
    <div className="space-y-4">
      <Button
        variant="outline"
        className="gap-2 w-full sm:w-fit"
        onClick={generateItemSummary}
        disabled={isLoading}
      >
        {isLoading ? (
          <RefreshCcw className="h-4 w-4 animate-spin" />
        ) : (
          <BarChart2 className="h-4 w-4" />
        )}
        Generate Summary
      </Button>

      {Object.keys(itemSummary).length > 0 && (
        <Accordion type="single" collapsible className="w-full">
          <AccordionItem value="summary">
            <AccordionTrigger className="text-sm sm:text-base font-semibold">
              <div className="flex items-center gap-2">
                <BarChart2 className="h-5 w-5 text-blue-600" />
                Pending Items Summary
              </div>
            </AccordionTrigger>
            <AccordionContent>
              <Card className="shadow-sm">
                <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-2 gap-2 sm:gap-0">
                  <CardTitle className="text-base sm:text-lg font-semibold">
                    Items to Prepare
                  </CardTitle>
                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    {lastUpdated && (
                      <span>Last updated: {lastUpdated.toLocaleTimeString()}</span>
                    )}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 w-7 p-0"
                      onClick={generateItemSummary}
                      disabled={isLoading}
                    >
                      <RefreshCcw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
                    </Button>
                  </div>
                </CardHeader>

                <CardContent className="max-h-[300px] overflow-y-auto">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
                    {Object.entries(itemSummary)
                      .sort(([, a], [, b]) => b - a)
                      .map(([itemName, count]) => (
                        <div
                          key={itemName}
                          className="flex justify-between items-center bg-gray-50 px-3 py-2 rounded-md border hover:bg-gray-100 transition-all"
                        >
                          <span className="truncate max-w-[60%]">{itemName}</span>
                          <span className="text-xs bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full font-medium">
                            × {count}
                          </span>
                        </div>
                      ))}
                  </div>
                </CardContent>
              </Card>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      )}
    </div>
  );
};

export default OrderSummary;
