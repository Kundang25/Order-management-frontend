import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { IndianRupee, Clock, Users } from 'lucide-react';
import { StatsCard } from './StatsCard';
import { categoryData } from './mockData';
import {
  fetchMenuItems,
  fetchOrders,
  buildCategoryStats,
} from '@/services/analyticsService';

export const CategoryPage = ({ category }) => {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const [menuItems, orders] = await Promise.all([
          fetchMenuItems(),
          fetchOrders(),
        ]);
        setStats(buildCategoryStats(menuItems, orders, category));
      } catch (err) {
        console.error('Error loading category stats:', err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [category]);

  if (loading) {
    return (
      <div className="p-8 text-center text-emerald-700">
        Loading {category} data...
      </div>
    );
  }

  const meta = categoryData[category];

  return (
    <div className="p-8 space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatsCard
          title="Daily Sales"
          value={`₹${(stats?.dailySales || 0).toFixed(2)}`}
          icon={IndianRupee}
        />
        <StatsCard
          title="Items Sold"
          value={String(stats?.itemsSold || 0)}
          icon={meta.icon}
        />
        <StatsCard
          title="Peak Hours"
          value={stats?.peakHours || 'N/A'}
          icon={Clock}
        />
        <StatsCard
          title="Customer Count"
          value={String(stats?.customerCount || 0)}
          icon={Users}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="bg-white">
          <CardHeader>
            <CardTitle className="text-emerald-900">Popular Items</CardTitle>
          </CardHeader>
          <CardContent>
            {stats?.popularItems?.length > 0 ? (
              <ul className="space-y-4">
                {stats.popularItems.map((item) => (
                  <li
                    key={item.name}
                    className="flex justify-between items-center p-3 bg-emerald-50 rounded"
                  >
                    <span>{item.name}</span>
                    <span className="text-emerald-600 font-medium">
                      {item.sold} sold
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-gray-500">No items found for this category.</p>
            )}
          </CardContent>
        </Card>

        <Card className="bg-white">
          <CardHeader>
            <CardTitle className="text-emerald-900">Sales Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={stats?.timeData || []}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="time" />
                <YAxis />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="sales"
                  stroke={meta.color}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
